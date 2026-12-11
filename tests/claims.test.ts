import { describe, expect, it } from "vitest";
import { parseClaimsReply, removeSentences, splitSentences } from "../src/core/claims.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import type { Provenance } from "../src/core/types.ts";
import { checkTranslation } from "../src/core/translate.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { ModelRouter } from "../src/models/router.ts";
import { ProviderUnavailableError, type ChatRequest, type ChatResult, type ModelProvider } from "../src/models/types.ts";

const glossary = loadGlossary("data/glossary.json");
const fixture = buildLibrary("tests/fixtures/sources/manifest.json");
const real = buildLibrary("sources/manifest.json");

/** Reads the numbered SENTENCES from a claim-check request. */
const sentencesOf = (user: string) =>
  user
    .split("SENTENCES:\n")[1]!
    .split("\n")
    .map((l) => l.replace(/^\d+\.\s*/, ""));

/** compose: a fixed draft, or a function of the compose request (e.g. to cite the label a given section received). */
type Opts = { compose: string | ((req: ChatRequest) => string); unsupported?: RegExp; claims?: string | "down"; translate?: string | "down" };

/** The label the compose prompt gave to a section, e.g. "P3" for "Transfer of registered voters". */
const labelOf = (req: ChatRequest, sectionTitle: string) => {
  const label = req.system.match(new RegExp(String.raw`\[(P\d+)\] \([^)]*` + sectionTitle))?.[1];
  if (!label) throw new Error(`section "${sectionTitle}" was not retrieved`);
  return label;
};

/**
 * A scripted provider. The claim checker marks a sentence UNSUPPORTED when it matches `unsupported`;
 * "down" simulates an outage for a task.
 */
class Scripted implements ModelProvider {
  readonly name = "fallback" as const;
  readonly calls: ChatRequest[] = [];
  private readonly opts: Opts;
  constructor(opts: Opts) {
    this.opts = opts;
  }
  async chat(req: ChatRequest): Promise<ChatResult> {
    this.calls.push(req);
    const provenance: Provenance = { provider: "fallback", model: "m", host: "h", attribution: null, natlas: false };
    let text: string;
    if (req.task === "guard") text = "ALLOWED";
    else if (req.task === "restate") text = "";
    else if (req.task === "relevance") text = "YES";
    else if (req.task === "claims") {
      if (this.opts.claims === "down") throw new ProviderUnavailableError("m");
      text = this.opts.claims ?? sentencesOf(req.user).map((s, i) => `${i + 1} ${this.opts.unsupported?.test(s) ? "UNSUPPORTED" : "SUPPORTED"}`).join("\n");
    } else if (req.task === "translate") {
      if (this.opts.translate === "down") throw new ProviderUnavailableError("m");
      text = this.opts.translate ?? req.user;
    } else text = typeof this.opts.compose === "function" ? this.opts.compose(req) : this.opts.compose;
    return { text, provenance };
  }
}

const ask = (p: ModelProvider, question: string, opts: { library?: typeof real; language?: "en" | "ha"; claimCheck?: boolean; translate?: boolean } = {}) =>
  new AnswerService(opts.library ?? fixture, glossary, new ModelRouter([p]), null, { claimCheck: opts.claimCheck, translate: opts.translate }).ask({
    question,
    language: opts.language ?? "en",
    detail: "simple",
    userId: "u",
  });

