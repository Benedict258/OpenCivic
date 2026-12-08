import { existsSync, readFileSync } from "node:fs";
import type { Config } from "../config.ts";
import { GeminiEmbedder, VectorIndex, type EmbeddingFile } from "./embeddings.ts";
import type { Hybrid } from "./pipeline.ts";
import { SemanticTopics, type TopicExamples } from "./semantic.ts";
import type { LibraryIndex } from "./types.ts";

/** Builds the optional embedding features. A missing key or a stale index switches them off, with the reason logged. */
export function embeddingFeatures(config: Config, library: LibraryIndex): { hybrid?: Hybrid; semantic?: SemanticTopics } {
  const wanted = config.HYBRID_RETRIEVAL === "on" || config.SEMANTIC_ROUTING === "on";
  if (!wanted) return {};
  if (!config.FALLBACK_API_KEY) {
    console.warn("Embedding features are on but FALLBACK_API_KEY is not set: using keywords only.");
    return {};
  }
  const embedder = new GeminiEmbedder({ apiKey: config.FALLBACK_API_KEY, model: config.EMBEDDING_MODEL, timeoutMs: config.EMBED_TIMEOUT_MS });
  const out: { hybrid?: Hybrid; semantic?: SemanticTopics } = {};
  if (config.SEMANTIC_ROUTING === "on") {
    const examples = JSON.parse(readFileSync("data/topic-examples.json", "utf8")) as TopicExamples;
    out.semantic = new SemanticTopics(embedder, examples, config.SEMANTIC_THRESHOLD);
  }
  if (config.HYBRID_RETRIEVAL === "on") {
    try {
      if (!existsSync(config.EMBEDDINGS_PATH)) throw new Error(`no embeddings file: run "npm run embed"`);
      const file = JSON.parse(readFileSync(config.EMBEDDINGS_PATH, "utf8")) as EmbeddingFile;
      if (file.model !== embedder.model) throw new Error(`embeddings were built with ${file.model}, not ${embedder.model}`);
      out.hybrid = { embedder, index: new VectorIndex(file, library.passages, library.version) };
    } catch (err) {
      console.warn(`Hybrid search is off: ${(err as Error).message}`);
    }
  }
  return out;
}
