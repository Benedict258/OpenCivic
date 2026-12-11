# 03 Setup, run and deploy

`verified` = run or seen working in the last sessions. `unverified` = from docs or config, not run for this checkpoint.

## Requirements
Node.js 22.18 or newer (Node 24 used), npm, Git. For the deployment image: Docker (not installed on the development machine, so no local image build has ever been done). On Windows use Git Bash or PowerShell; some shell snippets halve double backslashes in heredocs, so write scripts with regexes to files.

## Install and configure
```bash
npm ci                      # verified (clean copy of the committed files)
cp .env.example .env        # unverified here; then edit .env. NEVER commit it
```
Settings are listed in `07_Environment_Secrets_and_Accounts.md`. With no `.env` the server still starts, retrieval-only.

## Build
```bash
npm run build               # verified. Builds the web app to dist/web (Vite)
npm run ingest              # unverified. Rebuilds sources/index/library.json from sources/manifest.json
npm run embed               # unverified this session (ran earlier). Rebuilds embeddings; needs FALLBACK_API_KEY; sends only public source text to Google
```

## Run locally
```bash
npm start                   # verified (same command as the container). http://127.0.0.1:8787
npm run dev                 # unverified. API with restart on change
npm run dev:web             # unverified. Web app with hot reload, proxies /api
```
Check: `curl http://127.0.0.1:8787/api/health` returns `"ok":true`, library `4d5ab7b01f17`, 458 passages (verified).

## Test
```bash
npm test                    # verified 2026-12-11: 26 files, 345 tests pass. The "start-up" test spawns the server and can time out when the CPU is busy; it passes alone
npm run typecheck           # verified (tsc --noEmit)
```
**Model-free rule for tests:** tests use fakes; none call a live model.

## Evaluate (these call live models and use free-tier quotas)
```bash
EVAL_RUN=<name> EVAL_DELAY_MS=8000 node --max-old-space-size=512 --env-file=.env src/eval/cli.ts     # verified. Starter questions + safety cases (98), resumable
EVAL_RUN=<name> EVAL_DELAY_MS=20000 node --max-old-space-size=512 --env-file=.env src/eval/redteam.ts # verified. 68 red-team cases, resumable
node src/eval/summary.ts eval|redteam "<title>" docs/evaluation/runs/<file>.md <results...>          # verified. Numbers-only summaries
node src/eval/routing.ts                                                                                # verified. Fixed-topic routing sets
node src/eval/replay-answer-checks.ts [--extra] [--new <files...>] [--full]                             # verified. Offline replay of answer-side checks
npm run docs:prompts        # verified. Regenerates docs/prompts/PROMPTS.md from the code
```
Results go to `var/eval/runs/<name>.jsonl`; a stopped run resumes with the same `EVAL_RUN` name. Inconclusive (no model could answer) is never a pass. Run **one evaluation at a time** and keep other heavy programs closed (a low-memory stop happened once). A sample driver script is not kept in the repo.

## Deploy
- **Live host: Render free web service**, Language Docker, branch `main`, Dockerfile `./Dockerfile`, health check `/api/health`, free instance (512 MB, 0.1 CPU, spins down after 15 minutes idle, ephemeral disk, no shell). Full runbook: `docs/DEPLOY_RENDER.md`.
- **A push to `main` redeploys.** Add `[skip render]` to a commit message to avoid that for documentation-only commits. On 2026-12-11 the live service was still running commit `6d5df42` (8 December): every later commit carried `[skip render]`. One deploy of the latest `main` is to be triggered by the owner or the lead agent; no new environment variable is required for it (all settings added since 8 December have defaults; `COMPRESSION` defaults to on).
- Environment variables are set in the Render dashboard ("Save and deploy" is needed after changes). The N-ATLaS base URL changes with every new gateway tunnel and must be updated there.
- A pinger (cron-job.org, owner-run) hits `/api/health` every 10 minutes to limit spin-downs.
- Fly.io: `fly.toml` and `docs/DEPLOY_FLY.md` are kept for the record; leave the Fly app untouched with its machine stopped. Azure is not part of the plan.
- Image contents: see `Dockerfile` (copies `src`, selected `data/`, `README.md`, `sources/manifest.json`, `sources/index/*.json`, the built web app). A real `docker build` of `main` succeeded on 2026-12-11 (Docker on the agent's box); the container passed the health check and the end-to-end API (44/44) and browser (54/54) checks with Render-like settings (`PORT=10000`, no model).

## Check a deployment
1. `/api/health`: `"ok":true`, library `4d5ab7b01f17`, 458 passages, `translationsReviewed` ha/yo/ig false. `/api/about` and `/api/status` must return 404 (`STATUS_API` off; see D-050 for what they show when on).
2. Fixed topic (no model): `POST /api/ask` with header `x-oc-session: <16 to 64 characters, A-Z a-z 0-9 ->` (a UUID works; shorter gets HTTP 400 `missing_session`) and body `{"question":"What time does voting start?","language":"en"}` returns reason `contested`, topic `voting-hours`.
3. Rate limit: 25 quick requests give about 20 `200` then `429`. (Render sits behind Cloudflare; `cf-connecting-ip` is the key.)

## Common problems
- **Startup test times out** when the machine is busy: rerun alone.
- **N-ATLaS unreachable:** log shows "N-ATLaS chat unavailable ... connection failed"; the chain falls back. Update `OPENATLAS_BASE_URL` (dashboard and `.env`) when a new gateway address exists.
- **Free-tier fallbacks fail** with HTTP 503 or 429; answers become passages-only. This makes evaluation cases inconclusive.
- **`.env` changes on Render need "Save and deploy".**
- **Stale git worktrees** under a temp folder can remain after a session; `git worktree prune`.
