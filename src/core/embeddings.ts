import type { ScoredPassage } from "./retrieval.ts";
import type { Passage } from "./types.ts";

/**
 * Passage and question embeddings (Gemini embedding API), a flat index file, and reciprocal rank fusion with BM25.
 * Used only when HYBRID_RETRIEVAL or SEMANTIC_ROUTING is on. Any failure leaves the keyword path in charge.
 */
export interface Embedder {
  readonly model: string;
  readonly dimensions: number;
  embed(texts: string[], kind: "query" | "document", signal?: AbortSignal): Promise<Float32Array[]>;
}

function unit(values: number[]): Float32Array {
  // gemini-embedding-001 vectors below 3072 dimensions are not normalised by the API.
  const length = Math.hypot(...values) || 1;
  return Float32Array.from(values, (v) => v / length);
}

export class GeminiEmbedder implements Embedder {
  readonly model: string;
  readonly dimensions: number;
  private readonly apiKey: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: { apiKey: string; model?: string; dimensions?: number; timeoutMs?: number; fetch?: typeof fetch }) {
    this.apiKey = options.apiKey;
    this.model = options.model ?? "gemini-embedding-001";
    this.dimensions = options.dimensions ?? 768;
    this.timeoutMs = options.timeoutMs ?? 4_000;
    this.fetchImpl = options.fetch ?? ((...args) => fetch(...args));
  }

  async embed(texts: string[], kind: "query" | "document", signal?: AbortSignal): Promise<Float32Array[]> {
    const timeout = AbortSignal.timeout(this.timeoutMs);
    const model = `models/${this.model}`;
    const res = await this.fetchImpl(`https://generativelanguage.googleapis.com/v1beta/${model}:batchEmbedContents`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": this.apiKey },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      body: JSON.stringify({
        requests: texts.map((text) => ({
          model,
          content: { parts: [{ text }] },
          taskType: kind === "query" ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT",
          outputDimensionality: this.dimensions,
        })),
      }),
    });
    if (!res.ok) throw new Error(`embedding request failed: HTTP ${res.status}`);
    const data = (await res.json()) as { embeddings?: Array<{ values: number[] }> };
    if (data.embeddings?.length !== texts.length) throw new Error("embedding reply has the wrong number of vectors");
    return data.embeddings.map((e) => unit(e.values));
  }
}

export interface EmbeddingFile {
  model: string;
  dimensions: number;
  libraryVersion: string;
  builtAt: string;
  /** passage id -> base64 of a little-endian Float32Array */
  vectors: Record<string, string>;
}

export const encodeVector = (v: Float32Array) => Buffer.from(v.buffer, v.byteOffset, v.byteLength).toString("base64");
export const decodeVector = (s: string) => {
  const b = Buffer.from(s, "base64");
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};

/** Dot product of unit vectors, i.e. cosine similarity. */
export function similarity(a: Float32Array, b: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i]! * b[i]!;
  return sum;
}

export class VectorIndex {
  private readonly rows: Array<{ passage: Passage; vector: Float32Array }>;

  /** Throws when the file was built for another library: stale vectors must never be used. */
  constructor(file: EmbeddingFile, passages: Passage[], libraryVersion: string) {
    if (file.libraryVersion !== libraryVersion) throw new Error(`embeddings were built for library ${file.libraryVersion}, not ${libraryVersion}: run "npm run embed"`);
    this.rows = passages.flatMap((passage) => (file.vectors[passage.id] ? [{ passage, vector: decodeVector(file.vectors[passage.id]!) }] : []));
    if (this.rows.length !== passages.length) throw new Error("embeddings file does not cover every passage");
  }

  search(query: Float32Array, limit: number): ScoredPassage[] {
    return this.rows
      .map((r) => ({ passage: r.passage, score: similarity(query, r.vector), matchedTerms: [] }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}

/**
 * Reciprocal rank fusion: each list adds 1/(k + rank). Scores of the two searches are never compared directly.
 * The returned score is the fused score scaled to the BM25 top score, so later closeness checks keep their meaning.
 */
export function fuse(keyword: ScoredPassage[], semantic: ScoredPassage[], limit: number, k = 60): ScoredPassage[] {
  const merged = new Map<string, { result: ScoredPassage; fused: number }>();
  for (const list of [keyword, semantic]) {
    list.forEach((result, rank) => {
      const entry = merged.get(result.passage.id) ?? { result, fused: 0 };
      entry.fused += 1 / (k + rank + 1);
      merged.set(result.passage.id, entry);
    });
  }
  const ranked = [...merged.values()].sort((a, b) => b.fused - a.fused).slice(0, limit);
  const scale = (keyword[0]?.score ?? 1) / (ranked[0]?.fused ?? 1);
  return ranked.map((e) => ({ ...e.result, score: e.fused * scale }));
}
