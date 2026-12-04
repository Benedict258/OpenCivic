# Development Log: OpenCivic

Every change to this repository, and why. Newest entries at the bottom. Architecture decisions are recorded in the "Decisions" section of each entry.

---

## 2026-12-03 · Phase 1: read-in, research and fact-check

**Changes**
- Created `Development.md` (this file). Why: Benedict asked for a running log of every change and its reason.
- Created `docs/phase1-report.md`. Why: the research findings, fact-check, proposed architecture and open questions for Benedict's approval before building.
- Appended `session_002` to `Build-Context-Memory.json`. Why: required by `AI_Starter.md` after every meaningful change.

**Not changed (pending approval)**
- `PRD.md`, `ARCHITECTURE.md`, `DEVELOPMENT_PLAN.md`: the rewording (OpenAtlas as a dependency, not a native layer), the removal of per-person assignments, and the fact corrections are drafted in `docs/phase1-report.md` and not applied yet.

**Inputs read**
- Project docs: `AI_Starter.md`, `Build-Context-Memory.json`, `PRD.md`, `PRD OpenAtlas Civic (working title).md` (treated as superseded), `ARCHITECTURE.md`, `DEVELOPMENT_PLAN.md`.
- Public hackathon repo `Rise-Networks-AI-Labs/-AI4Elections-Hackathon`: README, general challenge rules, Track 3 brief, onboarding guide.
- `@openatlas/sdk@0.1.2` package: README and type definitions.

**Decisions (proposed, awaiting approval)**
- See `docs/phase1-report.md` section 3. No architecture decision is final until Benedict approves it.

**Errors**
- None. The hackathon confirmation document was not found in the workspace; the rules were taken from the public hackathon repo instead.

---

## 2026-12-03/04 · Phase 2: repo, approved doc changes, platform build

**Repository**
- Forked `Rise-Networks-AI-Labs/-AI4Elections-Hackathon` as public `Benedict258/OpenCivic` (rules require a public fork of the template). Initialised git in this folder against the fork; `upstream` points to the template. Why: Benedict's decision 3.
- `.gitignore`: added `node_modules/`, `dist/`, `.env*` (except `.env.example`), `var/`, logs. Why: keys and the temporary endpoint URL must never be committed; `var/` holds runtime data (feedback, eval output).

**Approved document changes (decision 5 and 7)**
- `PRD.md` §2: replaced unsupported claims with sourced ones and added a numbered source list. Removed: "19 million Nigerians with disabilities", "about 55,000 voters with disabilities registered in 2023", "translation of laws is only now being planned". Reworded the mobile-internet figures to GSMA's breakdown. Why: fact-check approved; remove every unsupported claim.
- `PRD.md`, `ARCHITECTURE.md`, `DEVELOPMENT_PLAN.md`: dropped "check what I received"; Pidgin listed as planned, not supported. Why: decision 7.
- `DEVELOPMENT_PLAN.md`, `PRD.md`: removed per-person task and oversight assignments. Why: Benedict builds end to end; roles to be named.
- Not changed: the OpenAtlas "native layer" wording in `PRD.md` and `ARCHITECTURE.md` (approval pending).

**Platform (new)**
- `package.json`, `tsconfig.json`, `vite.config.ts`, `.env.example`: TypeScript on Node 22.18+ (type stripping, no server build step), Fastify, zod, Preact/Vite, Vitest. `@fastify/rate-limit` and `@fastify/static` added as official Fastify plugins.
- `src/core/`: types, fixed four-language messages (non-English drafts flagged), personal-data screen, partisan/legal-advice guard (rules + model check), text cleaning via the SDK's `normalizeText`, glossary expansion, BM25 retrieval, version-conflict check, prompt builder, grounding check, answer pipeline.
- `src/models/`: provider interface, N-ATLaS provider over `@openatlas/sdk`, mock provider, router, factory. Fallback slot left empty pending the model decision.
- `src/ingest/`: manifest validation, section/page/offset-aware splitting, versioned library build, CLI.
- `src/server/`: Fastify app (ask, transcribe, speak, feedback, delete feedback, sources, glossary, health), security headers, rate limits, privacy-preserving logging, HMAC-hashed browser IDs, JSONL feedback store with retention purge.
- `src/eval/`, `eval/cases.json`: evaluation over the starter FAQ (20 × 4 languages) plus refusal, personal-data, legal-advice and out-of-scope cases; Markdown + JSON report.
- `web/`: Preact PWA: language picker, text + voice input with editable transcript, simple/detailed toggle, answer card with source passages, provenance and attribution labels, tap-to-load audio, share, report form with consent, glossary, sources and privacy pages, large-text and high-contrast modes, offline shell (service worker).
- `data/glossary.json`: 25 election terms with draft Hausa/Yoruba/Igbo equivalents and English search expansions.
- `sources/manifest.json` (empty, pending the approved list), `sources/README.md`.
- `tests/`: 39 unit and API tests on a fictional fixture library (`tests/fixtures/sources`, clearly marked as not real law).
- `docs/DECISIONS.md`: decisions D-001 to D-010. `docs/design/cap-guard.md`: cap-guard design for approval.
- `README.md`: replaced the template README with OpenCivic's (the template's material stays under `docs/0*`).

**Problems found in testing and fixed**
- Page numbers were read at the form-feed position, one page early. Fixed by locating the first real character.
- Igbo partisan rule missed "ga-atụ" (hyphen). Fixed.
- Mock answers split sentences on section numbers ("30."). Fixed.
- A weak match in an older document version caused a false "conflicting sources". Conflicts now count only passages close to the top score.
- Every Hausa/Yoruba/Igbo FAQ question was "answered" because the generic word for "vote" matched some passage, and two short Yoruba entries ("ṣí", "tì") matched common function words; "katin zaɓena" was wrongly listed under "ballot". Added a `generic` flag and fixed the entries; non-English questions now need a specific term or a model restatement.
- Node's type stripping rejects constructor parameter properties; rewritten as explicit fields.

**Verified**
- `npm test`: 39 passed. `npm run typecheck`: clean. `npm run build`: web bundle about 17 KB gzipped (JS and CSS).
- Server run in mock mode against the fixture library: health, ask (English and Hausa), refusal (Yoruba), static site, SPA routing and API 404s behave as expected over HTTP.
- Not verified: the UI in a real browser (Chrome extension not connected), N-ATLaS calls (no endpoint yet), voice input/output (needs N-ATLaS).