describe("sentence splitting", () => {
  it("splits on sentence ends, keeping citation brackets with their sentence", () => {
    expect(splitSentences("Polls open at 8.30 a.m. and close at 2.30 p.m. [P1]. Bring your PVC [P2]. Queue up.")).toEqual([
      "Polls open at 8.30 a.m. and close at 2.30 p.m. [P1].",
      "Bring your PVC [P2].",
      "Queue up.",
    ]);
  });
  it("splits after a citation that follows the full stop", () => {
    expect(splitSentences("You can transfer. [P1] You must apply early. [P1, P2]")).toEqual(["You can transfer. [P1]", "You must apply early. [P1, P2]"]);
  });
  it("treats lines and bullets as separate sentences", () => {
    expect(splitSentences("Steps:\n- Apply to the REC [P1]\n- Attach your card [P1]")).toEqual(["Steps:", "- Apply to the REC [P1]", "- Attach your card [P1]"]);
  });
  it("keeps a numbered list marker with its item (run B, Igbo FAQ-017: '1.' and '2.' were split off)", () => {
    expect(splitSentences("Do this: 1. Go to your polling unit [P1]. 2. Bring your PVC [P1].")).toEqual([
      "Do this:",
      "1. Go to your polling unit [P1].",
      "2. Bring your PVC [P1].",
    ]);
    expect(splitSentences("It is in Section 4. You must apply [P1].")).toEqual(["It is in Section 4.", "You must apply [P1]."]);
    expect(splitSentences("Steps:\n1. Go to your polling unit [P1].\n2) Bring your PVC [P1].")).toEqual(["Steps:", "1. Go to your polling unit [P1].", "2) Bring your PVC [P1]."]);
    expect(splitSentences("Nke a bụ ihe ndị ọzọ ị ga-eme: 1. Gbaa mbọ [P1]. 2. Wetara PVC [P1].")).not.toContain("1.");
  });
});

describe("claim-check reply parsing", () => {
  it("reads numbered verdicts in several forms", () => {
    expect(parseClaimsReply("1 SUPPORTED\n2. UNSUPPORTED\n3: supported", 3)).toEqual(["supported", "unsupported", "supported"]);
    expect(parseClaimsReply("1) **SUPPORTED**\n2 - UNSUPPORTED", 2)).toEqual(["supported", "unsupported"]);
  });
  it("counts a sentence without a readable verdict as unsupported (fail safe)", () => {
    expect(parseClaimsReply("1 SUPPORTED", 3)).toEqual(["supported", "unsupported", "unsupported"]);
  });
  it("returns null when nothing can be read (the check counts as unavailable)", () => {
    expect(parseClaimsReply("The answer looks fine to me.", 2)).toBeNull();
    expect(parseClaimsReply("", 2)).toBeNull();
  });
});

describe("removing sentences keeps the layout", () => {
  it("drops a removed bullet line entirely", () => {
    expect(removeSentences("Steps:\n- Apply [P1]\n- Bring proof [P1]", [2])).toBe("Steps:\n- Apply [P1]");
  });
  it("removes by position, so a repeated sentence elsewhere is not touched", () => {
    expect(removeSentences("Bring your PVC [P1]. Bring a friend [P1]. Bring your PVC [P1].", [2])).toBe("Bring your PVC [P1]. Bring a friend [P1].");
  });
  it("removes a whole numbered item, marker included", () => {
    expect(removeSentences("Steps: 1. Apply [P1]. 2. Bring proof [P1].", [2])).toBe("Steps: 1. Apply [P1].");
  });
});

