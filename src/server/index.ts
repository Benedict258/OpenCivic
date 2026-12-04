import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadConfig } from "../config.ts";
import { loadGlossary } from "../core/glossary.ts";
import { AnswerService } from "../core/pipeline.ts";
import type { LibraryIndex } from "../core/types.ts";
import { createRouter } from "../models/factory.ts";
import { buildApp } from "./app.ts";
import { FeedbackStore } from "./feedback.ts";
import { SessionHasher } from "./session.ts";

const config = loadConfig();
const libraryBuilt = existsSync(config.LIBRARY_PATH);
const library: LibraryIndex = libraryBuilt
  ? (JSON.parse(readFileSync(config.LIBRARY_PATH, "utf8")) as LibraryIndex)
  : { version: "none", builtAt: "", documents: [], passages: [] };
if (!libraryBuilt) console.warn(`No source library at ${config.LIBRARY_PATH}. Run "npm run ingest" after adding approved documents.`);

const router = createRouter(config);
const feedback = new FeedbackStore(join(config.DATA_DIR, "feedback.jsonl"), config.FEEDBACK_RETENTION_DAYS);
feedback.purge();
setInterval(() => feedback.purge(), 86_400_000).unref();

const app = await buildApp({
  answers: new AnswerService(library, loadGlossary(config.GLOSSARY_PATH), router),
  router,
  glossary: loadGlossary(config.GLOSSARY_PATH),
  feedback,
  sessions: new SessionHasher(config.SESSION_HASH_SECRET),
  mode: config.MODEL_MODE,
  libraryBuilt,
  webRoot: "dist/web",
  logger: true,
});

await app.listen({ port: config.PORT, host: config.HOST });
console.log(`OpenCivic on http://${config.HOST}:${config.PORT} (models: ${router.chain.map((p) => p.name).join(" > ") || "none, retrieval-only"})`);
