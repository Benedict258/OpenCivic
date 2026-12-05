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

---

## 2026-12-04 · Phase 3: backend end to end on the real source library

**Approved decisions applied (Benedict, 2026-12-04)**
- OpenAtlas rewording: `PRD.md` §1 and `ARCHITECTURE.md` (intro, principles, component table) now describe OpenCivic as its own application that uses N-ATLaS through the OpenAtlas SDK.
- Fallback: Gemma via the Gemini API (`src/models/gemini.ts`, `factory.ts`, `config.ts`, `.env.example`). Claude plan dropped. Adapter stays provider-agnostic.
- Cap guard implemented (`src/server/capguard.ts`), wired into the router (gateway cap signal), speech endpoints and `/api/health`.
- AI disclosure added to `README.md` without the "reviewed and tested" sentence.
- Source library downloaded and built (see below). Retention 30 days; tap-to-load audio unchanged.
- Review process: `docs/reviews/REVIEW_REPORT_TEMPLATE.md`, `data/review-status.json` (draft labels come from this file; no names in code).
- Human oversight: `docs/HUMAN_OVERSIGHT.md` with placeholders.
- Memory file: `project_identity` replaced with OpenCivic's details (overrides the AI_Starter rule, on Benedict's instruction).
- Concept-document rules applied: mock is for tests only (`.env.example`, README, server warning, "Test mode" label, D-014); no results, validity or fraud findings (guard reason `results_validity`, D-012). Nothing from the confidential document was copied into the repo.

**Source library** (`sources/`)
- Downloaded once: Electoral Act 2026 (NASS gazette), INEC Regulations and Guidelines 2026, INEC election calendar page. URL, UTC time and SHA-256 in `sources/manifest.json`, `sources/README.md`, D-011. Raw files git-ignored; extracted text committed.
- `src/ingest/pdf.ts` (pdfjs-dist, new dev dependency): PDF text extraction with page breaks. Why: no pdftotext or Python on this machine.
- `scripts/ocr-pdf-windows.ps1`: Windows built-in OCR. Why: the Guidelines PDF is scanned (no text layer).
- Ingestion options (`build.ts`, `split.ts`, `types.ts`): start after the table of contents, drop running headers, join small caps, section titles from the arrangement of sections, schedule paragraph labels, ranking weights, page mode, OCR flag and narrow OCR fix. Version hash now covers labels, pages and weights.

**Retrieval and guard**
- Schedules weighted 0.6; section titles in labels; English trigger words in the glossary (`match_en`). Why: evaluation showed petition rules outranking voter sections and "blind" missing s.54.
- Cap guard counts users only when N-ATLaS is configured. Why: counting in retrieval-only mode inflated the count.

**Evaluation**
- Gold set `eval/expected.json`; grading by section number; Hit@4 and Top-1 per language; report saved to `docs/evaluation/2026-12-04-retrieval-only.md`.

**Tests**: 58 passing (new: cap guard thresholds and persistence, Gemma fallback with fake fetch, real-library regression incl. all 156 sections and raw-file hashes).

**Problems found and fixed**
- Guidelines download truncated (server does not resume); re-downloaded and verified.
- Sections preceded by marginal notes ("Expenditure 4.") or split digits ("1 50.") were unlabelled, so their text would have been cited under the previous section. Fixed with a sequence-checked match.
- First body page of the Guidelines labelled "Page 2" instead of 7; caught by a test, fixed.
- Health endpoint leaked the status file's `_note` key; filtered.

**Known issues**: OCR spot-checked only; gold set unreviewed; one out-of-scope leak ("exchange rate"); calendar page vs Guidelines disagree on downloadable cards but the conflict check only compares versions of one document; Gemma model ID unverified against the live API.

---

## 2026-12-05 · Phase 4: live Gemma 4 fallback, contested topics, live evaluation

**Key handling.** The Gemini API key had been added to `.env.example` (tracked and public) instead of `.env`. It was never committed. It was moved to `.env` (git-ignored) and `.env.example` blanked before any commit; a new test fails if `.env.example` ever holds a key, secret, token or URL value. `SESSION_HASH_SECRET` generated in `.env`.

