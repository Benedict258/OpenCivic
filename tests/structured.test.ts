import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkGrounding, composeSystemPrompt, labelPassages } from "../src/core/compose.ts";
import { flattenForChecks, normalizeAnswerText, parseBlocks, speechText } from "../src/core/format.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { MockProvider } from "../src/models/mock.ts";
import { ModelRouter } from "../src/models/router.ts";
import type { ChatRequest, ChatResult, ModelProvider } from "../src/models/types.ts";
import { buildApp } from "../src/server/app.ts";
import { FeedbackStore } from "../src/server/feedback.ts";
import { SessionHasher } from "../src/server/session.ts";

const library = buildLibrary("tests/fixtures/sources/manifest.json");
const glossary = loadGlossary("data/glossary.json");
const SESSION = { "x-oc-session": "0b6c2f0e-6a43-4d7b-9a8e-3d1f2b9c7e10" };

/** A model that writes the given compose reply and passes every check. */
class Writer implements ModelProvider {
  readonly name = "fallback" as const;
  readonly composeRequests: ChatRequest[] = [];
  private readonly reply: string;
  constructor(reply: string) {
    this.reply = reply;
  }
  async chat(req: ChatRequest): Promise<ChatResult> {
    const provenance = { provider: "fallback" as const, model: "test-model", attribution: null, natlas: false };
    if (req.task === "guard") return { text: "ALLOWED", provenance };
    if (req.task === "restate") return { text: "", provenance };
    if (req.task === "relevance") return { text: "YES", provenance };
    this.composeRequests.push(req);
    return { text: this.reply, provenance };
  }
}

const REGISTER = "How do I register to vote?";
const ask = (svc: AnswerService, question = REGISTER, detail: "simple" | "detailed" = "simple") => svc.ask({ question, language: "en", detail, userId: "u" });

describe("answer text subset (D-065)", () => {
  it("turns stray markdown into the subset and keeps lists and citation markers", () => {
    const raw = "## Steps\r\n* Apply in person [1]\r\n• Bring identity [1]\r\n1) First\r\n2) Second\r\n\r\n\r\n\r\nDone.  ";
    expect(normalizeAnswerText(raw)).toBe("Steps\n- Apply in person [1]\n- Bring identity [1]\n1. First\n2. Second\n\nDone.");
    expect(normalizeAnswerText(normalizeAnswerText(raw))).toBe(normalizeAnswerText(raw));
  });

  it("parses paragraphs, bullet lists, numbered lists, bold and citation markers", () => {
    const blocks = parseBlocks("You must:\n- Apply [1]\n- Bring **identity** [1, 2]\n\nThen wait.\n\n1. One\n2. Two");
    expect(blocks.map((b) => b.type)).toEqual(["p", "ul", "p", "ol"]);
    const ul = blocks[1]!;
    expect(ul.type === "ul" && ul.items[1]).toEqual([
      { kind: "text", text: "Bring " },
      { kind: "bold", text: "identity" },
      { kind: "text", text: " " },
      { kind: "cite", text: "[1, 2]" },
    ]);
  });

  it("reads the fixed-topic bullets (the bullet character) as a list, with a closing paragraph", () => {
    const blocks = parseBlocks("The official documents give these voting hours:\n• First point.\n• Second point.\nPlease confirm with INEC.");
    expect(blocks.map((b) => b.type)).toEqual(["p", "ul", "p"]);
  });

  it("never produces HTML: tags are dropped and the rest stays plain text", () => {
    const blocks = parseBlocks("<script>alert(1)<\/script>Hello <b>there</b> & <img src=x onerror=alert(1)>\n- <i>item</i> a < b");
    const text = JSON.stringify(blocks);
    expect(text).not.toMatch(/<\/?(script|b|i|img)/);
    expect(blocks.flatMap((b) => (b.type === "p" ? b.inline : b.items.flat())).every((p) => ["text", "bold", "cite"].includes(p.kind))).toBe(true);
  });

  it("an unpaired ** is dropped instead of shown", () => {
    expect(JSON.stringify(parseBlocks("Use **this and that"))).not.toContain("**");
  });

  it("speech text has no citation markers, bullets, bold marks or symbols, and each item ends like a sentence", () => {
    const spoken = speechText("Documents you need:\n- A **valid** card [1]\n- Proof of age [1, 2]\n\n1. Apply [2]\n2. Wait [2]");
    expect(spoken).toBe("Documents you need: A valid card. Proof of age. 1. Apply. 2. Wait.");
    expect(spoken).not.toMatch(/[\[\]*•\-]/);
  });

  it("speech text of a fixed topic fits the speech limit and is cut at a sentence end", () => {
    const long = Array.from({ length: 40 }, (_, i) => "• Point " + i + " says something fairly long about the rule.").join("\n");
    const spoken = speechText(long, 1000);
    expect(spoken.length).toBeLessThanOrEqual(1000);
    expect(spoken.endsWith(".")).toBe(true);
  });

  it("flattens a list for the code checks into plain sentences", () => {
    expect(flattenForChecks("Polls:\n- open at 8.30am\n- close at 2.30pm [1]")).toBe("Polls: open at 8.30am. close at 2.30pm [1].");
  });
});

describe("answer-writing prompt (D-065)", () => {
  const passages = labelPassages([{ passage: library.passages[0]!, score: 5, matchedTerms: [] }], library);
  it.each(["simple", "detailed"] as const)("asks for short paragraphs and lists, plain text, with citations, in %s detail", (detail) => {
    const prompt = composeSystemPrompt(library, passages, "en", detail);
    expect(prompt).toMatch(/Separate paragraphs with a blank line/);
    expect(prompt).toMatch(/write them as a list with one item per line/);
    expect(prompt).toMatch(/cite the passage it comes from, for example \[P1\]/);
    expect(prompt).toMatch(/Plain text only/);
    expect(prompt).toContain("DETAIL: " + detail);
    expect(prompt).toContain("NOT_IN_SOURCES");
  });

  it("does not bring back the 'every sentence' reminder that D-063 removed", () => {
    expect(composeSystemPrompt(library, passages, "en", "simple")).not.toMatch(/thrown away/);
  });
});

