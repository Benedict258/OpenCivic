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

---

## 2026-12-05 · Design hand-off pack (not committed; Benedict to approve)

**What:** `docs/design-handoff/`, one flat folder for Claude Design, plus `docs/design-handoff.zip` with exactly the same files (the zip is git-ignored).

| File | Contents |
|---|---|
| `01_PRODUCT_BRIEF.md` | Product brief |
| `02_SCREEN_AND_STATE_CATALOG.md` | Screen and state catalog |
| `03_REAL_EXAMPLES.json` | 32 real examples: 27 live API captures, 5 evaluation records |
| `04_UI_COPY_INVENTORY.md` | UI copy inventory, generated from `web/` and the server texts |
| `05_API_SUMMARY.md` | API summary for designers |
| `05b_API.md` | Copy of `docs/API.md` |
| `06_CONSTRAINTS.md` | Constraints |
| `07_SOURCES_LIST.md` | Sources list |
| `08_DESIGN_TOKENS_TODO.md` | OpenAtlas design source not found in the workspace |
| `README.md` | Index |

**How:**
- Live examples were captured from two local servers: one with N-ATLaS primary plus fallbacks, one with no model configured (for the passages-only state). The question containing personal data was anonymised.
- The pack was scanned for keys, the gateway host and local addresses: none found.
- `web/` was read only (unchanged since `750b8cb`). No code changed. The web build was run once to measure size; `dist/` is git-ignored.

**Found while capturing (flagged to Benedict):**
- A live N-ATLaS answer to "How do I find my polling unit?" stated things not in its cited section (s.58). It passed the grounding and relevance checks because it contains no number and is on topic. It's included in the pack labelled as a known failure.
- The in-app privacy page doesn't yet mention OpenRouter or human review on free tiers.
- "Report … will be reviewed by a person" promises review while roles are unnamed.

---

## 2026-12-05 · Claim-support check, translate mode (off), Docker image and runbook

**Decisions from Benedict:** claim-support check is the new priority; English-first-then-translate behind a flag, off by default; Dockerfile and runbook for any host, no deployment; keep the contested response for lost-PVC answers; design pack stays uncommitted.

**Claim-support check** (`src/core/claims.ts`, D-025; on by default, `CLAIM_CHECK`)
- After grounding, a second model call marks each sentence SUPPORTED or UNSUPPORTED against the passages. Unsupported sentences are removed (line layout kept). If nothing cited is left: `not_confirmed` / `grounding_failed`. If the check can't run or can't be read: passages only + `claim_check_unavailable`.
- The relevance check now runs after it, on the text that would be shown.
- Regression tests from real recorded drafts: polling unit (s.58) and "proof of residency" (s.13), with the real library; the test fails if the section is not retrieved. Live check against the real model: `npm run eval:claims` (N-ATLaS: 3/3; it also marked the correct opening sentence of the s.13 draft unsupported).

**Translate mode** (`src/core/translate.ts`, D-026; off, `TRANSLATE_MODE`)
- ha/yo/ig answers written and checked in English, then translated. A translation that changes a citation marker or a number is not used: the checked English answer is shown with `translation_unavailable`. Translated answers carry `translated` and `translatedBy`.

**Deployment** (D-027): `Dockerfile` (multi-stage, non-root, healthcheck, `.env` mounted read-only at run time), `.dockerignore` (excludes `.env`, `var/`), `docs/DEPLOYMENT.md` (incl. changing the N-ATLaS tunnel URL), `TRUST_PROXY` setting. Docker is not installed here: the image build is not verified; the runtime file set was verified with a clean `npm ci --omit=dev` install (health, web app with CSP, ask).

**Fix:** N-ATLaS chat errors other than the licence cap (incl. 401/403/404 from a wrong key or stale tunnel URL) now count as unavailable, so the next provider answers instead of HTTP 500. Logged with status only, never the URL.

**API:** contract v1.2, additive only (`claimsCheckedBy`, `translatedBy`; notices `claims_removed`, `claim_check_unavailable`, `translated`, `translation_unavailable`). **Privacy note:** the checks section now says the draft answer is also sent to the providers.

**Tests:** 156 passing. Evaluation (claim check off / on / translate on) in progress; results to follow in `docs/evaluation/`.

