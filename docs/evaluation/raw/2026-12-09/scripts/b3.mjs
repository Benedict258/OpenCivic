import fs from "node:fs";
const edit = (p, from, to) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", eol));
};
const C = "src/config.ts";
edit(C, '  LIBRARY_PATH: z.string().default("sources/index/library.json"),', `  /**
   * Keyword plus embedding search, and a second, embedding-based stage for fixed topics (docs/DECISIONS.md D-042).
   * Both send the question text to Google, also when N-ATLaS is working. Off by default.
   */
  HYBRID_RETRIEVAL: z.enum(["on", "off"]).default("off"),
  SEMANTIC_ROUTING: z.enum(["on", "off"]).default("off"),
  SEMANTIC_THRESHOLD: z.coerce.number().min(0).max(1).default(0.9),
  EMBEDDING_MODEL: z.string().default("gemini-embedding-001"),
  EMBED_TIMEOUT_MS: z.coerce.number().int().positive().default(4_000),
  EMBEDDINGS_PATH: z.string().default("sources/index/embeddings.json"),
  LIBRARY_PATH: z.string().default("sources/index/library.json"),`);

const P = "src/core/pipeline.ts";
edit(P, 'figureCheck?: boolean; requestLimitMs?: number } = {},', 'figureCheck?: boolean; requestLimitMs?: number; hybrid?: Hybrid; semantic?: SemanticTopics } = {},');
edit(P, "    this.requestLimitMs = options.requestLimitMs ?? 45_000;\n", "    this.requestLimitMs = options.requestLimitMs ?? 45_000;\n    this.hybrid = options.hybrid ?? null;\n    this.semantic = options.semantic ?? null;\n");
edit(P, "  private readonly requestLimitMs: number;\n", "  private readonly requestLimitMs: number;\n  private readonly hybrid: Hybrid | null;\n  private readonly semantic: SemanticTopics | null;\n");
edit(P, "    const contested = this.contested?.match(question);\n", "    // Second stage, only when the keywords found nothing: similarity to example questions (SEMANTIC_ROUTING).\n    const contested = this.contested?.match(question) ?? (await this.semanticTopic(question));\n");
edit(P, "    const results = this.wholeSections(bridged ? retrieve(this.index, [question, ...expansions, restated]) : []);\n", "    const found = bridged ? retrieve(this.index, [question, ...expansions, restated]) : [];\n    const results = this.wholeSections(await this.withEmbeddings(found, question, restated));\n");
edit(P, "  private async checkClaims(", `  /** Hybrid search: embedding results fused with the keyword results. Never rescues an empty keyword search. */
  private async withEmbeddings(found: ScoredPassage[], question: string, restated: string): Promise<ScoredPassage[]> {
    if (!this.hybrid || found.length === 0) return found;
    try {
      const [query] = await this.hybrid.embedder.embed([restated || question], "query");
      return fuse(found, this.hybrid.index.search(query!, DEFAULT_RETRIEVAL.limit * 2), DEFAULT_RETRIEVAL.limit);
    } catch (err) {
      console.error(\`Embedding search unavailable: \${(err as Error).name}\`);
      return found;
    }
  }

  private async semanticTopic(question: string): Promise<ContestedMatch | null> {
    if (!this.semantic || !this.contested) return null;
    const id = await this.semantic.match(question);
    return id ? this.contested.byId(id) : null;
  }

  private async checkClaims(`);
const s = fs.readFileSync(P, "utf8").replaceAll("\r\n", "\n");
const line = s.split("\n").find((l) => l.startsWith("import ") && l.includes('"./retrieval.ts"'));
if (!line.includes("DEFAULT_RETRIEVAL")) edit(P, line, line.replace("import { ", "import { DEFAULT_RETRIEVAL, "));
edit(P, 'import { GUARD_SYSTEM_PROMPT', 'import { fuse, type Embedder, type VectorIndex } from "./embeddings.ts";\nimport type { SemanticTopics } from "./semantic.ts";\nimport type { ContestedMatch } from "./contested.ts";\nimport { GUARD_SYSTEM_PROMPT');
edit(P, "export class AnswerService", "export interface Hybrid {\n  embedder: Embedder;\n  index: VectorIndex;\n}\n\nexport class AnswerService");

edit("src/core/contested.ts", "  /** Checks a drafted answer:", `  byId(id: string): ContestedMatch | null {
    const topic = this.topics.find((t) => t.id === id);
    return topic ? { topic, passages: this.resolve(topic) } : null;
  }

  /** Checks a drafted answer:`);
