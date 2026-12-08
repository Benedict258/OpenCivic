import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadConfig } from "../config.ts";
import { ContestedTopics } from "../core/contested.ts";
import { embeddingFeatures } from "../core/embedding-setup.ts";
import { loadGlossary } from "../core/glossary.ts";
import { AnswerService } from "../core/pipeline.ts";
import type { LibraryIndex } from "../core/types.ts";
import { createRouter } from "../models/factory.ts";
import { buildApp } from "./app.ts";
import { LicenceCapGuard } from "./capguard.ts";
import { FeedbackStore } from "./feedback.ts";
import { SessionHasher } from "./session.ts";

const config = loadConfig();
const libraryBuilt = existsSync(config.LIBRARY_PATH);
const library: LibraryIndex = libraryBuilt
  ? (JSON.parse(readFileSync(config.LIBRARY_PATH, "utf8")) as LibraryIndex)
  : { version: "none", builtAt: "", documents: [], passages: [] };
if (!libraryBuilt) console.warn(`No source library at ${config.LIBRARY_PATH}. Run "npm run ingest" after adding approved documents.`);

const router = createRouter(config);
if (config.MODEL_MODE === "mock") {
  console.warn("MODEL_MODE=mock is for automated tests only. Do not use it for demos or the submission.");
}
const feedback = new FeedbackStore(join(config.DATA_DIR, "feedback.jsonl"), config.FEEDBACK_RETENTION_DAYS);
feedback.purge();
setInterval(() => feedback.purge(), 86_400_000).unref();
const capGuard = new LicenceCapGuard({ path: join(config.DATA_DIR, "cap.json"), limit: config.CAP_LIMIT, softRatio: config.CAP_SOFT_RATIO });

const glossary = loadGlossary(config.GLOSSARY_PATH);
const app = await buildApp({
  answers: new AnswerService(library, glossary, router, ContestedTopics.load("data/contested.json", glossary, library), {
    claimCheck: config.CLAIM_CHECK !== "off",
    ...embeddingFeatures(config, library),
    mergeGuardRestate: config.MERGE_GUARD_RESTATE === "on",
    answerChecks: config.ANSWER_CHECKS === "on",
  figureCheck: config.FIGURE_CHECK !== "off",
  requestLimitMs: config.REQUEST_LIMIT_MS,
    ...(config.CLAIM_CHECK === "en" ? { claimCheckLanguages: ["en" as const] } : {}),
    claimJudge: config.CLAIM_JUDGE,
    translate: config.TRANSLATE_MODE === "on",
  }),
  trustProxy: config.TRUST_PROXY === "true",
  clientIpHeader: config.CLIENT_IP_HEADER || undefined,
  tunnelAccessToken: config.TUNNEL_ACCESS_TOKEN,
  router,
  glossary: loadGlossary(config.GLOSSARY_PATH),
  feedback,
  sessions: new SessionHasher(config.SESSION_HASH_SECRET),
  capGuard,
  reviewStatus: JSON.parse(readFileSync("data/review-status.json", "utf8")),
  mode: config.MODEL_MODE,
  libraryBuilt,
  webRoot: "dist/web",
  logger: true,
});

if (config.TUNNEL_ACCESS_TOKEN) {
  console.warn("TEST ACCESS GATE ON: requests through a proxy or tunnel need the X-OC-Access token. Test sessions only; never set for a deployment or the submission.");
}
await app.listen({ port: config.PORT, host: config.HOST });
console.log(`OpenCivic on http://${config.HOST}:${config.PORT} (models: ${router.chain.map((p) => p.name).join(" > ") || "none, retrieval-only"})`);