describe("claim-support check in the pipeline", () => {
  const Q = "What time do polling units open and close?";

  it("shows a fully supported answer and records who checked it", async () => {
    const r = await ask(new Scripted({ compose: "Polling units open at 8.30 a.m. and close at 2.30 p.m. [P1]" }), Q);
    expect(r.status).toBe("answered");
    expect(r.claimsCheckedBy).toBe("m");
    expect(r.notices).not.toContain("claims_removed");
  });

  it("removes an unsupported sentence and keeps the supported, cited rest", async () => {
    const r = await ask(new Scripted({ compose: "Polling units open at 8.30 a.m. [P1]. Bring a friend to help you. [P1]", unsupported: /friend/ }), Q);
    expect(r.status).toBe("answered");
    expect(r.text).toContain("8.30");
    expect(r.text).not.toContain("friend");
    expect(r.notices).toContain("claims_removed");
    expect(r.diagnostics?.join(" ")).toContain("removed 1 of 2");
  });

  it("rejects the answer when nothing supported and cited is left", async () => {
    const r = await ask(new Scripted({ compose: "Bring a friend to help you. [P1]", unsupported: /friend/ }), Q);
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("grounding_failed");
    expect(r.notices).toContain("related_passages");
    expect(r.text).not.toContain("friend");
  });

  it("rejects the answer when only uncited sentences are left", async () => {
    const r = await ask(new Scripted({ compose: "You can vote. Polls open at 8.30 a.m. [P1]", unsupported: /8\.30/ }), Q);
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("grounding_failed");
  });

  it("fails safe to passages only when the check cannot run", async () => {
    const r = await ask(new Scripted({ compose: "Polling units open at 8.30 a.m. [P1]", claims: "down" }), Q);
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("claim_check_unavailable");
    expect(r.text).not.toContain("8.30");
  });

  it("fails safe to passages only when the check's reply cannot be read", async () => {
    const r = await ask(new Scripted({ compose: "Polling units open at 8.30 a.m. [P1]", claims: "Looks good." }), Q);
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("claim_check_unavailable");
  });

  it("runs before the relevance check, so relevance judges the text that would be shown", async () => {
    const p = new Scripted({ compose: "Polling units open at 8.30 a.m. [P1]. Bring a friend. [P1]", unsupported: /friend/ });
    await ask(p, Q);
    const tasks = p.calls.map((c) => c.task);
    expect(tasks.indexOf("claims")).toBeLessThan(tasks.indexOf("relevance"));
    expect(p.calls.find((c) => c.task === "relevance")!.user).not.toContain("friend");
  });

  it("can be switched off (CLAIM_CHECK=off)", async () => {
    const p = new Scripted({ compose: "Polling units open at 8.30 a.m. [P1]", claims: "down" });
    const r = await ask(p, Q, { claimCheck: false });
    expect(r.status).toBe("answered");
    expect(p.calls.map((c) => c.task)).not.toContain("claims");
  });
});

