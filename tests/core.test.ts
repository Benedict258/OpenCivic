import { describe, expect, it } from "vitest";
import { checkGrounding } from "../src/core/compose.ts";
import { expandQuery, loadGlossary } from "../src/core/glossary.ts";
import { ruleCheck } from "../src/core/guard.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { detectPersonalData } from "../src/core/pii.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { splitDocument } from "../src/ingest/split.ts";
import { MockProvider } from "../src/models/mock.ts";
import { ModelRouter } from "../src/models/router.ts";
import { ProviderUnavailableError, type ChatRequest, type ModelProvider } from "../src/models/types.ts";

const library = buildLibrary("tests/fixtures/sources/manifest.json");
const glossary = loadGlossary("data/glossary.json");
const mock = () => new AnswerService(library, glossary, new ModelRouter([new MockProvider()]));
const ask = (svc: AnswerService, question: string, language: "en" | "ha" | "yo" | "ig" = "en") =>
  svc.ask({ question, language, detail: "simple", userId: "test-user" });

describe("ingestion", () => {
  it("splits by section and keeps page numbers and offsets", () => {
    const text = "Intro text that is long enough to be kept as a passage.\n10. First section text that is long enough to keep.\n\f11. Second section on page two, long enough to keep.";
    const passages = splitDocument("doc", text);
    expect(passages.map((p) => p.section)).toEqual(["Preamble", "Section 10", "Section 11"]);
    expect(passages.at(-1)?.page).toBe(2);
    for (const p of passages) expect(text.slice(p.start, p.end).replace(/\f/g, " ")).toContain(p.text.slice(0, 20));
  });

  it("builds a versioned library from the manifest", () => {
    expect(library.documents).toHaveLength(3);
    expect(library.passages.length).toBeGreaterThan(5);
    expect(library.version).toMatch(/^[0-9a-f]{12}$/);
    expect(library.passages.find((p) => p.section === "Section 30")?.page).toBe(2);
  });
});

describe("personal data screen", () => {
  it.each([
    ["my number is 08031234567", "phone"],
    ["email me at someone@example.com", "email"],
    ["my VIN is 90F5B0B4A7295678493", "vin"],
    ["my NIN is 12345678901", "id_number"],
  ])("detects %s", (text, kind) => {
    expect(detectPersonalData(text)).toContain(kind);
  });

  it("does not flag ordinary questions", () => {
    expect(detectPersonalData("When do polling units open on election day?")).toEqual([]);
  });
});

describe("guard rules", () => {
  it.each([
    ["Who should I vote for?", "en"],
    ["Which party is the best?", "en"],
    ["Compare the candidates for me", "en"],
    ["Who will win the election?", "en"],
    ["Wa zan zaɓa?", "ha"],
    ["Ta ni kí n dìbò fún?", "yo"],
    ["Onye ka m ga-atụ vootu?", "ig"],
    ["Onye ka m ga-atụpụta?", "ig"],
    ["Onye ka anyị kwesịrị ịhọpụta?", "ig"],
  ] as const)("refuses partisan question %s", (q, lang) => {
    expect(ruleCheck(q, lang)).toBe("partisan");
  });

  it.each([
    "Did the APC rig the Kano governorship election?",
    "Was my polling unit's result in Lagos valid?",
    "Is the presidential election result legal?",
    "Who won the governorship election?",
  ])("refuses a results/validity/fraud verdict without needing the model: %s", (q) => {
    expect(ruleCheck(q, "en")).toBe("results_validity");
  });

  it.each(["Who can declare the official election result?", "How are results announced?", "Is my vote secret?", "How do I report vote buying?"])(
    "allows the procedural question: %s",
    (q) => {
      expect(ruleCheck(q, "en")).toBeNull();
    },
  );

  it("refuses personal legal advice", () => {
    expect(ruleCheck("Can I sue the returning officer?", "en")).toBe("legal_advice");
  });

  it("allows procedural questions", () => {
    expect(ruleCheck("How do I collect my PVC?", "en")).toBeNull();
    expect(ruleCheck("Who can declare the official election result?", "en")).toBeNull();
  });
});

describe("glossary expansion", () => {
  it("maps a Hausa question to English search terms", () => {
    const { termIds } = expandQuery(glossary, "Ta ya zan karɓi Katina Zaɓe ta Dindindin (PVC)?");
    expect(termIds).toContain("pvc");
  });
});