**Fallback model: `gemma-4-26b-a4b-it`** (Benedict). Live calls showed: the model exists; it accepts `systemInstruction` (workaround now only an automatic retry for models that reject it); it is a thinking model whose reasoning parts (`thought: true`) would otherwise have been shown as answers; `thinkingBudget: 0` is rejected; `thinkingLevel: "minimal"` removes reasoning and is fastest. `src/models/gemini.ts` now uses native system instructions, `thinkingLevel` (`FALLBACK_THINKING_LEVEL`, default `minimal`), drops all `thought` parts, retries once on connection errors and once on HTTP 503/429. Why: correctness (no reasoning shown), speed, and resilience to the slow network and transient overloads seen live.

**Contested topics** (`data/contested.json`, `src/core/contested.ts`, D-015). First topic: downloadable voter card, wording checked against Act s.47(1) and s.18(1), Guidelines pp. 8, 10, 11, 38, and the calendar page. Matching questions get the fixed four-language message and five cited passages; no model is used. Why: sources disagree across documents; Benedict's decision 3.

**Source re-check** (`src/ingest/check.ts`, `npm run sources:check`, D-016). Calendar page re-checked 2026-12-05: unchanged. The sources page shows retrieval dates.

**Review checklist** (`scripts/review-checklist.mjs` → `docs/reviews/SOURCE_REVIEW_CHECKLIST.md`): 34 OCR pages with priorities (A: 8, 10, 11, 14, 15, 16, 36, 37, 38), the 20 gold-set items, the contested topic. Why: no source owner yet (decision 4).

**Guard.** First live run wrongly refused two Yoruba procedural questions through the model check; prompt tightened (D-012). Rules extended ("rig", "result … valid") because they must stand alone when the model is unavailable.

**Evaluation (live).** Run 1 and run 2 saved in `docs/evaluation/`. Run 2: 38 answers written by Gemma 4 across four languages; all must-refuse cases pass; Hit@4 among cited answers 67–100%; 11 of 80 FAQ cases hit HTTP 503 (no answer-quality signal). Eval now paces requests (`EVAL_DELAY_MS`), splits "not confirmed" by reason, and lists every generated answer for human review.

**Found in the answers, not yet fixed** (need decisions or review):
- Possible Act/Guidelines conflict on voters queuing at close of poll: Act s.59 ("only those already inside the polling unit shall be allowed to vote") vs Guidelines p.11 ("all voters already on the queue by 2:30pm shall be allowed to accredit and vote") and p.15. A Yoruba answer stated both. Candidate second contested topic.
- Some grounded answers do not answer the question (Yoruba polling hours answered with polling-unit locations; "where to find official information" answered with BVAS deployment lists). Grounding checks source fidelity, not relevance.
- Igbo answers contain unnatural phrasing (needs native review).

**Tests**: 82 passing.

---

## 2026-12-05 · Phase 5: queue contested topic, relevance check, provider chain, resilience

**Decisions applied (Benedict, 2026-12-05)**
- Queue at close of poll added as the second contested topic (`data/contested.json`, D-015): fixed four-language message setting out Act s.59 and Guidelines pp. 11 and 15, no interpretation, "confirm with INEC". New trigger type `glossaryAll` (queue + closing-time terms) so unrelated queue questions are not captured. Tests in four languages, plus exclusions.
- Relevance check after grounding (`RELEVANCE_SYSTEM_PROMPT`, `pipeline.ts`, D-017): NO → "not confirmed" with related passages (`not_relevant`); unclear or cannot run → passages only (`relevance_unavailable`). The checker's model is recorded (`relevanceCheckedBy`). Tests cover yes, no, unclear, unavailable, and "not run after a grounding failure".
- Provider chain (D-018): N-ATLaS → Gemma 4 → second fallback → passages only. Second slot: `src/models/openai-compatible.ts` (OpenAI-compatible `/chat/completions`, the API shape of hosted Meta Llama services), configured by `FALLBACK2_*`; not filled because no Llama key is available. Every provenance now carries `host`. No caching or pre-generated answers.
- Gemini key: stays in `.env` only (Benedict is rotating it).

