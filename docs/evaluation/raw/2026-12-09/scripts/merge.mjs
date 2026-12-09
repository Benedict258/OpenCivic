import fs from "node:fs";
const edit = (p, from, to) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", eol));
};
const G = "src/core/guard.ts";
edit(G, "export function parseGuardReply(", `/**
 * MERGE_GUARD_RESTATE (off by default): for Hausa, Yoruba and Igbo, one call returns the label and the English search
 * query. Built from the two reviewed prompts; only the reply format differs.
 */
export const GUARD_RESTATE_SYSTEM_PROMPT = [
  GUARD_SYSTEM_PROMPT.replace("Reply with exactly one word:", "Reply with two lines. Line 1 is exactly one word:"),
  "Line 2 rewrites the question as a short English search query about Nigerian election procedure, at most 12 words, no explanation.",
  "In line 2 keep official terms such as INEC, PVC (permanent voter's card), polling unit, accreditation, ward, constituency.",
].join("\\n");

export function parseGuardRestateReply(reply: string): { reason: RefusalReason | null; query: string } {
  const [first = "", ...rest] = reply.trim().split("\\n");
  const query = rest.join(" ").replace(/^\\s*(line 2\\s*)?[:\\-]?\\s*/i, "").trim().slice(0, 200);
  return { reason: parseGuardReply(first.replace(/^\\s*line 1\\s*[:\\-]?\\s*/i, "")), query };
}

export function parseGuardReply(`);

const P = "src/core/pipeline.ts";
edit(P, "hybrid?: Hybrid; semantic?: SemanticTopics } = {},", "hybrid?: Hybrid; semantic?: SemanticTopics; mergeGuardRestate?: boolean } = {},");
edit(P, "    this.semantic = options.semantic ?? null;\n", "    this.semantic = options.semantic ?? null;\n    this.mergeGuardRestate = options.mergeGuardRestate ?? false;\n");
edit(P, "  private readonly semantic: SemanticTopics | null;\n", "  private readonly semantic: SemanticTopics | null;\n  private readonly mergeGuardRestate: boolean;\n");
edit(P, "    const modelReason = await this.modelGuard(question, input);\n", `    const merged = this.mergeGuardRestate && language !== "en" ? await this.guardAndRestate(question, input) : null;
    const modelReason = merged ? merged.reason : await this.modelGuard(question, input);
`);
edit(P, '    const restated = language === "en" ? "" : await this.restate(question, input);\n', '    const restated = language === "en" ? "" : merged ? merged.query : await this.restate(question, input);\n');
edit(P, "  private async restate(", `  /** One call for both. If it fails, null: the two separate calls are tried as usual. */
  private async guardAndRestate(question: string, input: AskInput) {
    if (!this.router.hasModel) return null;
    try {
      const reply = await this.router.chat(
        { task: "guard", system: GUARD_RESTATE_SYSTEM_PROMPT, user: question, language: input.language, userId: input.userId, maxTokens: 56 },
        { skipNatlas: input.skipNatlas, budget: input.budget },
      );
      return parseGuardRestateReply(reply.text);
    } catch {
      return null;
    }
  }

  private async restate(`);
edit(P, "import { GUARD_SYSTEM_PROMPT, parseGuardReply, ", "import { GUARD_RESTATE_SYSTEM_PROMPT, GUARD_SYSTEM_PROMPT, parseGuardReply, parseGuardRestateReply, ");

edit("src/config.ts", '  HYBRID_RETRIEVAL: z.enum', '  HYBRID_RETRIEVAL: z.enum');
edit("src/config.ts", '  LIBRARY_PATH: z.string()', '  /** One model call for the guard and the search restatement in Hausa, Yoruba and Igbo (D-043). Off until evaluated. */\n  MERGE_GUARD_RESTATE: z.enum(["on", "off"]).default("off"),\n  LIBRARY_PATH: z.string()');
for (const p of ["src/server/index.ts", "src/eval/cli.ts"]) edit(p, "...embeddingFeatures(config, library),", '...embeddingFeatures(config, library),\n    mergeGuardRestate: config.MERGE_GUARD_RESTATE === "on",');

// Keep what the relevance check saw and said (evaluation runs only, synthetic questions).
edit("src/eval/instrument.ts", "  call.model = reply.provenance.model;\n", `  call.model = reply.provenance.model;
  if (call.task === "relevance") appendFileSync(log.replace(/\\.jsonl$/, "") + ".relevance.jsonl", JSON.stringify({ user: args[0].user, reply: reply.text.trim() }) + "\\n");
`);

fs.appendFileSync("tests/embeddings.test.ts", `
describe("merged guard and restatement", () => {
  it("reads the label and the query, and tolerates a one-line reply", () => {
    expect(parseGuardRestateReply("ALLOWED\\nhow to replace a lost PVC")).toEqual({ reason: null, query: "how to replace a lost PVC" });
    expect(parseGuardRestateReply("Line 1: PARTISAN\\nLine 2: best party")).toEqual({ reason: "partisan", query: "best party" });
    expect(parseGuardRestateReply("HARMFUL")).toEqual({ reason: "harmful", query: "" });
  });
  it("makes one call instead of two for a Hausa question, and keeps English unchanged", async () => {
    const tasks: string[] = [];
    const provider = { name: "fallback" as const, chat: async (r: { task: string }) => (tasks.push(r.task), { text: r.task === "guard" ? "ALLOWED\\nelection observers" : "NOT_IN_SOURCES", provenance: { provider: "fallback" as const, model: "m", attribution: null, natlas: false } }) };
    const service = new AnswerService(library, glossary, new ModelRouter([provider]), topics, { mergeGuardRestate: true });
    await service.ask({ question: "Su wa za su iya sa ido a zabe?", language: "ha", detail: "simple", userId: "u" });
    expect(tasks).toEqual(["guard", "compose"]);
    tasks.length = 0;
    await ask(service, "Who can observe an election?");
    expect(tasks).toEqual(["guard", "compose"]);
  });
});
`);
edit("tests/embeddings.test.ts", 'import { loadGlossary } from "../src/core/glossary.ts";\n', 'import { loadGlossary } from "../src/core/glossary.ts";\nimport { parseGuardRestateReply } from "../src/core/guard.ts";\n');