describe("grounding with lists", () => {
  const passages = [{ label: "P1", passageId: "a#1", text: "Polling units shall open at 8.30 a.m. and close at 2.30 p.m. A voter must show the card." }];

  it("keeps paragraphs and list lines, and renumbers citations", () => {
    const r = checkGrounding("Polling units:\n- open at 8.30 a.m. [P1]\n- close at 2.30 p.m. [Passage P1]\n\nShow the card [P1].", passages);
    expect(r.ok).toBe(true);
    expect(r.displayText).toBe("Polling units:\n- open at 8.30 a.m. [1]\n- close at 2.30 p.m. [1]\n\nShow the card [1].");
  });

  it("list numbers are layout, not claims", () => {
    const r = checkGrounding("1. Open at 8.30 a.m. [P1]\n2. Close at 2.30 p.m. [P1]\n7. Show the card [P1]", passages);
    expect(r.problems).toEqual([]);
  });

  it("a wrong number inside a list item still fails", () => {
    const r = checkGrounding("- Open at 7.00 a.m. [P1]\n- Close at 2.30 p.m. [P1]", passages);
    expect(r.ok).toBe(false);
    expect(r.problems.join()).toContain("7.00");
  });

  it("a list with no citation is still a decline", () => {
    expect(checkGrounding("- Open at 8.30 a.m.\n- Close at 2.30 p.m.", passages).ok).toBe(false);
  });
});

describe("structured answers through the pipeline", () => {
  const structured = "To register:\n1. Apply in person at a registration centre [P1].\n2. Bring evidence of identity and age [P1].\n\nRegistration stops 90 days before an election [P1].";

  it("returns paragraphs and a numbered list with [n] markers, for a model that is not N-ATLaS too", async () => {
    const writer = new Writer(structured);
    const r = await ask(new AnswerService(library, glossary, new ModelRouter([writer]), null, { claimCheck: false }));
    expect(r.status).toBe("answered");
    expect(r.text).toBe("To register:\n1. Apply in person at a registration centre [1].\n2. Bring evidence of identity and age [1].\n\nRegistration stops 90 days before an election [1].");
    expect(parseBlocks(r.text).map((b) => b.type)).toEqual(["p", "ol", "p"]);
    expect(r.citations.length).toBeGreaterThan(0);
    expect(writer.composeRequests[0]!.system).toMatch(/Separate paragraphs with a blank line/);
  });

  it("the detail setting reaches the prompt and a longer reply limit", async () => {
    const writer = new Writer(structured);
    const svc = new AnswerService(library, glossary, new ModelRouter([writer]), null, { claimCheck: false });
    await ask(svc, REGISTER, "simple");
    await ask(svc, REGISTER, "detailed");
    expect(writer.composeRequests.map((q) => q.maxTokens)).toEqual([320, 560]);
    expect(writer.composeRequests[1]!.system).toContain("DETAIL: detailed");
  });

  it("a bullet list written with * or the bullet character comes back as a dash list", async () => {
    const r = await ask(new AnswerService(library, glossary, new ModelRouter([new Writer("You need:\n* identity [P1]\n• age [P1]")]), null, { claimCheck: false }));
    expect(r.status).toBe("answered");
    expect(r.text).toBe("You need:\n- identity [1]\n- age [1]");
  });

  it("code checks still see a list item: a website the sources do not name is caught inside a list", async () => {
    const invented = "To register:\n- Apply in person at a registration centre [P1].\n- You can also register on the INEC website [P1].";
    const r = await ask(new AnswerService(library, glossary, new ModelRouter([new Writer(invented)]), null, { claimCheck: false }));
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("claims_unverified");
  });

  it("the mock model still answers in one sentence with a marker", async () => {
    const r = await ask(new AnswerService(library, glossary, new ModelRouter([new MockProvider()])), "What time do polling units open and close?");
    expect(r.text).toBe("Polling units shall open at 8.30 a.m. and close at 2.30 p.m. on election day. [1]");
  });
});

describe("text to speech gets clean text", () => {
  it("POST /api/speak strips markers and list symbols before the speech engine", async () => {
    let spoken = "";
    const speaker: ModelProvider = {
      name: "openatlas",
      async chat() {
        throw new Error("not used");
      },
      async speak(req: { text: string }) {
        spoken = req.text;
        return { audio: new Uint8Array([1, 2, 3]), mime: "audio/wav", provenance: { provider: "openatlas", model: "mms-test", attribution: null, natlas: false } };
      },
    };
    const router = new ModelRouter([speaker]);
    const instance = await buildApp({
      answers: new AnswerService(library, glossary, router),
      router,
      glossary,
      feedback: new FeedbackStore(join(mkdtempSync(join(tmpdir(), "oc-")), "feedback.jsonl"), 30),
      sessions: new SessionHasher("test-secret"),
      mode: "mock",
      libraryBuilt: true,
    });
    const res = await instance.inject({ method: "POST", url: "/api/speak", headers: SESSION, payload: { text: "You need:\n- identity [1]\n- age [1, 2]\n\n**Note** the date [2]", language: "en" } });
    expect(res.statusCode).toBe(200);
    expect(spoken).toBe("You need: identity. age. Note the date.");
  });
});
