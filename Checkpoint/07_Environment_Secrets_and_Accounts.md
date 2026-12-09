# 07 Environment, secrets and accounts

**No values are recorded here.** Local values live in `.env` (git-ignored; `.env.example` is the public template with empty or non-secret values). On Render, values live in the service's Environment tab in the dashboard. All settings are read and validated in `src/config.ts` (zod, with defaults).

## Settings table
"Secret" = never print, log or commit. "Required" = needed for the live app as it runs today; everything else has a default.

| Name | Purpose | Stored in | Secret | Required |
|---|---|---|---|---|
| `MODEL_MODE` | `auto` (use configured providers), `openatlas`, `fallback`, `mock` (tests only) | `.env`, Render | no | optional (`auto`) |
| `OPENATLAS_API_KEY` | N-ATLaS / OpenAtlas gateway key | `.env`, Render dashboard only | **yes** | for N-ATLaS |
| `OPENATLAS_BASE_URL` | Gateway address; temporary, changes per tunnel; never print or commit | `.env`, Render dashboard only | **yes** | for N-ATLaS |
| `FALLBACK_PROVIDER`, `FALLBACK_MODEL` | First fallback (`gemini`, `gemma-4-26b-a4b-it`) | `.env`, Render | no | live app |
| `FALLBACK_API_KEY` | Gemini API key (also used by `npm run embed` and hybrid search) | `.env`, Render | **yes** | live app |
| `FALLBACK_BASE_URL` | Override for the fallback endpoint | `.env` | no | optional |
| `FALLBACK_THINKING_LEVEL`, `FALLBACK_RETRIES` | Gemma thinking level (`minimal`); retries on 503/429 (0 or 1) | `.env` | no | optional |
| `FALLBACK2_PROVIDER`, `FALLBACK2_MODEL`, `FALLBACK2_BASE_URL`, `FALLBACK2_HOST` | Second fallback via OpenRouter (`google/gemma-4-31b-it:free`) and its label | `.env`, Render | no | optional |
| `FALLBACK2_API_KEY`, `OPENROUTER_API_KEY` | Key for the second fallback | `.env`, Render | **yes** | optional |
| `NATLAS_TIMEOUT_MS`, `FALLBACK_TIMEOUT_MS`, `FALLBACK2_TIMEOUT_MS`, `SPEECH_TIMEOUT_MS`, `REQUEST_LIMIT_MS` | Timeouts: 25 s, 15 s, 12 s, 30 s per call; 45 s per question | `.env` | no | optional |
| `PORT`, `HOST` | Listen address (Render: `PORT=10000`; the Dockerfile sets `HOST=0.0.0.0`) | Render | no | live app |
| `SESSION_HASH_SECRET` | Secret for hashing the browser session ID | `.env`, Render | **yes** | live app |
| `CAP_LIMIT`, `CAP_SOFT_RATIO` | N-ATLaS licence cap guard (1,000 users, soft limit 0.9) | `.env` | no | optional |
| `FEEDBACK_RETENTION_DAYS` | Days consented problem reports are kept (30) | `.env` | no | optional |
| `TRUST_PROXY`, `CLIENT_IP_HEADER` | Behind a proxy: `false` and `cf-connecting-ip` on Render | Render | no | live app |
| `TUNNEL_ACCESS_TOKEN` | Test-tunnel gate (min 24 chars). Pass in the process environment for a test session only; never write to a file; the Dockerfile forces it empty | process env only | **yes** | no |
| `FIGURE_CHECK`, `ANSWER_CHECKS` | Code checks on drafted answers; both **on** by default | `.env` | no | optional |
| `CLAIM_CHECK`, `CLAIM_JUDGE`, `TRANSLATE_MODE` | Claim-support check and translate mode (**off**); judge `natlas` or `fallback` | `.env` | no | optional |
| `HYBRID_RETRIEVAL`, `SEMANTIC_ROUTING`, `SEMANTIC_THRESHOLD`, `EMBEDDING_MODEL`, `EMBED_TIMEOUT_MS`, `EMBEDDINGS_PATH` | Embedding search and routing (**off**). Turning them on sends every question to Google | `.env` | no | no |
| `MERGE_GUARD_RESTATE` | One model call for guard and restatement (**off**) | `.env` | no | no |
| `ANSWER_CHECKS_EXTRA`, `REGISTRATION_CHECK_EN` | Proposed answer-side patterns, unreviewed (**off**) | `.env` | no | no |
| `AGENT` | Orchestrator with tools (**off**; prompts pending approval) | `.env` | no | no |
| `SOURCE_FRESHNESS`, `FIRECRAWL_API_KEY` | Source freshness notice and Firecrawl fetching (**off**; no key held yet) | `.env`, dashboard | key **yes** | no |
| `COUNTERS`, `COUNTERS_EXPORT_TOKEN` | Anonymous counters (**off**); export route exists only when the token (min 24 chars) is set; dashboard only, never in a file | Render dashboard | token **yes** | no |
| `LITE_API`, `STATUS_API` | Low-bandwidth and status/about endpoints (**off**) | `.env` | no | no |
| `LIBRARY_PATH`, `GLOSSARY_PATH`, `DATA_DIR` | File locations (`sources/index/library.json`, `data/glossary.json`, `var`; the Dockerfile sets `DATA_DIR=/app/var`) | `.env` | no | optional |

## Accounts and services (names only; who has access: `Unknown: ask the owner`)
- **GitHub**: repository `Benedict258/OpenCivic` (public); upstream fork source `Rise-Networks-AI-Labs/-AI4Elections-Hackathon`.
- **Render**: free web service, built from `main` with the Dockerfile; environment variables in its dashboard. Deployed by the owner.
- **Cloudflare**: sits in front of Render (platform's; not an account of ours).
- **cron-job.org**: owner-run pinger on `/api/health` every 10 minutes.
- **Google AI Studio / Gemini API**: key `FALLBACK_API_KEY`; free tier (content may be read by reviewers; disclosed in `docs/PRIVACY.md`).
- **OpenRouter**: key `OPENROUTER_API_KEY`; free Gemma 4 31B.
- **OpenAtlas / N-ATLaS gateway**: owner-run temporary gateway; the runbook mentions starting it on Kaggle (notebook name "TO BE CONFIRMED" in `docs/DEPLOY_RENDER.md`).
- **Firecrawl**: planned for `sources:fetch`; no key yet.
- **Fly.io**: old app (`fly.toml`); machine stopped; leave untouched.

## Where secrets must never go
Chat, commit messages, logs, evaluation reports, docs, `.env.example`, the Dockerfile, test fixtures. Mask hosts when quoting errors. The live service address and the N-ATLaS gateway address are treated as private and stay out of the repository.
