// Run on the merged tree: defaults with nothing set, and the live app's settings (names from docs/DEPLOY_RENDER.md,
// with dummy values: no real value is read or printed).
import { loadConfig } from "file:///C:/Users/NIHUB%20PC/Desktop/Benedict's%20Space/OpenCivic/src/config.ts";
const none = loadConfig({});
const flags = ["AGENT", "SOURCE_FRESHNESS", "COUNTERS", "LITE_API", "STATUS_API", "HYBRID_RETRIEVAL", "SEMANTIC_ROUTING", "MERGE_GUARD_RESTATE", "ANSWER_CHECKS_EXTRA", "REGISTRATION_CHECK_EN", "ANSWER_CHECKS", "FIGURE_CHECK", "CLAIM_CHECK", "TRANSLATE_MODE"];
for (const f of flags) console.log(f.padEnd(24), none[f]);
console.log("COUNTERS_EXPORT_TOKEN set:", none.COUNTERS_EXPORT_TOKEN !== "", "| FIRECRAWL_API_KEY set:", none.FIRECRAWL_API_KEY !== "");
const live = loadConfig({ PORT: "10000", CLIENT_IP_HEADER: "cf-connecting-ip", TRUST_PROXY: "false", MODEL_MODE: "auto", FALLBACK_PROVIDER: "gemini", FALLBACK_MODEL: "gemma-4-26b-a4b-it", OPENATLAS_API_KEY: "x", OPENATLAS_BASE_URL: "x", FALLBACK_API_KEY: "x", OPENROUTER_API_KEY: "x", SESSION_HASH_SECRET: "x" });
console.log("live app settings load without error; new optional features still off:", flags.slice(0, 10).filter((f) => !["ANSWER_CHECKS_EXTRA"].includes(f)).every((f) => live[f] === "off"));