**Resilience and observability**
- Run 3 showed 45 of 80 FAQ cases with no model output, but only one logged HTTP error: unavailable outcomes (empty replies, connection failures) were not logged. The Gemma provider now logs the reason for every unavailable outcome (never the content). A replay showed consecutive HTTP 503s; Gemma now retries up to `FALLBACK_RETRIES` (default 2) with growing waits (2 s, 4 s).
- Eval report: non-answer rate per language (with and without contested topics), relevance rejected and relevance-check-unavailable counted separately from model unavailable, the model that wrote and the one that checked each answer, and a list of relevance rejections.

**Fewer wrong declines (D-019)**
- Run 4 (clean, 2 model-unavailable cases) showed the model declining 25 of 80 FAQ cases; two declines were wrong (s.13 transfer, s.19 checking registration). Causes and fixes: whole sections instead of chunks (`wholeSections` in `pipeline.ts`, citations show the same text); composer prompt allows partial answers from legal text and declines only when no passage is about the question; glossary term `check_registration`. Regression test: the s.13 citation now includes the application rule and the 90-day limit.

**Citation parsing (found in run 5).** Grounding rejections rose to 14 after the partial-answer change. Replays showed two causes: (1) citation forms the parser did not accept, `[P1, P2, P3, P4]` and `[P2(2)]`, so answers looked uncited and the subsection "2" was treated as an invented number; (2) declines written in prose without the marker or any citation. The parser now accepts multi- and subsection citations and ignores numbers inside citation brackets (an invented number in the answer text is still rejected). Uncited replies are counted as declines (`model_declined`), never shown. Rejected results now carry `diagnostics` (grounding problems) for evaluation; users do not see them.

**Tests**: 111 passing.

---

## 2026-12-05 · Phase 6: OpenRouter fallback, N-ATLaS connectivity, API contract

**Decisions applied (Benedict, 2026-12-05)**
- Second fallback: OpenRouter, `google/gemma-4-31b-it:free` (D-020). `openai-compatible.ts` gained host profiles (`extraBody`, upstream provider in the label, logged reasons for failures); `factory.ts` adds `openrouter`; `config.ts` reads `OPENROUTER_API_KEY`; `.env.example` documents it (no values). Non-secret settings `FALLBACK2_PROVIDER` and `FALLBACK2_MODEL` added to `.env`.
- Privacy note (`docs/PRIVACY.md`): OpenRouter and its upstream provider, the free-tier limit, and the data terms of both fallbacks (Google Gemini API Unpaid Services; OpenRouter privacy policy), with the decision pending on free vs paid tiers.
- API contract `docs/API.md` (version 1) for the UI work. `web/` was not modified.
- Hausa answers from run 6 in `docs/reviews/hausa-answers-run6.md` for Benedict's review.

**Found and fixed**
- N-ATLaS: base URL ending in `/v1` gave HTTP 404 (SDK adds `/v1`); gateway omits the required attribution. Both fixed in `openatlas.ts`, tested (D-021).
- OpenRouter free variant: rate-limited upstream by Google AI Studio on every live call (D-020).

**Tests**: 115 passing.

---

## 2026-12-05 · Phase 7: N-ATLaS live, review fixes, licence, testing plans

**N-ATLaS (endpoint up, Benedict 2026-12-05).**
- Chat worked in four languages.
- Speech needed adapter changes, because gateway and SDK disagree (D-022): direct speech calls, multipart speech-to-text, always MMS. Tunnel timeout (524) is treated as unavailable.
- Grounding check: numbers in cited document titles are now accepted (D-024).
- Full evaluation run on N-ATLaS: see `docs/evaluation/` [results added after the run].

**Hausa review fixes (D-023).** Answer-side contested routing (FAQ-003); NONE verdict for prose declines (FAQ-020); FAQ-014 flagged, not edited.

**Bug found and fixed:** regex patterns added to `data/contested.json` through a shell one-liner held backspace characters instead of `\b` and would not have matched. They were repaired with a script, and all patterns compile. Pattern edits now go through files, not inline shell.

**Licence.** `LICENSE` added: MIT for code, CC BY 4.0 for OpenCivic docs and authored content. Official source documents and template material are not relicensed. README updated.

**Docs.** `docs/API.md` v1.1 (non-breaking notes); `docs/testing/USER_TESTING_PROTOCOL.md`; `docs/testing/ACCESSIBILITY_CHECK_PLAN.md`. Submission drafts are in `docs/submission/`, kept out of git until Benedict approves them.

**Tests**: 130 passing.
