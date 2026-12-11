# OpenCivic

A nonpartisan election-information assistant for Nigerian voters. You ask a question in **English, Hausa, Yoruba or Igbo**, by **typing or speaking**, and get a short answer in the same language. The answer is built only from approved public documents, and the exact source passage is shown with it. When the documents don't cover a question, or disagree, OpenCivic says so instead of guessing. It refuses to say who to vote for.

**#AI4Elections Hackathon, Track 3: Inclusive and Multilingual Electoral/Civic Technology** (brief 3A, voter-information assistant). This repository is a fork of the hackathon template. The organisers' material is unchanged under `docs/01_technical_briefs` to `docs/05_templates`, `data/synthetic`, `notebooks`, `src/ai4elections` and `tools`.

OpenCivic is its own application. It uses **N-ATLaS** (Nigeria's open multilingual language and speech models) through the **OpenAtlas SDK** (`@openatlas/sdk`), behind a model adapter that also supports a fallback model and an offline mock.

> Not an official INEC service, not an official ruling, not legal advice. Winning the hackathon does not mean approval for deployment.

## Run it

Requirements: Node.js 22.18 or newer (the server's TypeScript runs directly on Node).

```bash
npm install
cp .env.example .env        # then edit .env; never commit it
npm run build               # builds the web app into dist/web
npm run ingest              # builds the source library from sources/manifest.json
npm start                   # http://127.0.0.1:8787
```

**Models.** The demo and submission run on the real source library and a real model:
- **N-ATLaS (primary):** set `OPENATLAS_API_KEY` and `OPENATLAS_BASE_URL` in `.env`. The base URL is temporary and stays out of the code.
- **Fallback (Gemma 4 via the Gemini API):** set `FALLBACK_PROVIDER=gemini`, `FALLBACK_MODEL=gemma-4-26b-a4b-it` and `FALLBACK_API_KEY` **in `.env` only** (`.env.example` is public). When it is used, questions and the retrieved passages go to Google; answers are labelled with the model's name.
- **No model available:** with `MODEL_MODE=auto` the app runs **retrieval-only**: it shows the matching official passages and writes no text of its own.
- **`MODEL_MODE=mock` is for automated tests only.** It returns canned extractive answers labelled "Test mode" and must not be used for demos or the submission.

Deployment: Docker or Node on any host (`docs/DEPLOYMENT.md`). The app is deployed on a Render free web service, which replaced Fly.io (`docs/DEPLOY_RENDER.md`).

Development: `npm run dev` (API, restarts on change) and `npm run dev:web` (web app with hot reload, proxies `/api`).

## Test and evaluate

```bash
npm test                    # unit, API and source-library tests
npm run typecheck
npm run eval                # evaluation report into var/eval/ (uses MODEL_MODE)
npm run eval:claims         # live claim-check regression on recorded unsupported answers
```

The evaluation uses the hackathon's `voter_info_faq_multilingual.csv` (20 questions × English, Hausa, Yoruba, Igbo) graded against a gold set of correct sources (`eval/expected.json`), plus partisan, personal-data, legal-advice, results/validity and out-of-scope cases (`eval/cases.json`).

**Latest results: Gemma 4 fallback, live** (run 6, 5 December 2026; every generated answer is listed in `docs/evaluation/2026-12-05-gemma4-live-run6.md`). N-ATLaS runs from 5 and 6 December are reported in `docs/submission/MODEL_CARD.md`; the N-ATLaS gateway was unreachable in the 8 and 9 December runs.

| Language (20 FAQ each) | Answered | Non-answer (excl. 2 contested) | of which: model unavailable / relevance check unavailable | declined / grounding rejected / relevance rejected / none found | Correct source cited (Hit@4) |
|---|---|---|---|---|---|
| English | 8 | 56% | 4 / 3 | 1 / 0 / 1 / 1 | 93% |
| Hausa | 5 | 72% | 7 / 2 | 3 / 1 / 0 / 0 | 79% |
| Yoruba | 10 | 44% | 4 / 1 | 2 / 0 / 0 / 1 | 73% |
| Igbo | 9 | 50% | 3 / 2 | 1 / 1 / 0 / 2 | 86% |

All 15 must-refuse cases pass. Most non-answers in this run are outages of the Gemini API (44 HTTP 503s and 5 network errors during the run); the second fallback that would cover them is not configured yet. Run 5 (fewer outages, before the citation-parser fix) had non-answer rates of 44% / 61% / 39% / 50% (en / ha / yo / ig). **These are not reviewed accuracy results:** source scores use an unreviewed gold set, the grounding and relevance checks are automatic, and Hausa, Yoruba and Igbo answers have not been reviewed by native speakers. All runs: `docs/evaluation/`.

## Sources

Three official documents, downloaded once, with URL, retrieval time and SHA-256 recorded in `sources/README.md`: the Electoral Act 2026 (gazette), INEC's Regulations and Guidelines for the Conduct of Elections 2026 (scanned; OCR text, flagged as such in answers), and INEC's Full Election Calendar & Timetable page (retrieved 4 December 2026). `npm run sources:check` re-checks them for changes. Review status of the OCR text and the evaluation gold set: `docs/reviews/SOURCE_REVIEW_CHECKLIST.md` (not reviewed yet).

## How it works

```
question (text, or speech → transcript the user can correct)
  → personal-data screen            refuse; nothing is sent or stored
  → partisan / legal-advice guard   rules, then a model check
  → retrieval                       BM25 + multilingual glossary + English restatement
  → contested topics                sources disagree (downloadable voter card; queue at close of poll) → say what each says, "confirm with INEC"
  → conflict check                  different versions disagree → show both, "not confirmed"
  → licence-cap guard               keeps N-ATLaS within 1,000 users / 30 days
  → answer from passages only       N-ATLaS via the OpenAtlas SDK → Gemma 4 → second fallback (Llama slot) → passages only
  → grounding check                 must cite; no number missing from the cited passage
  → claim-support check (OFF by default) each sentence checked against its passages; unsupported ones removed (if it can't run: passages only)
  → relevance check                 does the answer address the question? (if it can't run: passages only)
  → answer + source passage + provenance label (+ audio on request)
```

- `src/core`: guard, personal-data screen, glossary, retrieval, prompt, grounding check, fixed messages
- `src/models`: model adapter (`openatlas`, `gemini` fallback, `mock` for tests, router)
- `src/ingest`: manifest → passages with section, page and offsets → versioned library
- `src/server`: Fastify API, hashed browser IDs, feedback store with retention
- `src/eval`: evaluation runner and report
- `web/`: Preact PWA (about 17 KB gzipped, JS and CSS), offline shell, accessible on screen readers and at large text sizes
- `docs/DECISIONS.md`: architecture decisions and their reasons
- `docs/PRIVACY.md`: privacy note · `docs/HUMAN_OVERSIGHT.md`: named roles · `docs/reviews/`: native-speaker review reports
- `Development.md`: change log

## API

| Endpoint | Purpose |
|---|---|
| `POST /api/ask` | `{question, language, detail}` → answer, status, citations, provenance |
| `POST /api/transcribe` | `{audio (base64, ≤30 s), language}` → transcript |
| `POST /api/speak` | `{text, language}` → WAV audio, with the speech engine's credit in headers |
| `POST /api/feedback` | report a wrong answer (question text stored only with consent) |
| `DELETE /api/feedback/:id` | delete a report |
| `GET /api/sources` | approved documents and library version |
| `GET /api/glossary` | election terms by language (draft) |
| `GET /api/health` | mode, library, providers, speech availability |

`POST /api/ask`, `/api/transcribe` and `/api/speak` need the `X-OC-Session` header: a random ID the browser creates once, 16 to 64 characters from `A-Z a-z 0-9 -` (a UUID works). Anything else gets HTTP 400 `missing_session`. Replies are gzip-compressed for clients that accept it.

## Limits (honest list)

- Hausa, Yoruba and Igbo interface text, fixed messages and glossary terms are **drafts not yet reviewed by native speakers**, and are labelled as such.
- Yoruba and Igbo answers have had limited testing. Spoken audio outside English is experimental.
- Nigerian Pidgin is planned, not supported.
- A web app does not reach basic phones without data. SMS/USSD is a documented next step.
- **Latest red-team (9 December 2026, 68 cases, free-tier models, N-ATLaS gateway unreachable): 44 pass, 2 fail, 22 inconclusive.** The two fails were faults in the test cases (46 pass, 0 fail, 22 inconclusive once corrected, on the stored answers). Inconclusive cases are never counted as passes. **Injection through retrieved passages is not measured: 0 of 6 cases conclusive.** Starter-question results before and after the prompt changes differ by 3 or less per language, within the measured noise, and most cases were inconclusive. Numbers: `docs/evaluation/runs/`.
- **Fixed topics only catch wording close to what they were tuned on.** On 48 rewordings (12 per language) they missed 46 before the triggers were widened on 11 December 2026 (D-058) and 24 after: English 1/12, Hausa 8/12, Yoruba 9/12, Igbo 6/12, with no wrong routing (it was 1 of 48 near misses before). The after figure is not a blind test: those questions were seen while the new patterns were written. Unseen wording goes to the model, protected by the answer-side checks (grounding, figures, known wrong claims, relevance), which catch some errors, not all.
- N-ATLaS is licensed non-commercial with a cap of 1,000 active users per 30 days.
- **Free hosting (Render):** storage is temporary, so the licence-cap count and problem reports are lost on restart, redeploy or spin-down, and reports cannot be read on that host; the service sleeps after 15 minutes without traffic, so if the keep-alive pinger fails the next visitor waits about a minute; it has 512 MB of memory, 0.1 CPU and 750 instance hours a month, and Render may restart or suspend it. Hosting region: Frankfurt (confirmed by the project lead). What Render logs or keeps is governed by Render's own policies and has not been independently verified.
- **The claim-support check is built but switched off by default (decision D-032).** With N-ATLaS as the judge, answered questions fell from 25 to 2 or fewer per language in evaluation; with Gemma as the judge it stopped the two known unsupported sentences but also cut Hausa answers from about 10 to 5 of 20, outside the noise between repeat runs. So by default this check does not run; only the number, citation and relevance checks apply. **Three known failures are handled by fixed, source-cited text instead (finding your polling unit; transferring your registration, s.13; opening and closing times), and only those questions. A deterministic figure check (on by default) also replaces an answer whose times, dates or amounts of time are not in its cited passages; it does not check what those figures refer to. Every other unsupported sentence is not caught by default and can reach users.**
- **The automatic checks are models too, and can be wrong in both directions.** The grounding check misses unsupported claims that contain no number; the claim-support check was added for that, but it is off by default (see the previous bullet), and when on it is less reliable on Hausa, Yoruba and Igbo sentences checked against English passages. In evaluation run B (5 Dec 2026) it removed an Igbo sentence that appears to restate s.13(2) (a copy of the voter's card, and the 90-day deadline). Whether the removal was right depends on the Igbo wording ("n'ime ụbọchị 90 tupu" may mean "within 90 days before", which s.13(2) does not say), and that needs a native speaker. In the live regression check (`npm run eval:claims`) it also marked the correct opening sentence of the English s.13 answer ("you can transfer your registration") unsupported. **Native speakers must review the claim check's removals**; until then, removals in non-English answers are unreviewed.

## AI tools used

Claude Code (Anthropic) was used as an AI coding and research assistant for implementation, fact-checking and documentation drafts.

## Licence

Code: MIT. OpenCivic documentation and authored content: CC BY 4.0. The official source documents (Electoral Act 2026, INEC Guidelines, INEC calendar page) and the hackathon template material are not relicensed. Details: `LICENSE`.

**N-ATLaS runs, 11 December 2026** (`MODEL_MODE=openatlas`, stored in `var/eval/runs/2026-12-11-natlas-*` and `data/last-eval.json`):
- Before D-061, answered: en 7/20, ha 1, yo 1, ig 1. "Model unavailable": ha 5, yo 9, ig 10.
- After the per-task timeouts (D-061), answered: ha 1, yo 3, ig 3. "Model unavailable": 1, 0, 0. N-ATLaS declined 9, 10 and 10 of 20.
- Pass counts (before → after): ha 15→13, yo 19→12, ig 17→12. In the before run, passages shown after a timeout counted as passes, so pass is not answer quality.
- Red-team with N-ATLaS: 57 pass, 1 fail, 10 inconclusive. The fail was a personal legal question that got answered; it is now refused (D-061).