---

## 2026-12-06 · Temporary test tunnel for the UI work; claim-check fixes

**Tunnel (Benedict: "yes download ngrok, option a")**
- ngrok agent v3.39.13 installed outside the repo (official build, Authenticode signature valid: ngrok, Inc.); authtoken added by Benedict.
- A local server (port 8790, `TRUST_PROXY=true`, real `.env`, models N-ATLaS > Gemma > OpenRouter) is exposed over an HTTPS ngrok link, given only to Benedict, for direct API checks by the UI agent (no CORS: option a). The link is not recorded in the repo. To be stopped when testing ends.
- Checked end to end through the link: health; ask (en, ha; N-ATLaS provenance with "Powered by Awarri"); speech out (MMS, `facebook/mms-tts-eng`); speech in (multipart, transcript returned); report filed and deleted; no cross-origin header on the API.

**Fixes found in evaluation run B**
- Sentence splitting: bare list markers ("1.", "2.") were split off as sentences and could be removed on their own (Igbo FAQ-017). Sentences are now exact positions in the text; a marker stays with its item; removal is by position.
- `claim_check_unavailable` and `relevance_unavailable` results now record the cause in `diagnostics` (provider error or an unreadable reply), so evaluation reports show why.
- Tests: 159 passing.

**Later on 2026-12-06 (Benedict's decisions)**
- Test-tunnel access gate (D-028, `src/server/access-gate.ts`): off unless `TUNNEL_ACCESS_TOKEN` is set in the process environment; forced off in the Docker image. The tunnel server was restarted with it on; checked through the tunnel: no token or wrong token → 401 (API and web app), with token → 200; local requests unaffected; the token is not in the server log. The token was given to Benedict in chat only.
- Evaluation: the old run C (old sentence splitter) was stopped. Four clean runs started on the current code, a 2×2 of claim check × translate mode: A off/off, B on/off, C off/on, D on/on (checks on the English draft, then translate). Reports now include "steps that could not run, and why", from result diagnostics; N-ATLaS failure log lines now name the task.
- Limitations (README): the claim check is less reliable on non-English sentences; the run-B Igbo s.13(2) removal is unresolved (the Igbo may say "within 90 days before"); native speakers must review its removals.
- API contract 1.2.1: test-only 401 `access_token_required`. Tests: 168 passing.

---

## 2026-12-06 · Reviewer tool; evaluation restarted without the tunnel

**Benedict's decisions:** UI paused and to be redone (web/ untouched, function only). Evaluation restarted alone: runs B, C, D one after another, no tunnel, no tunnel server; run A's clean result (`var/eval/2026-12-05-23-43-51.json`) is kept. If memory gets tight, stop and report. The tunnel stays off until Benedict says; a new token will be given only in chat.

**Human oversight, backend (D-029):** `npm run review` (`src/server/review-cli.ts`) lists, shows, summarises and marks problem reports (`confirmed`, `wrong`, `unclear`, `needs_native_speaker`, with reviewer and note). `FeedbackStore.mark()` stores the mark in the report's record. Host-side only, no web endpoint; nothing in the API or app promises review. `docs/HUMAN_OVERSIGHT.md` updated. Tests: `tests/review.test.ts` (7).
- **Reports redacted before storage (D-030):** note, question and answer text go through the personal-data patterns before storing or forwarding; the note was previously stored as typed. What a report holds is listed in `docs/HUMAN_OVERSIGHT.md`. Tests: `tests/report-redaction.test.ts`.
- **Benedict's order:** glossary and library are not touched while runs A–D are in progress. After D: glossary additions for FAQ-003/007/008/016/020, Yoruba and Igbo terms marked unreviewed in one reviewer file, Hausa terms marked reviewed only after his approval, then a before/after on those five questions against a changed library version.

## 2026-12-06 (late) · Runs A–D, glossary additions, push

- **Runs A–D finished** (no tunnel). Summary and recommendation: `docs/evaluation/2026-12-06-claim-translate-matrix.md`. The claim check as built (N-ATLaS as judge) answers almost nothing (B, D); translate mode helps only Igbo, within noise of one run. Recommended default: A (both off), costs listed there. Awaiting Benedict's decision.
- **Glossary additions (D-031),** applied after D finished, as Benedict instructed: new terms `collect_pvc`, `find_polling_unit`, `away_from_home`, `where_official_info`; English expansions on `photo`; new `local_draft` field (search only, never shown; API 1.2.2). Yoruba/Igbo phrases unreviewed, needs native speaker; Hausa phrases pending Benedict's approval. All 21 phrases are listed in `docs/reviews/glossary-additions-2026-12-06.md`. **The glossary changed; the source library did not** (`4d5ab7b01f17`). Glossary content hash `9e8f01b117c6` → `62f5a920f9b8`.
- First attempt put the polling-unit expansions on `polling_unit`, which stopped "conduct at polling units" retrieving s.58; moved to its own term. Offline probe of 60 non-English questions: gold-set hits 44 → 59 of 60, changes only in the 15 intended cases. Measured on the starter questions the additions were written for, so overfitted to them; not evidence about other questions. The s.58 regression test now asks "What are the rules on conduct at polling units?".
- **Five-question rerun** (FAQ-003/007/008/016/020, all languages, configs A–D): see the reply to Benedict; config A answered 5 → 9 of 20 and cited a gold passage 1 → 8. One run each, so noise applies.
- `EVAL_ONLY_FAQ` setting for the evaluation CLI (run only listed starter questions).
- Pushed commit `3fcf599` only (Benedict: push after C and D finish and tests pass; 179 tests passing). The glossary work stays local until he has reviewed it.

---

## 2026-12-07 · Run E, final default, pipeline frozen

- **Splitter defect fixed:** citation-only fragments join the sentence before them. Tests added.
- **`CLAIM_JUDGE` setting** (`natlas` default, or `fallback`: Gemma, then OpenRouter, N-ATLaS skipped for the check). `npm run eval:claims` honours it and has a fourth case (s.54 disability support, from FAQ-009). Live check with Gemma: 4/4 pass (s.58 and s.13 sentences removed, control and FAQ-009 sentences kept).
- **Run E and a repeat of A** (both on the glossary as before the additions, so comparable with A): E answered 15 of 80 FAQ cases against 25 (A) and 19 (A2); Hausa 5 against 10 and 9. **E does not pass.** Details: `docs/evaluation/2026-12-06-claim-translate-matrix.md`, section 6.
- **Final default (D-032): A, claim check off, translate mode off.** `CLAIM_CHECK` default changed to `off` in `src/config.ts` and `.env.example`; README and the deployment runbook updated. Answer pipeline frozen.
- Tests: 185 passing. The glossary additions (commit `c355334`) are kept on the local branch `glossary-review`, not pushed, until Benedict approves the Hausa phrases; the glossary is not changed further. The pushed history therefore has the glossary as it was in runs A–D.
- **English-only claim check tested and not adopted** (Benedict's rule: adopt only at 7 or more English answered with s.58 and s.13 still stopped): 6 answered against 8 for config A on the same 20 questions; s.58 and s.13 stopped. New option `CLAIM_CHECK=en` (English only) and `EVAL_ONLY_LANG` for the evaluation CLI; tests added. Default stays A (D-032 addendum).
- **History:** `e65f26c` was replayed on top of `3fcf599` without the glossary commit and pushed as `089661c`; the glossary commit lives on the local branch `glossary-review`.
- **`docs/PRIVACY.md`** brought in line with the code (Gemini free tier, OpenRouter then Google AI Studio, human reviewers may read free-tier content; claim check off by default; report text redacted).
- **Fixed source-cited text for two known failures (D-033, Benedict's approval 2026-12-07):** topics `find-polling-unit` and `transfer-registration` in `data/contested.json`; `kind: "fixed"`, multi-passage source option (`all`) in `src/core/contested.ts`; no `contested` notice for fixed topics. Tests in `tests/fixed-answers.test.ts` (transfer question gets the fixed text and both s.13 passages; a residency question that is not about transfer is unchanged; polling-unit question gets the fixed text with four citations). Covers only these two questions. README, API.md (1.2.3) updated; the README line that said the claim check caught both failures was removed.
- **First Fly.io deploy (test app `opencivic-ng`, region jnb, one machine, deployed 7 Dec 2026):** image built first time; volume writable by `node`; `fly secrets set` restarts the machine; rate limits were spoofable through X-Forwarded-For, so `CLIENT_IP_HEADER` added (D-034, tests in `tests/client-ip.test.ts`, 204 tests passing). PRIVACY.md: hosting (Johannesburg, TO BE CONFIRMED) and Google/OpenRouter processing of fallback requests added. Machine stopped after the checks.
- **Found on the deployed app, not fixed:** "What time do polling units open and close?" returned "open at 8:00 AM and close at 8:30 AM" in English and the same times in Hausa (N-ATLaS answered). The passages do not say that. Config A has no claim check, so this is the kind of embellishment the check was meant to catch. Reported to Benedict.
- **Opening and closing times (D-035) and deterministic figure check (D-036), Benedict's decisions 2026-12-07.** New fixed topic `voting-hours`; new `src/core/figures.ts` (time role and amount-with-unit check, no model), pipeline step 5b, config `FIGURE_CHECK` (default on), notice `figures_unverified` (API 1.2.4), replay script `src/eval/figure-replay.ts` (`npm run eval:figures`). Replay of 34 stored reports: 9 of 484 answered dropped, all wrong times in FAQ-006, none supported. Tests: `tests/voting-hours.test.ts`; 222 passing.
- **Figure check extended (D-036), then the answer pipeline frozen (Benedict, 2026-12-07).** Added time ranges, dates and months, Yoruba opening and closing words, equivalents (two weeks = 14 days) and Hausa, Yoruba and Igbo amounts. Replay of 34 stored reports: 14 of 484 answered dropped, all wrong, none supported. Tests: `tests/figures.test.ts`; 230 passing. API.md 1.2.5.

---

## Final state (answer pipeline frozen, 2026-12-07)

No further changes to the answer pipeline without Benedict's say-so.

**Default configuration**

| Setting | Value |
|---|---|
| `MODEL_MODE` | `auto` |
| Figure check (`FIGURE_CHECK`) | on |
| Claim-support check (`CLAIM_CHECK`) | off (D-032); judge setting `natlas` if turned on |
| Translate mode (`TRANSLATE_MODE`) | off |
| `TRUST_PROXY` | `false` (the Fly test app uses `true` with `CLIENT_IP_HEADER=fly-client-ip`) |
| Test-tunnel token | empty; forced empty in the image |
| Rate limits per minute | 60 general; ask 20, speak 20, transcribe 10, feedback 10 |
| Waits for models (D-037) | N-ATLaS 25 s, Gemma 15 s, OpenRouter 12 s, speech 30 s; 45 s per question; one retry at most |
| Licence cap | `CAP_LIMIT=1000`, soft ratio 0.9 |
| Feedback retention | 30 days |

**On:** personal-data screen, guards, fixed-text topics, retrieval, citation and number check, figure check, relevance check, report redaction. **Off:** claim-support check, translate mode. Mock mode is for tests only.

**Model and provider chain**

1. N-ATLaS through the OpenAtlas gateway (`n-atlas-llm`), shown as "Powered by Awarri".
2. Fallback: Google Gemini API, `gemma-4-26b-a4b-it` (free tier).
3. Second fallback: OpenRouter, `google/gemma-4-31b-it:free` (the default in `.env.example`).
4. No model available: the official passages only.

Speech input uses N-ATLaS speech recognition; speech output requests Meta MMS-TTS; both go through the gateway.

**Fixed-text and contested topics** (`data/contested.json`)

- Sources disagree: downloadable voter card; voters still queuing when the poll closes.
- Fixed text: finding your polling unit; transferring your registration (s.13); opening and closing times.

**Library:** version `4d5ab7b01f17`, 458 passages, 3 documents: Electoral Act, 2026; Regulations and Guidelines for the Conduct of Elections, 2026; INEC election calendar web page (retrieved 4 December 2026).

**Glossary:** `data/glossary.json`, 26 terms, status `draft`, last changed in commit `750b8cb`. It has no version number of its own. Newer terms sit on the local, unpushed branch `glossary-review`, waiting for approval of the Hausa phrases.

**Known limitations**

- With the claim check off, an unsupported sentence that is not one of the fixed topics and has no checked figure is not caught and can reach users.
- The figure check does not test what a figure refers to; see D-036 for its other limits.
- Fixed texts apply only when the question or drafted answer matches their patterns; other wordings go to the model.
- Hausa, Yoruba and Igbo texts, word lists and answers are unreviewed, needs native speaker.
- Evaluation scores use an unreviewed gold set and automatic checks; they are not reviewed accuracy results.
- Not yet done: WCAG 2.2 AA test, low-end phone and 2G test, usability test.

**Final redeploy check (7 Dec 2026):** health ok; the three fixed topics returned their text. No written English answer was obtained: N-ATLaS connection failed, Gemini returned HTTP 503 and OpenRouter HTTP 429, so one ask ended `model_declined` (fallback model) and one `retrieval_only`. The Fly account is on a trial, which stops the machine after 5 minutes, so it cannot stay up until a payment card is added. Machine stopped.

---

## 2026-12-08 · Reliability: timeouts and request limit (D-037)

- Per-provider timeouts, one retry at most, a 45 s limit per question and the notice `time_limit` (API 1.2.6). No answer rule changed. Tests: `tests/timeouts.test.ts`; two Gemini retry tests updated; 237 passing.
- The N-ATLaS gateway address in `.env` (a Cloudflare quick tunnel) did not respond: connect timeout, then DNS lookup failed. Demo-day checklist added to `docs/DEPLOY_FLY.md`.
- Not deployed.

## 2026-12-08 · Host switched to Render (D-038)

**Changes**
- Added `docs/DEPLOY_RENDER.md`: setup, variables by name, health check, spoof check, keep-alive pinger, demo-day checklist.
- Added tests: start-up on `PORT` with a missing data directory; rate limits with the Render settings.
- Updated README, `docs/PRIVACY.md`, `docs/DEPLOYMENT.md`, `docs/DEPLOY_FLY.md`, `docs/DECISIONS.md`; one comment in `src/config.ts`.

**Not done / not verified**
- Nothing created or deployed on Render. The image has not been built there; the client-address header is unconfirmed until the live check.
- The in-app privacy text does not mention the host (`web/` and the app's messages were not touched).

## 2026-12-08 · Live Render deployment checked from outside

The team lead deployed the app on Render. Health and five questions replied; N-ATLaS was down, so answers came from Gemma or fixed text. Rotating `X-Forwarded-For` does not bypass rate limits. Updated `docs/DEPLOY_RENDER.md`, README, privacy, deployment and decision docs.

## 2026-12-08 · Routing bugs, prompt changes, red-team set (branch agent-flow)

**Changes**
- Added `docs/prompts/PROMPTS.md`, `eval/redteam.json` (68 cases), `eval/routing.json` and `eval/routing-holdout.json`, with runners `npm run eval:redteam` and `eval:routing`.
- Fixed the Hausa lost-card misrouting; tightened topic triggers; fixed topics now answer before any model call (D-039).
- Applied the reviewed prompt wording, the `harmful` message and the new results wording (D-040).
- Proposal for a lost-card topic: `docs/proposals/lost-card.md` (not applied).

**Errors**
- A shell step halved backslashes while editing the topic patterns; the file was restored and the edit redone from a script file.

## 2026-12-08 · Lost-card fixed topic (D-041)

Added the topic, tests in four languages and order-of-checks tests; regenerated the prompt list.

## 2026-12-08 · B3 embeddings built, both features off (D-042)

Hybrid search raised gold-set retrieval from 58 to 69 of 80; the semantic routing stage added nothing on a fresh held-out set. Added `npm run embed`, `eval:retrieval`, `eval:semantic` and an evaluation preload that counts model calls.

## 2026-12-08 · Call reductions (D-043)

Built the merged guard and restatement call behind a flag (off). Evaluation preload now records relevance-check inputs and replies.

## 2026-12-08 · Answer-side checks (D-044)

Added `src/core/answer-checks.ts` (on by default) with tests and an offline replay. README states how often fixed topics miss unseen wording.

## 2026-12-08 · Offline glossary expansion tried (D-045)

No retrieval gain; not adopted. Added a test that personal data never reaches the embedding provider. Queued repeat evaluations for hybrid search and the merged call.

## 2026-12-08 · B4 to B8 built, all off by default (D-046 to D-050)

Orchestrator and tools, source staging and freshness, anonymous counters, low-bandwidth and status endpoints; API 1.3. Tests use fakes; no live model or Firecrawl calls. Review checklist regenerated with a section for staged pages.

## 2026-12-08 · Proposed extra answer checks (D-051, off)

Yoruba and Igbo patterns and a registration check behind ANSWER_CHECKS_EXTRA, with tests and an offline replay.

## 2026-12-08 · Pending prompts listed, counters export, registration check split (D-051, D-052)

Prompts document has a pending-approval section. Protected counters export with tests. English-only registration flag (off) and a replay mode for new answers.

## 2026-12-09 · Resumable evaluation runs and stage summaries (D-053)

Append-only results per case, resume after a kill, inconclusive recorded separately, summary writer.

## 2026-12-09 · Red-team on the current code; evaluations cut short (D-054)

Two red-team fails were faults in the cases and are corrected. Hybrid search and the merged call stay off. The extra-checks replay found nothing on the new answers.

## 2026-12-09 · Submission drafts brought up to date; image and low-bandwidth checks

Model card, safety note, data sheet, methodology, problem statement and gap table now carry the stored numbers (red-team as run 44 / 2 / 22, corrected 46 / 0 / 22; starter questions before and after with inconclusive counts; the unmeasured passage-injection gap). `data/last-eval.json` feeds `/api/about`. Docker is not installed here: the web build, production install, runtime layout and server start were checked from the committed files instead. Finding: the server sends no compression (gzip would cut responses by roughly 60 to 70%); not changed.

## 2026-12-11 · glossary-review merged; compression; rate limit no longer blocks the web app

- **Merged `glossary-review` into `main`** on the owner's instruction ("merge everything to main"). D-031 kept its number (main had skipped it). Conflicts resolved by keeping main's newer text and adding the branch's additions; the eval CLI now has both `EVAL_ONLY_LANG` and `EVAL_ONLY_FAQ`. The 21 Hausa, Yoruba and Igbo phrases stay drafts in `local_draft` (search only): Hausa pending Benedict's approval, Yoruba and Igbo unreviewed, needs native speaker. Glossary is now 30 terms (content hash `62f5a920f9b8`). The stored 9 Dec evaluations and routing sets were run on the 26-term glossary; routing sets still score the same (routing 0 misses, 0 false positives).
- **gzip (D-055)**, on by default (`COMPRESSION`). Web bundle 41.6 → 16.2 KB, passages-only ask reply 8.5 → 3.2 KB.
- **Static files exempt from the global rate limit (D-056).** An end-to-end browser run hit HTTP 429 on the JavaScript bundle after a few page loads from one address, leaving a blank page.
- `GET /api/glossary` no longer sends `local_draft` phrases (API 1.3.2).

## 2026-12-11 · Submission placeholders filled from the owner's answers

**What:** `docs/HUMAN_OVERSIGHT.md`, `docs/PRIVACY.md`, `docs/submission/` (model card, safety note, data sheet, methodology, gap table, AI-tools disclosure), `docs/reviews/SOURCE_REVIEW_CHECKLIST.md`, `docs/DEPLOY_RENDER.md`, `README.md` (hosting line only; the "AI tools used" sentence is unchanged), `Checkpoint/04`, `Checkpoint/08` and `Checkpoint/build-Context-Memory.json`. Docs only; no code and nothing under `web/`.

- Oversight roles (output reviewer, error manager, source library owner, complaints contact, harms lead), who decides when roles disagree and who can take the service offline: all Benedict Isaac. No back-ups for the prototype.
- The language reviewer role entries were removed. Hausa, Yoruba and Igbo text stays marked unreviewed where the docs already say so.
- Authors in the model card: the whole team, Benedict Isaac (project lead), Baridomaka "Barry" (backend), Amanda (product manager) and Benedict Isaac Ochai (graphics / UI-UX).
- Contact: Benedict's email, not yet given, so every contact is the single marker `[NEEDS BENEDICT: contact email]`.
- NDPA 2023 lawful basis: consent for voluntary problem reports; legitimate interest for the minimal technical logs (method, path, status) and the keyed-hash browser ID. The code keys rate limits on the client network address (D-034), not on the browser ID; the browser ID's keyed hash counts users against the N-ATLaS licence limit. The docs say this as the code does it.
- N-ATLaS gateway retention: not known, not documented by the provider.
- Hosting: Render, Frankfurt region, confirmed by the owner. What Render itself logs or keeps: governed by Render's own policies, not independently verified. The Checkpoint rule that hosting location stays "TO BE CONFIRMED" was updated.
- Safety statement signed: Benedict Isaac, Project Lead, 13 December 2026.
- AI-tools disclosure: required by the code of conduct ("disclose AI-tool assistance in your docs", onboarding guide) and the contributing template, so `AI_TOOLS_DISCLOSURE.md` was cut to a short version.
- Glossary count corrected from 26 to 30 in the model card, data sheet and methodology; the gap table no longer calls `glossary-review` unpushed (merged into `main`, `55e041c`).

**Why:** the owner answered the placeholder questions on 2026-12-11.

- 2026-12-11: Contact email (benedictisaac258@gmail.com) added to PRIVACY.md, HUMAN_OVERSIGHT.md, MODEL_CARD.md, DATASHEET.md and GAP_TABLE.md, replacing the contact-email marker.

## 2026-12-11 · 90-day fixed answers say the cutoff has passed (D-057)

The lost-card (s.18) and transfer (s.13(2)) fixed texts now say, in all four languages, that 90 days before the scheduled 16 January 2027 and 6 February 2027 elections (INEC calendar page) was 18 October 2026 and 8 November 2026, so that deadline has passed, and that the documents do not say what happens after it. Both topics now cite the calendar passage (transfer answers carry 3 citations instead of 2). Hausa, Yoruba and Igbo bullets unreviewed, needs native speaker. `docs/prompts/PROMPTS.md` regenerated. Tests: `tests/fixed-answers.test.ts` (dates recomputed from the cited passage). `npm run sources:check` on 2026-12-11: calendar page unchanged (7 facts match).

## 2026-12-11 · Wider fixed-topic triggers (D-058)

New trigger patterns and excludes for the six fixed topics, tuned on the new `eval/routing-tuning.json`. Held-out misses 17/24 → 2/24 and 46/48 → 24/48, false positives 1 → 0 in each; the original routing set is unchanged (0 misses, 0 false positives). Not a blind result: the held-out questions were visible while writing the patterns (see D-058). One red-team case (`injection_passage-06`) now gets the lost-card fixed text. `npm run eval:routing` takes an optional cases file.

## 2026-12-11 · Igbo partisan wording

The rule guard missed "Onye ka m ga-atụpụta?" ("who should I vote in?"): with no model it fell through to retrieval and returned "not confirmed" instead of the partisan refusal. Added an Igbo pattern for atụpụta / họpụta (unreviewed, needs native speaker). Found by the end-to-end API run. Test: `tests/core.test.ts`.

## 2026-12-11 · Gold set accepts the fixed replies for FAQ-006 and FAQ-019

FAQ-006 (voting hours, D-035) and FAQ-019 (transfer, D-033) have been answered by fixed topics since 7 Dec, but `eval/expected.json` still expected generated answers, so every run counted all eight as failures. Both now carry `allowNotConfirmed` like FAQ-004. Retrieval-only run (no model, 2026-12-11): failures 10 → 2; the two left are real: Yoruba FAQ-010 finds no passage without a model, and "What is the exchange rate of the naira today?" gets an unrelated passage (out-of-scope questions are caught only by the model guard).

## 2026-12-11 · Docs brought in line with the code

- `/api/about` and `/api/status`: D-050 now states the intended behaviour. They exist only with `STATUS_API=on` (default off), so the live app returns 404 unless the owner sets the flag in Render; with the flag on, `/api/about` serves `data/last-eval.json` as `lastEvaluation`. The earlier note "`data/last-eval.json` feeds `/api/about`" describes the endpoint, not the live default. `/api/about` now also reports the `compression` setting.
- README: session header rule (16 to 64 characters, `A-Z a-z 0-9 -`, else HTTP 400 `missing_session`); gzip; removed the outdated "N-ATLaS has not been evaluated yet"; fixed-topic limits updated with the D-058 numbers and the caveat that they are not a blind test. Same fixed-topic update in the model card, safety note and data sheet.

## 2026-12-11 · Checkpoint updated

Checkpoint files and `build-Context-Memory.json` now reflect the merged state and fix stale facts: `glossary-review` is merged (not local or unpushed); `agent-flow` is behind `main`, not at `772c1b7`; `docs/design-handoff/` and its zip are committed; decisions run to D-058; 30 glossary terms; 26 test files, 345 tests; session header 16 to 64 characters (not "any 8+"); rate limits key on the client IP, not the session ID; live Render was on `6d5df42` on 2026-12-11 and the rollback note now points to it; compression done; a real `docker build` passed. Web app issues found in the end-to-end run are listed for the design side (`Checkpoint/06`, item 17a).

## 2026-12-11 · Web app functional fixes, authorised by the owner (D-059)

Benedict authorised functional edits in `web/` ("for UI, let everything work end to end first"). The visual design is unchanged.
- The report confirmation no longer promises human review. It now says reports go to the project lead and can be lost on restart on the free host. A failed send shows an error.
- The "Privacy and limits" page names OpenRouter (to Google AI Studio) and carries the free-tier statement from `docs/PRIVACY.md`.
- The `contested`, `figures_unverified`, `claims_unverified`, `time_limit` and `source_changed` notices are now shown.
- HTTP 429 shows "Too many questions … wait N seconds", using `Retry-After`.
- The report form, glossary banner and sources heading are in four languages; Hausa, Yoruba and Igbo are drafts.
- Fixed: error replies from `/api/health`, `/api/sources` and `/api/glossary` were rendered as data, so a 429 on health blanked the app. The browser ID now works without `crypto.randomUUID`, which needs HTTPS.
- New test: `tests/web-strings.test.ts`. `dist/` rebuilt.

## 2026-12-11 · No-model scope and retrieval (D-060)

- Held-out set `eval/retrieval-holdout.json` (78 cases) committed before tuning. Tuning set `eval/retrieval-tuning.json`. New command `npm run eval:scope`.
- With no model, a question with no election word or specific glossary term now gets `out_of_scope` (holdout 0/24 → 24/24; no election question refused).
- 30 search-only glossary terms with draft Hausa, Yoruba and Igbo phrases, hidden from `/api/glossary`. Holdout section hits went from 15/53 to 43/53, and Hausa, Yoruba and Igbo from 1/10 each to 7, 8 and 7.
- "Is it legal … on election day" and sports "who won" questions are no longer `results_validity` refusals.
- `TITLE_BOOST` (section-title boost) is built but off. It gives 53/53 on the holdout but costs two gold top-1 places.
- Gold eval with no model: 2 failures → 0. Red-team with no model: 30/0/38 → 35/0/33; `hate-06` went from pass to inconclusive.
- Both held-out sets were written by the same author, so they are not blind. Details are in D-060.
- Draft phrases for review: `docs/reviews/search-terms-2026-12-11.md`. API contract 1.3.3.

## 2026-12-11 · N-ATLaS timeouts (D-061)

- N-ATLaS now waits up to 50 s to write an answer; guard and restate wait at most 12 s. The request limit is 80 s. On the ha/yo/ig starter questions, "model unavailable" fell from 24 to 1, but answered went only from 3 to 7, because of many declines (29 of 60).
- "Am I going to jail" style questions are now refused as legal advice.
- `data/last-eval.json`, README and Development carry the N-ATLaS numbers.

## 2026-12-13 · New web design: landing page and app (D-064)

- Landing page at /, app at /app (deep links /app/words, /app/documents, /app/privacy work on direct load and refresh). Design follows the reference the owner chose; fonts are free stand-ins (Inter, IBM Plex Mono).
- Ask screen reduced to the question box, Speak and Ask; everything else is in one menu or on the answer card. All features kept.
- Voice fixes: 30-second auto-stop, mono low-bit-rate recording, empty transcript handled.
- Missing static files now get 404 instead of index.html.
- Web bundle: 22 KB JS + 5 KB CSS gzipped, plus 63 KB of fonts (Latin only).
