// Offline build of passage embeddings: npm run embed. Needs FALLBACK_API_KEY (Gemini). Only public source text is sent.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadConfig } from "../config.ts";
import { encodeVector, GeminiEmbedder, type EmbeddingFile } from "../core/embeddings.ts";
import type { LibraryIndex } from "../core/types.ts";

const config = loadConfig();
if (!config.FALLBACK_API_KEY) throw new Error("FALLBACK_API_KEY is not set");
const library = JSON.parse(readFileSync(config.LIBRARY_PATH, "utf8")) as LibraryIndex;
const embedder = new GeminiEmbedder({ apiKey: config.FALLBACK_API_KEY, model: config.EMBEDDING_MODEL, timeoutMs: 60_000 });
const out = config.EMBEDDINGS_PATH;

const previous = existsSync(out) ? (JSON.parse(readFileSync(out, "utf8")) as EmbeddingFile) : null;
const file: EmbeddingFile =
  previous?.libraryVersion === library.version && previous.model === embedder.model
    ? previous // resume after a rate limit
    : { model: embedder.model, dimensions: embedder.dimensions, libraryVersion: library.version, builtAt: new Date().toISOString(), vectors: {} };

const todo = library.passages.filter((p) => !file.vectors[p.id]);
const BATCH = 20;
for (let i = 0; i < todo.length; ) {
  const batch = todo.slice(i, i + BATCH);
  try {
    const vectors = await embedder.embed(batch.map((p) => `${p.section}\n${p.text}`), "document");
    batch.forEach((p, n) => (file.vectors[p.id] = encodeVector(vectors[n]!)));
    writeFileSync(out, JSON.stringify(file));
    i += BATCH;
    console.log(`${Object.keys(file.vectors).length}/${library.passages.length}`);
    await new Promise((done) => setTimeout(done, 15_000));
  } catch (err) {
    console.error(String(err instanceof Error ? err.message : err));
    if (!String(err).includes("429")) throw err;
    await new Promise((done) => setTimeout(done, 65_000));
  }
}