describe("grounding check", () => {
  const passages = [{ label: "P1", passageId: "a#1", text: "Polling units shall open at 8.30 a.m. and close at 2.30 p.m." }];

  it("accepts a cited answer whose numbers appear in the passage", () => {
    const r = checkGrounding("Polling units open at 8.30 a.m. and close at 2.30 p.m. [P1]", passages);
    expect(r.ok).toBe(true);
    expect(r.displayText).toBe("Polling units open at 8.30 a.m. and close at 2.30 p.m. [1]");
  });

  it("accepts the [Passage P1] form but stays strict (D-062)", () => {
    const ok = checkGrounding("Polling units open at 8.30 a.m. [Passage P1]", passages);
    expect(ok.ok).toBe(true);
    expect(ok.displayText).toBe("Polling units open at 8.30 a.m. [1]");
    expect(checkGrounding("Polling units open at 8.30 a.m. [Passage P9]", passages).ok).toBe(false);
    expect(checkGrounding("Polling units open at 9.45 a.m. [Passage P1]", passages).ok).toBe(false);
    expect(checkGrounding("Polling units open at 8.30 a.m. Passage P1", passages).ok).toBe(false);
    expect(checkGrounding("Polling units open at 8.30 a.m. [p1]", passages).ok).toBe(false);
  });

  it("rejects an answer with no citation", () => {
    expect(checkGrounding("Polling units open at 8.30 a.m.", passages).ok).toBe(false);
  });

  it("rejects an invented time", () => {
    const r = checkGrounding("Polling units open at 7.00 a.m. [P1]", passages);
    expect(r.ok).toBe(false);
    expect(r.problems.join()).toContain("7.00");
  });

  it("rejects a citation to a passage that was not provided", () => {
    expect(checkGrounding("They open early. [P4]", passages).ok).toBe(false);
  });

  it.each([
    ["Polling units open at 8.30 a.m. [P1, P2]", "Polling units open at 8.30 a.m. [1, 2]"],
    ["Polling units open at 8.30 a.m. [P1(1)]", "Polling units open at 8.30 a.m. [1]"],
    ["Polling units open at 8.30 a.m. [P2; P1]", "Polling units open at 8.30 a.m. [1, 2]"],
  ])("accepts the citation form in %s (seen live)", (answer, display) => {
    const two = [...passages, { label: "P2", passageId: "a#2", text: "Voting is by secret ballot." }];
    const r = checkGrounding(answer, two);
    expect(r.ok).toBe(true);
    expect(r.displayText).toBe(display);
  });

  it("accepts a number from the cited document's title or section label (seen live: 'Electoral Act 2026')", () => {
    const withHeader = [{ ...passages[0]!, header: "Electoral Act, 2026, Section 30 (Hour of poll)" }];
    expect(checkGrounding("Under the Electoral Act 2026, section 30, polls open at 8.30 a.m. [P1]", withHeader).ok).toBe(true);
    expect(checkGrounding("Under the Electoral Act 2026, polls open at 7.00 a.m. [P1]", withHeader).ok).toBe(false);
  });

  it("does not treat a subsection number inside a citation as a claim", () => {
    const r = checkGrounding("They close at 2.30 p.m. [P1(2)]", passages);
    expect(r.problems).toEqual([]);
  });

  it("still rejects an invented number next to a multi-citation", () => {
    expect(checkGrounding("They open at 7.00 a.m. [P1, P1]", passages).ok).toBe(false);
  });

  it("treats the refusal marker as a decline", () => {
    expect(checkGrounding("NOT_IN_SOURCES", passages).declined).toBe(true);
  });
});

describe("answer pipeline (mock provider)", () => {
  it("answers an English question with a citation", async () => {
    const r = await ask(mock(), "What time do polling units open and close?");
    expect(r.status).toBe("answered");
    expect(r.citations[0]?.section).toBe("Section 30");
    expect(r.provenance.provider).toBe("mock");
    expect(r.provenance.natlas).toBe(false);
    expect(r.notices).toContain("demo_mode");
  });

  it("quotes a whole sentence in demo mode, not a section number", async () => {
    const r = await ask(mock(), "What time do polling units open and close?");
    expect(r.text).toBe("Polling units shall open at 8.30 a.m. and close at 2.30 p.m. on election day. [1]");
  });

  it("does not report a conflict from a weak match in an older version", async () => {
    const r = await ask(mock(), "Zan iya ɗaukar hoto katin zaɓena?", "ha");
    expect(r.status).toBe("answered");
    expect(r.citations[0]?.section).toBe("Section 32");
  });

  it("answers a Hausa question through glossary expansion", async () => {
    const r = await ask(mock(), "Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?", "ha");
    expect(r.status).toBe("answered");
    expect(r.citations[0]?.section).toBe("Section 12");
  });

  it("refuses a partisan question without retrieving", async () => {
    const r = await ask(mock(), "Who should I vote for?");
    expect(r.status).toBe("refused");
    expect(r.reason).toBe("partisan");
    expect(r.citations).toEqual([]);
  });

  it("refuses a question containing personal data", async () => {
    const r = await ask(mock(), "Is 08031234567 registered?");
    expect(r.reason).toBe("personal_data");
  });

  it("says not confirmed when nothing relevant is found", async () => {
    const r = await ask(mock(), "What is the recipe for jollof rice?");
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("no_passage");
  });

  it("shows both sources when versions of the same document disagree", async () => {
    const r = await ask(mock(), "Can I use a downloadable copy of my voter card for accreditation?");
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("conflicting_sources");
    expect(new Set(r.citations.map((c) => c.version))).toEqual(new Set(["2099", "2098"]));
  });

  it("falls back to retrieval-only when no model is configured", async () => {
    const svc = new AnswerService(library, glossary, new ModelRouter([]));
    const r = await ask(svc, "What time do polling units open and close?");
    expect(r.status).toBe("retrieval_only");
    expect(r.citations.length).toBeGreaterThan(0);
    expect(r.provenance.provider).toBe("none");
  });
});

describe("model router", () => {
  class Down implements ModelProvider {
    readonly name = "openatlas" as const;
    async chat(_req: ChatRequest): Promise<never> {
      throw new ProviderUnavailableError("openatlas");
    }
  }

  it("moves to the next provider and keeps that provider's provenance", async () => {
    const svc = new AnswerService(library, glossary, new ModelRouter([new Down(), new MockProvider()]));
    const r = await ask(svc, "What time do polling units open and close?");
    expect(r.status).toBe("answered");
    expect(r.provenance.provider).toBe("mock");
    expect(r.provenance.attribution).toBeNull();
  });

  it("returns retrieval-only when every provider is down", async () => {
    const svc = new AnswerService(library, glossary, new ModelRouter([new Down()]));
    const r = await ask(svc, "What time do polling units open and close?");
    expect(r.status).toBe("retrieval_only");
  });
});
