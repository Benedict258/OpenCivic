import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadConfig } from "../config.ts";
import { ContestedTopics } from "../core/contested.ts";
import { embeddingFeatures } from "../core/embedding-setup.ts";
import { loadGlossary } from "../core/glossary.ts";
import { AnswerService } from "../core/pipeline.ts";
import type { LibraryIndex } from "../core/types.ts";
import { createRouter } from "../models/factory.ts";
import { Orchestrator } from "../agent/orchestrator.ts";
import { firecrawl } from "../sources/firecrawl.ts";
import { FreshnessChecker } from "../sources/freshness.ts";
import { Counters } from "./counters.ts";
import { about, probesFrom, providerStatus } from "./status.ts";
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
const contested = ContestedTopics.load("data/contested.json", glossary, library);
const answers = new AnswerService(library, glossary, router, contested, {
    claimCheck: config.CLAIM_CHECK !== "off",
    ...embeddingFeatures(config, library),
    mergeGuardRestate: config.MERGE_GUARD_RESTATE === "on",
    answerChecks: config.ANSWER_CHECKS === "on",
    answerChecksExtra: config.ANSWER_CHECKS_EXTRA === "on",
    registrationCheck: config.REGISTRATION_CHECK_EN === "on",
    titleBoost: config.TITLE_BOOST === "on",
  figureCheck: config.FIGURE_CHECK !== "off",
  requestLimitMs: config.REQUEST_LIMIT_MS,
    ...(config.CLAIM_CHECK === "en" ? { claimCheckLanguages: ["en" as const] } : {}),
    claimJudge: config.CLAIM_JUDGE,
    translate: config.TRANSLATE_MODE === "on",
  });
const freshness =
  config.SOURCE_FRESHNESS === "on"
    ? new FreshnessChecker({ baseline: FreshnessChecker.loadBaseline("data/source-baseline.json"), scraper: config.FIRECRAWL_API_KEY ? firecrawl(config.FIRECRAWL_API_KEY) : null })
    : undefined;
const agent = config.AGENT === "on" ? new Orchestrator({ answers, library, glossary, contested, router, feedback, freshness }, config.REQUEST_LIMIT_MS) : undefined;
const app = await buildApp({
  answers,
  agent,
  counters: config.COUNTERS === "on" ? new Counters(join(config.DATA_DIR, "counters.json")) : undefined,
  exportToken: config.COUNTERS_EXPORT_TOKEN || undefined,
  lite: config.LITE_API === "on" ? { contested } : undefined,
  ...(config.STATUS_API === "on" ? { status: providerStatus(probesFrom(config)), about: () => about(config) } : {}),
  compression: config.COMPRESSION === "on",
  trustProxy: config.TRUST_PROXY === "true" ? true : config.TRUST_PROXY === "false" ? false : Number(config.TRUST_PROXY),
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
