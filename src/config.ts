import { z } from "zod";

/** All configuration comes from the environment (.env, git-ignored). No keys or endpoint URLs live in code. */
const EnvSchema = z.object({
  MODEL_MODE: z.enum(["auto", "openatlas", "fallback", "mock"]).default("auto"),
  OPENATLAS_API_KEY: z.string().default(""),
  OPENATLAS_BASE_URL: z.string().default(""),
  FALLBACK_PROVIDER: z.string().default(""),
  FALLBACK_MODEL: z.string().default(""),
  FALLBACK_API_KEY: z.string().default(""),
  FALLBACK_BASE_URL: z.string().default(""),
  /** Gemma 4 thinking level. "minimal" avoids reasoning output and is fastest; "" leaves the model default. */
  FALLBACK_THINKING_LEVEL: z.string().default("minimal"),
  /** Retries on HTTP 503/429 for the first fallback: 0 or 1. A larger value counts as 1. */
  FALLBACK_RETRIES: z.coerce.number().int().min(0).default(1),
  /** Longest wait for one chat call to each provider, retries included (docs/DECISIONS.md D-037). */
  NATLAS_TIMEOUT_MS: z.coerce.number().int().positive().default(25_000),
  /** Longest wait for N-ATLaS to write an answer (compose, translate). Other steps use NATLAS_TIMEOUT_MS; guard and restate at most 12 s. */
  NATLAS_WRITE_TIMEOUT_MS: z.coerce.number().int().positive().default(50_000),
  FALLBACK_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),
  FALLBACK2_TIMEOUT_MS: z.coerce.number().int().positive().default(12_000),
  SPEECH_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  /** Longest one question waits for models in total; after it the official passages are shown. */
  REQUEST_LIMIT_MS: z.coerce.number().int().positive().default(80_000),
  /** Second fallback, tried after the first one: "llama" (OpenAI-compatible endpoint, e.g. a hosted Meta Llama). */
  FALLBACK2_PROVIDER: z.string().default(""),
  FALLBACK2_MODEL: z.string().default(""),
  FALLBACK2_API_KEY: z.string().default(""),
  FALLBACK2_BASE_URL: z.string().default(""),
  /** Shown with answers, e.g. "OpenRouter" (the upstream provider is appended from OpenRouter's response). */
  FALLBACK2_HOST: z.string().default(""),
  /** OpenRouter key, used when FALLBACK2_PROVIDER=openrouter and FALLBACK2_API_KEY is empty. */
  OPENROUTER_API_KEY: z.string().default(""),
  PORT: z.coerce.number().int().default(8787),
  HOST: z.string().default("127.0.0.1"),
  SESSION_HASH_SECRET: z.string().default(""),
  CAP_LIMIT: z.coerce.number().int().positive().default(1000),
  CAP_SOFT_RATIO: z.coerce.number().min(0.5).max(1).default(0.9),
  FEEDBACK_RETENTION_DAYS: z.coerce.number().int().positive().default(30),
  /** Claim-support check on every drafted answer. OFF by default (decision D-032): with N-ATLaS as judge it removed most answers; with Gemma (CLAIM_JUDGE=fallback) it did not pass the evaluation either. */
  /** Deterministic check that times and amounts in an answer appear in the cited passages (docs/DECISIONS.md D-036). */
  FIGURE_CHECK: z.enum(["on", "off"]).default("on"),
  CLAIM_CHECK: z.enum(["on", "off", "en"]).default("off"), // "en": English answers only
  /** Which model judges the claim check: N-ATLaS first (default), or the fallback models only (Gemma, then OpenRouter). */
  CLAIM_JUDGE: z.enum(["natlas", "fallback"]).default("natlas"),
  /** English-first-then-translate for Hausa, Yoruba and Igbo answers (off by default; not enabled until decided). */
  TRANSLATE_MODE: z.enum(["on", "off"]).default("off"),
  /**
   * Trust X-Forwarded-For from a reverse proxy, so rate limits apply per user and not per proxy (see docs/DEPLOYMENT.md).
   * "true" trusts every hop (the first, client-set entry wins); a number trusts that many proxy hops, so the entry the
   * nearest proxy appended wins (Azure Container Apps: "1", see docs/DEPLOY_AZURE.md).
   */
  TRUST_PROXY: z.string().regex(/^(true|false|[1-9])$/).default("false"),
  /** Header the platform proxy sets to the real client address (Fly.io: fly-client-ip; Render: cf-connecting-ip, see docs/DECISIONS.md D-038). Empty: use the address Fastify derives. */
  CLIENT_IP_HEADER: z.string().default(""),
  /**
   * Test tunnels only: when set, requests arriving through a proxy or tunnel must send it in X-OC-Access.
   * Empty (off) by default; never set for a deployment or the submission (the Dockerfile forces it empty).
   * Pass it in the process environment for a test session; do not write it to .env or any file.
   */
  TUNNEL_ACCESS_TOKEN: z.union([z.literal(""), z.string().min(24, "TUNNEL_ACCESS_TOKEN must be at least 24 characters")]).default(""),
  /**
   * Keyword plus embedding search, and a second, embedding-based stage for fixed topics (docs/DECISIONS.md D-042).
   * Both send the question text to Google, also when N-ATLaS is working. Off by default.
   */
  HYBRID_RETRIEVAL: z.enum(["on", "off"]).default("off"),
  SEMANTIC_ROUTING: z.enum(["on", "off"]).default("off"),
  SEMANTIC_THRESHOLD: z.coerce.number().min(0).max(1).default(0.9),
  EMBEDDING_MODEL: z.string().default("gemini-embedding-001"),
  EMBED_TIMEOUT_MS: z.coerce.number().int().positive().default(4_000),
  EMBEDDINGS_PATH: z.string().default("sources/index/embeddings.json"),
  /** One model call for the guard and the search restatement in Hausa, Yoruba and Igbo (D-043). Off until evaluated. */
  MERGE_GUARD_RESTATE: z.enum(["on", "off"]).default("off"),
  /** Code checks for known wrong claims in drafted answers (D-044). */
  ANSWER_CHECKS: z.enum(["on", "off"]).default("on"),
  /** Bounded orchestrator with tools, follow-ups and a trace (API 1.3, D-046). */
  AGENT: z.enum(["on", "off"]).default("off"),
  /** Compare official pages with the reviewed copy (D-047). Needs FIRECRAWL_API_KEY. */
  SOURCE_FRESHNESS: z.enum(["on", "off"]).default("off"),
  FIRECRAWL_API_KEY: z.string().default(""),
  /** Anonymous (topic, language, outcome) counters (D-048). */
  COUNTERS: z.enum(["on", "off"]).default("off"),
  /** Low-bandwidth endpoints (D-049). */
  LITE_API: z.enum(["on", "off"]).default("off"),
  /** /api/status and /api/about (D-050). */
  STATUS_API: z.enum(["on", "off"]).default("off"),
  /** gzip for API replies and the web app (D-055). On by default: it changes no content, only transfer size. */
  COMPRESSION: z.enum(["on", "off"]).default("on"),
  /** Proposed Yoruba and Igbo patterns and the registration check (D-051). Unreviewed. */
  ANSWER_CHECKS_EXTRA: z.enum(["on", "off"]).default("off"),
  /** Section-title boost in keyword search (D-060). Off: it raised held-out hits but cost two gold top-1 places. */
  TITLE_BOOST: z.enum(["on", "off"]).default("off"),
  /** The registration check of D-051 for English answers only. */
  REGISTRATION_CHECK_EN: z.enum(["on", "off"]).default("off"),
  /** At least 24 characters. Unset: the counters export route does not exist. Set it in the host's settings only. */
  COUNTERS_EXPORT_TOKEN: z.union([z.literal(""), z.string().min(24, "COUNTERS_EXPORT_TOKEN must be at least 24 characters")]).default(""),
  LIBRARY_PATH: z.string().default("sources/index/library.json"),
  GLOSSARY_PATH: z.string().default("data/glossary.json"),
  DATA_DIR: z.string().default("var"),
});

export type Config = z.infer<typeof EnvSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return EnvSchema.parse(env);
}
