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

**No model endpoint?** Set `MODEL_MODE=mock` in `.env` for a fully offline demo (answers quote the source directly and are labelled "Demo mode"). With `MODEL_MODE=auto` and no keys, the app runs **retrieval-only** and shows the matching official passages.

**With N-ATLaS:** set `OPENATLAS_API_KEY` and `OPENATLAS_BASE_URL` in `.env`. The base URL is temporary and stays out of the code.

Development: `npm run dev` (API, restarts on change) and `npm run dev:web` (web app with hot reload, proxies `/api`).

## Test and evaluate

```bash
npm test                    # unit and API tests (offline, fictional fixture library)
npm run typecheck
npm run eval                # evaluation report into var/eval/ (uses MODEL_MODE)
```

The evaluation uses the hackathon's `voter_info_faq_multilingual.csv` (20 questions × 4 languages) plus partisan, personal-data, legal-advice and out-of-scope cases in `eval/cases.json`.

## How it works

```
question (text, or speech → transcript the user can correct)
  → personal-data screen            refuse; nothing is sent or stored
  → partisan / legal-advice guard   rules, then a model check
  → retrieval                       BM25 + multilingual glossary + English restatement
  → conflict check                  different versions disagree → show both, "not confirmed"
  → answer from passages only       N-ATLaS via the OpenAtlas SDK, or fallback, or retrieval-only
  → grounding check                 must cite; no number missing from the cited passage
  → answer + source passage + provenance label (+ audio on request)
```

- `src/core`: guard, personal-data screen, glossary, retrieval, prompt, grounding check, fixed messages
- `src/models`: model adapter (`openatlas`, `mock`, router; fallback pending)
- `src/ingest`: manifest → passages with section, page and offsets → versioned library
- `src/server`: Fastify API, hashed browser IDs, feedback store with retention
- `src/eval`: evaluation runner and report
- `web/`: Preact PWA (about 17 KB gzipped, JS and CSS), offline shell, accessible on screen readers and at large text sizes
- `docs/DECISIONS.md`: architecture decisions and their reasons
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

Every request needs the `X-OC-Session` header: a random ID the browser creates once.

## Limits (honest list)

- Hausa, Yoruba and Igbo interface text, fixed messages and glossary terms are **drafts not yet reviewed by native speakers**, and are labelled as such.
- Yoruba and Igbo answers have had limited testing. Spoken audio outside English is experimental.
- Nigerian Pidgin is planned, not supported.
- A web app does not reach basic phones without data. SMS/USSD is a documented next step.
- N-ATLaS is licensed non-commercial with a cap of 1,000 active users per 30 days.

## Licence

Code: MIT. Documentation: CC BY 4.0 (as in the hackathon template, unless stated otherwise).
