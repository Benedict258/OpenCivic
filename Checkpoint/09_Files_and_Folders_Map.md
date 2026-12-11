# 09 Files and folders map

Generated or heavy folders that exist but are skipped below: `node_modules/`, `.git/`, and `sources/staging/` (git-ignored fetch staging). Tracked but generated or bulky, so not listed in detail: `dist/` (built web app), `var/` (evaluation reports, text extractions, synthetic test audio; its runtime state files `feedback.jsonl` and `cap.json` are deliberately untracked), `sources/raw/` (downloaded public PDFs) and `docs/evaluation/raw/` (raw run outputs and session scripts).

```
OpenCivic/
├─ README.md                 Public overview, run/test commands, limits (feeds /api/about)
├─ Development.md            Change log: every change and why (newest at the bottom)
├─ PRD.md, ARCHITECTURE.md, DEVELOPMENT_PLAN.md   Product, architecture, plan documents
├─ PRD OpenAtlas Civic (working title).md          Older PRD, superseded
├─ AI_Starter.md, Build-Context-Memory.json        First-session instructions and session log (old; do not edit)
├─ LICENSE                   Three parts: code MIT, authored docs CC BY 4.0, sources/template not relicensed
├─ package.json, package-lock.json, tsconfig.json, vite.config.ts
├─ Dockerfile, .dockerignore, fly.toml             Image (Render builds it); Fly config kept, app stopped
├─ .env.example              Public settings template (no values). .env is local, ignored
├─ requirements.txt          Python deps for the organisers' notebooks only
├─ src/
│  ├─ config.ts              All settings (zod)
│  ├─ core/                  Pipeline and checks: pipeline, guard, compose, claims, figures, answer-checks, contested,
│  │                         glossary, retrieval, embeddings, semantic, embedding-setup, messages, pii, text, translate,
│  │                         prompt-safety, types
│  ├─ models/                Providers and router: openatlas, gemini, openai-compatible, mock, router, factory, types
│  ├─ server/                Fastify app and index, access-gate, capguard, feedback, session, review-cli,
│  │                         counters, faq-cli, lite, status
│  ├─ agent/                 Orchestrator, typed tools, election calendar (off by default)
│  ├─ sources/               Firecrawl staging, freshness, CLI (off by default)
│  ├─ ingest/                Build the library (cli, build, split, pdf), check sources, embed
│  ├─ eval/                  cli, redteam, routing, run, store, summary, replays, retrieval/semantic experiments, instrument
│  └─ ai4elections/          Organisers' template code, unchanged
├─ tests/                    25 Vitest files (fakes only) and fixtures
├─ web/                      Preact web app (index.html, src/app.tsx, api.ts, i18n.ts, recorder.ts, styles). Owner's side: do not edit
├─ data/                     glossary, contested topics, topic examples, review-status, source allowlist, last-eval,
│                            synthetic/ (organisers' starter data)
├─ eval/                     cases, expected (gold set), redteam, routing sets
├─ sources/                  manifest.json, index/ (library.json, embeddings.json), text/, README.md (retrieval log, hashes)
├─ scripts/                  review-checklist.mjs, ocr-pdf-windows.ps1
├─ tools/, notebooks/        Organisers' data generator and track notebooks, unchanged
├─ docs/
│  ├─ API.md                 HTTP contract and version table (1.3.1)
│  ├─ DECISIONS.md           D-001 to D-058 with reasons and evidence
│  ├─ DEPLOY_RENDER.md       Live hosting runbook; DEPLOYMENT.md, DEPLOY_FLY.md (kept for the record)
│  ├─ PRIVACY.md, HUMAN_OVERSIGHT.md, phase1-report.md
│  ├─ prompts/PROMPTS.md     Every prompt and fixed text (generated)
│  ├─ evaluation/            Earlier reports; runs/ holds numbers-only stage summaries
│  ├─ proposals/, reviews/, testing/, design/   Proposals, review templates and checklists, test plans
│  ├─ submission/            Model card, safety note, data sheet, methodology, problem statement, gap table (committed 2026-12-09)
│  └─ 01_technical_briefs … 05_templates        Organisers' material, unchanged
└─ Checkpoint/               This handover folder
```
