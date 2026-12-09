# 05 · API summary for designers

A plain-language summary of `05b_API.md` (API contract, version 1.1). Field names are exact. Real responses for every state are in `03_REAL_EXAMPLES.json`.

## Basics
- **Same server.** The app and the API share one server, under `/api/...`. The UI must be served by the same server: there are no cross-origin headers, and the security policy blocks external scripts, styles and fonts.
- **No logins.** The browser makes one random ID, keeps it, and sends it as the `X-OC-Session` header when asking, speaking or transcribing.
- **Languages:** `en`, `ha`, `yo`, `ig`.

## What each screen receives

**On app start: `GET /api/health`.** Decides what to show.

| Field | Use in the design |
|---|---|
| `speech.input` | Show voice input (Speak) only if `true` |
| `speech.output` | Show Listen only if `true` |
| `library.documents` | If 0, nothing can be answered: show a notice |
| `translationsReviewed[lang].interface` (also `.messages`, `.glossary`, `.answers`) | `false` means show a "draft translation" label (all non-English are `false` today) |
| `mode` | If `"mock"`: test mode only, never in the product |
| `cap.band` | `normal` / `soft` / `full`: N-ATLaS capacity (informational) |

**Ask: `POST /api/ask`** with `{ question, language, detail: "simple" | "detailed" }` returns an answer object (HTTP 200 for every outcome):

| Field | What it is |
|---|---|
| `status` | `answered`, `not_confirmed`, `refused`, `retrieval_only` (passages only) |
| `reason` | Why: `partisan`, `legal_advice`, `personal_data`, `results_validity`, `no_passage`, `model_declined`, `grounding_failed`, `not_relevant`, `contested`, `conflicting_sources` |
| `text` | The answer (with markers like `[1]`), or a fixed message. Contested texts contain line breaks and bullets: render them as written. |
| `citations[]` | Sources: `documentTitle`, `section` (e.g. "Section 13 (Transfer of registered voters)" or "Page 11"), `page`, `publisher`, `publishedOn`, `url`, `text` (the passage, can be long), `ocr` (true: show the "read by OCR, check the original" note) |
| `provenance` | Who wrote it: `provider` (`openatlas`, `fallback`, `none`), `model`, `host`, `attribution`, `natlas` |
| `notices[]` | Labels to show: `limited_testing`, `fallback_model`, `capacity`, `contested`, `related_passages`, `relevance_unavailable` (ignore unknown ones) |
| `libraryVersion` | Library version (a short hash) |
| `answerId` | Needed for "report a problem" |
| `relevanceCheckedBy`, `diagnostics` | Internal; don't show |

**Label rules.**
- `provenance.natlas === true`: show "N-ATLaS · Powered by Awarri".
- `provider === "fallback"`: show `model` and `host`, never N-ATLaS.
- `provider === "none"`: no model label.

**Voice in: `POST /api/transcribe`** with `{ audio (base64, at most about 30 s), language }` returns `{ transcript, provenance }`. Show the transcript in an editable box before asking.

**Voice out: `POST /api/speak`** with `{ text (at most 1,000 characters), language }` returns WAV audio. The headers `X-OC-Speech-Model` and `X-OC-Speech-Attribution` name the speech engine: show them with the player. Load audio only on tap.

**Report a problem: `POST /api/feedback`** with the answer's ids, a `problem` (`wrong`, `unclear`, `translation`, `audio`, `other`), an optional `note`, and `consent`. Question and answer text are saved only if `consent` is true. Returns `{ id, retentionDays }`; show the id. `DELETE /api/feedback/{id}` removes it.

**Documents page: `GET /api/sources`** returns `documents[]` with `title`, `publisher`, `publishedOn`, `url`, `retrieval.retrievedAt`, plus the `libraryVersion`.

**Election words: `GET /api/glossary`** returns `terms[]` with `en` (term), `explain_en` (explanation) and `local.ha / .yo / .ig` (lists of draft terms).

## Errors and limits

| Situation | HTTP | Body |
|---|---|---|
| Missing browser ID | 400 | `{ "error": "missing_session" }` |
| Bad input (e.g. a 1-character question) | 400 | `{ "error": "invalid_request" }` |
| Unknown API path | 404 | `{ "error": "not_found" }` |
| Voice not available | 503 | `{ "error": "speech_unavailable" }` |
| Too many requests | 429 | `{ "statusCode": 429, "error": "Too Many Requests", "message": "Rate limit exceeded, retry in 1 minute" }`, with headers `retry-after`, `x-ratelimit-*` |
| Server error | 500 | Fastify default error body |

- **Model outages are not errors:** the answer arrives with `status: "retrieval_only"`.
- **Per-minute limits:** 20 asks, 10 voice uploads, 20 audio requests, 10 reports, 60 overall.