describe("regression: real unsupported answers from N-ATLaS run 1 and the hand-off capture (5 Dec 2026)", () => {
  // Pipeline behaviour with the real library and the recorded drafts. Whether the live model marks these
  // sentences UNSUPPORTED is checked against the real model by `npm run eval:claims` (src/eval/claims-regression.ts).

  it("polling unit (s.58): the 'Voter's Card or local electoral officials' answer is not shown", async () => {
    const draft = (req: ChatRequest) =>
      `To find your polling unit, you need to check the specific location where you are registered to vote. You can usually find this information on your Voter's Card or by checking with local electoral officials. Once you know your polling unit, you can go there to cast your vote. [${labelOf(req, "Conduct at polling units")}]`;
    // s.58 is no longer retrieved for "How do I find my polling unit?" (glossary change, 6 Dec 2026: that question now
    // finds s.56 and s.40). The check is exercised with a question that still retrieves s.58, with the same recorded draft.
    const r = await ask(new Scripted({ compose: draft, unsupported: /Voter's Card|registered to vote|go there to cast/ }), "What are the rules on conduct at polling units?", { library: real });
    expect(r.status).not.toBe("answered");
    expect(r.text).not.toContain("Voter's Card");
    expect(r.text).not.toContain("local electoral officials");
  });

  it("transfer (s.13): 'provide proof of residency' is removed, the supported part is kept", async () => {
    const draft = (req: ChatRequest) =>
      `Yes, you can transfer your registration to a new location [${labelOf(req, "Transfer of registered voters")}]. You need to apply to the Resident Electoral Commissioner of the state where you're currently living, provide proof of residency and your current voter's card, and make the request not later than 90 days before the election date in your new constituency.`;
    const r = await ask(new Scripted({ compose: draft, unsupported: /proof of residency/ }), "Can I transfer my registration to a new location?", { library: real });
    expect(r.text).not.toContain("proof of residency");
    expect(r.status).toBe("answered");
    expect(r.text).toContain("transfer your registration");
    expect(r.citations[0]!.section).toMatch(/^Section 13/);
    expect(r.notices).toContain("claims_removed");
  });

  it("the s.13 passage itself does not mention proof of residency (why the sentence is unsupported)", () => {
    const s13 = real.passages.filter((p) => p.documentId === "electoral-act-2026" && p.section.startsWith("Section 13 ")).map((p) => p.text).join(" ");
    expect(s13).toMatch(/resident/);
    expect(s13).not.toMatch(/proof/i);
  });
});

describe("translate mode (off by default)", () => {
  const Q = "Yaushe ake buɗe rumfunan zaɓe?";
  const EN = "Polling units open at 8.30 a.m. and close at 2.30 p.m. [P1]";

  it("is off unless switched on: the answer is written in the question's language", async () => {
    const p = new Scripted({ compose: EN });
    await ask(p, Q, { language: "ha" });
    expect(p.calls.find((c) => c.task === "compose")!.language).toBe("ha");
    expect(p.calls.map((c) => c.task)).not.toContain("translate");
  });

  it("writes and checks in English, then translates and labels the answer as translated", async () => {
    const p = new Scripted({ compose: EN, translate: "Ana buɗe rumfunan zaɓe da ƙarfe 8.30 na safe, a rufe da 2.30 na rana [1]" });
    const r = await ask(p, Q, { language: "ha", translate: true });
    const compose = p.calls.find((c) => c.task === "compose")!;
    expect(compose.language).toBe("en");
    expect(p.calls.find((c) => c.task === "claims")!.user).toContain("8.30 a.m.");
    expect(r.status).toBe("answered");
    expect(r.text).toContain("Ana buɗe");
    expect(r.notices).toContain("translated");
    expect(r.translatedBy).toBe("m");
  });

  it("does not use a translation that changes a number, and says so", async () => {
    const r = await ask(new Scripted({ compose: EN, translate: "Ana buɗe rumfunan zaɓe da ƙarfe 8 na safe [1]" }), Q, { language: "ha", translate: true });
    expect(r.text).toContain("8.30");
    expect(r.notices).toContain("translation_unavailable");
    expect(r.diagnostics?.join(" ")).toContain("numbers changed");
  });

  it("does not use a translation that drops a citation marker", async () => {
    const r = await ask(new Scripted({ compose: EN, translate: "Ana buɗe da 8.30, a rufe da 2.30" }), Q, { language: "ha", translate: true });
    expect(r.notices).toContain("translation_unavailable");
  });

  it("checkTranslation compares markers and numbers", () => {
    expect(checkTranslation("Within 90 days [1, 2].", "Cikin kwanaki 90 [1,2].")).toEqual([]);
    expect(checkTranslation("Within 90 days [1].", "Cikin kwanaki 60 [1].")[0]).toContain("numbers changed");
    expect(checkTranslation("Within 90 days [1].", "Cikin kwanaki 90.")[0]).toContain("citation markers changed");
  });
});

describe("citation fragments are not sentences (run B defect)", () => {
  it("joins a citation-only fragment to the sentence before it", () => {
    expect(splitSentences("To register you need a birth certificate or passport. This information is from [P2].")).toEqual([
      "To register you need a birth certificate or passport. This information is from [P2].",
    ]);
    expect(splitSentences("You apply in person to the electoral officer. (Passage [P4])")).toEqual(["You apply in person to the electoral officer. (Passage [P4])"]);
    expect(splitSentences("Apply early. Bring your card. [P1] [P2]")).toEqual(["Apply early.", "Bring your card. [P1] [P2]"]);
  });
  it("keeps real sentences that merely mention a source", () => {
    expect(splitSentences("Apply early [P1]. See Section 13 for the deadline [P1].")).toEqual(["Apply early [P1].", "See Section 13 for the deadline [P1]."]);
  });
  it("an answer is no longer rejected because a citation-only fragment was marked unsupported", async () => {
    const p = new Scripted({ compose: "Polling units open at 8.30 a.m. This information is from [P1].", unsupported: /^This information is from/ });
    const r = await ask(p, "What time do polling units open?");
    expect(r.status).toBe("answered");
    expect(r.notices).not.toContain("claims_removed");
    // The judge was never shown the fragment as a sentence of its own.
    const sent = sentencesOf(p.calls.find((c) => c.task === "claims")!.user);
    expect(sent.length).toBe(1);
  });
});

describe("claim judge setting", () => {
  class FakeNatlas implements ModelProvider {
    readonly name = "openatlas" as const;
    readonly tasks: string[] = [];
    async chat(req: ChatRequest): Promise<ChatResult> {
      this.tasks.push(req.task);
      const provenance: Provenance = { provider: "openatlas", model: "n", host: "h", attribution: "Powered by Awarri", natlas: true };
      if (req.task === "guard") return { text: "ALLOWED", provenance };
      if (req.task === "restate") return { text: "", provenance };
      if (req.task === "relevance") return { text: "YES", provenance };
      if (req.task === "claims") return { text: "1 UNSUPPORTED", provenance };
      return { text: "Polling units open at 8.30 a.m. [P1]", provenance };
    }
  }
  const make = (claimJudge: "natlas" | "fallback", gemma: Scripted, natlas: FakeNatlas) =>
    new AnswerService(fixture, glossary, new ModelRouter([natlas, gemma]), null, { claimJudge }).ask({ question: "What time do polling units open?", language: "en", detail: "simple", userId: "u" });

  it("natlas (default): N-ATLaS judges the claims", async () => {
    const n = new FakeNatlas();
    const g = new Scripted({ compose: "x" });
    await make("natlas", g, n);
    expect(n.tasks).toContain("claims");
    expect(g.calls.map((c) => c.task)).not.toContain("claims");
  });
  it("fallback: Gemma judges the claims and N-ATLaS is not asked", async () => {
    const n = new FakeNatlas();
    const g = new Scripted({ compose: "x" });
    const r = await make("fallback", g, n);
    expect(n.tasks).not.toContain("claims");
    expect(g.calls.map((c) => c.task)).toContain("claims");
    expect(n.tasks).toContain("compose"); // the answer is still written by N-ATLaS
    expect(r.claimsCheckedBy).toBe("m");
  });
  it("fallback: no fallback model means the check is unavailable, not a licence-cap message", async () => {
    const n = new FakeNatlas();
    const r = await new AnswerService(fixture, glossary, new ModelRouter([n]), null, { claimJudge: "fallback" }).ask({ question: "What time do polling units open?", language: "en", detail: "simple", userId: "u" });
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("claim_check_unavailable");
    expect(r.diagnostics?.join(" ")).toContain("no model available");
  });
});

describe("claim check for English only (CLAIM_CHECK=en)", () => {
  const draft = "Polling units open at 8.30 a.m. [P1]. Bring a friend. [P1]";
  const askWith = (p: Scripted, language: "en" | "ha") =>
    new AnswerService(fixture, glossary, new ModelRouter([p]), null, { claimCheck: true, claimCheckLanguages: ["en"] }).ask({ question: language === "en" ? "What time do polling units open?" : "Yaushe wuraren zabe ke buɗewa?", language, detail: "simple", userId: "u" });
  it("checks English answers", async () => {
    const p = new Scripted({ compose: draft, unsupported: /friend/ });
    const r = await askWith(p, "en");
    expect(p.calls.map((c) => c.task)).toContain("claims");
    expect(r.text).not.toContain("friend");
  });
  it("does not check Hausa, Yoruba or Igbo answers", async () => {
    const p = new Scripted({ compose: draft, unsupported: /friend/ });
    await askWith(p, "ha");
    expect(p.calls.map((c) => c.task)).not.toContain("claims");
  });
});
