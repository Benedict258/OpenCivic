# OpenCivic API contract

**Contract version 1.3.4 · 13 December 2026** (changelog in section 5). This is the stable contract for the frontend. Breaking changes (removing or renaming a field, route, status, reason or notice, or changing a type) are announced to the team lead before they are made. New optional fields and new notice values may be added; clients must ignore fields and notices they do not know.

Source of truth in code: `src/server/app.ts` (routes, validation), `src/core/types.ts` (types), `src/core/messages.ts` (fixed texts), `data/contested.json` (contested-topic texts).

---

## 1. Basics

| Item | Value |
|---|---|
| Base | Same origin as the web app, paths under `/api/` |
| Format | JSON (`Content-Type: application/json`), except `POST /api/speak`, which returns audio |
| Auth | None. No accounts. |
| Session header | `X-OC-Session: <random ID>` on `POST /api/ask`, `/api/transcribe`, `/api/speak` (required) and `/api/feedback` (optional). 16–64 characters, `A–Z a–z 0–9 -`. The browser creates one random UUID and keeps it in `localStorage` (`oc_browser_id`). It must contain no personal data. The server HMAC-hashes it before use. |
| Languages | `"en"` English (Nigerian English for speech), `"ha"` Hausa, `"yo"` Yoruba, `"ig"` Igbo. Pidgin is not supported. |
| Same origin only | Responses carry `Content-Security-Policy: default-src 'self'; media-src 'self' blob:; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'`. There are **no CORS headers**: the frontend must be served by this server (built into `dist/web`). |
| Body limit | 1,600,000 bytes |

### Rate limits (per IP address)

| Route | Limit |
|---|---|
| Default (all routes) | 60 requests / minute |
| `POST /api/ask` | 20 / minute |
| `POST /api/transcribe` | 10 / minute |
| `POST /api/speak` | 20 / minute |
| `POST /api/feedback` | 10 / minute |

Over the limit: HTTP **429** with headers `x-ratelimit-limit`, `x-ratelimit-remaining`, `x-ratelimit-reset`, `retry-after`, and body
`{ "statusCode": 429, "error": "Too Many Requests", "message": "Rate limit exceeded, retry in 1 minute" }` (message from the `@fastify/rate-limit` plugin).

### Error responses (all routes)

| HTTP | Body | When |
|---|---|---|
| 400 | `{ "error": "missing_session" }` | `X-OC-Session` missing or malformed (ask, transcribe, speak) |
| 400 | `{ "error": "invalid_request" }` | Body fails validation |
| 401 | `{ "error": "access_token_required" }` | **Test tunnels only.** The server was started with a test access token and the request came through a tunnel without the matching `X-OC-Access` header. Never on a deployment. |
| 404 | `{ "error": "not_found" }` | Unknown `/api/...` path |
| 429 | see above | Rate limit |
| 503 | `{ "error": "speech_unavailable" }` | Transcribe or speak: no speech provider, provider down, or licence cap reached |
| 500 | Fastify default `{ "statusCode": 500, "error": "Internal Server Error", "message": "..." }` | Unexpected server error |

Model outages on `/api/ask` are **not** errors: the answer comes back with `status: "retrieval_only"` (see §3).

---

## 2. Routes

### `GET /api/health`

Tells the UI what is available. Call it on load.

```json
{
  "ok": true,
  "mode": "auto",
  "library": { "built": true, "version": "4d5ab7b01f17", "documents": 3, "passages": 458 },
  "providers": ["openatlas", "fallback", "fallback"],
  "speech": { "input": true, "output": true },
  "cap": { "active": 12, "limit": 1000, "softLimit": 900, "band": "normal" },
  "translationsReviewed": {
    "en": { "interface": true, "messages": true, "glossary": true, "answers": false, "reports": [] },
    "ha": { "interface": false, "messages": false, "glossary": false, "answers": false, "reports": [] },
    "yo": { "interface": false, "messages": false, "glossary": false, "answers": false, "reports": [] },
    "ig": { "interface": false, "messages": false, "glossary": false, "answers": false, "reports": [] }
  }
}
```

| Field | Meaning for the UI |
|---|---|
| `mode` | `auto`, `openatlas`, `fallback` or `mock`. `mock` is for automated tests only: show a "Test mode" banner. |
| `library.built`, `library.documents` | If `built` is false or `documents` is 0, no question can be answered: show a notice. |
| `providers` | Model providers in the order tried. Empty: passages-only mode. |
| `speech.input` | Show voice input (Speak) only if `true`. |
| `speech.output` | Show "Listen" only if `true`. |
| `cap` | Licence-cap status (counts only). `null` when N-ATLaS is not configured. `band`: `normal`, `soft` (new users get fallback or passages), `full` (nobody gets N-ATLaS). |
| `translationsReviewed[lang].interface / messages / glossary / answers` | `false` means show a "draft translation" label for that kind of text. |

### `GET /api/sources`

```json
{
  "libraryVersion": "4d5ab7b01f17",
  "builtAt": "2026-12-04T09:...Z",
  "documents": [
    {
      "id": "electoral-act-2026",
      "title": "Electoral Act, 2026",
      "publisher": "Federal Republic of Nigeria, Official Gazette No. 40 (National Assembly)",
      "url": "https://nass.gov.ng/documents/download/11248",
      "version": "2026",
      "family": "electoral-act",
      "publishedOn": "2026-03-02",
      "language": "en",
      "retrieval": { "sourceUrl": "https://nass.gov.ng/documents/download/11248", "retrievedAt": "2026-12-04T08:39Z", "sha256": "dee5a37b…", "rawFile": "raw/electoral-act-2026.nass.pdf", "extraction": "pdfjs-dist text layer (src/ingest/pdf.ts)" }
    }
  ]
}
```
Documents may also carry ingestion settings (`ocr`, `sections`, `startAt`, `dropLines`, `fixSmallCaps`, `sectionTitlesFromContents`, `weights`); the UI can ignore them. `ocr: true` means the document's text was read by OCR.

### `GET /api/glossary`

```json
{
  "status": "draft",
  "note": "…",
  "terms": [
    {
      "id": "pvc",
      "en": "Permanent Voter Card (PVC)",
      "explain_en": "The card INEC issues to registered voters.",
      "local": { "ha": ["katin zabe", "katin zaɓe", "katina zaɓe", "pvc"], "yo": ["kaadi idibo", "káàdì ìdìbò", "pvc"], "ig": ["kaadị ndembanye aha", "kaadi vootu", "pvc"] },
      "expand": ["permanent voter card", "voter card", "pvc"]
    }
  ]
}
```
`expand`, `match_en` and `generic` are for search; the UI shows `en`, `explain_en` and `local[lang]`. All local-language terms are unreviewed drafts. Some terms have an empty `local` and a `local_draft` object (same shape as `local`): phrases used for search only, awaiting native-speaker review. Since 1.3.2 `GET /api/glossary` leaves `local_draft` out: those phrases stay on the server and only drive search. Since 1.3.3 terms marked `search_only` (D-060) are left out entirely.

### `POST /api/ask`

Request:
```json
{ "question": "Can I transfer my registration to a new location?", "language": "en", "detail": "simple" }
```
| Field | Rule |
|---|---|
| `question` | String, 2–500 characters after trimming |
| `language` | `en` \| `ha` \| `yo` \| `ig` |
| `detail` | `simple` (default) \| `detailed` |

Response: `AskResult` (§3). HTTP 200 for every outcome, including refusals and outages.

### `POST /api/transcribe` (voice in)

Request:
```json
{ "audio": "data:audio/webm;base64,GkXf…", "language": "ha" }
```
| Field | Rule |
|---|---|
| `audio` | Base64 string, with or without a `data:` URL prefix; 16–1,400,000 characters. Keep recordings to **30 seconds or less** (longer speech loses words). Browser recordings (webm, m4a) work. |
| `language` | The language being spoken (no auto-detection). `en` uses the Nigerian-accented English model. |

Response 200:
```json
{ "transcript": "Ta ya zan duba ko na yi rajistar zaɓe?", "provenance": { "provider": "openatlas", "model": "…", "host": "OpenAtlas gateway", "attribution": "Powered by Awarri", "natlas": true } }
```
Show the transcript in an editable box, then send it to `/api/ask`. Errors: 400, 503 `speech_unavailable`. Audio is held in memory for the request only and never stored.

### `POST /api/speak` (voice out)

Request:
```json
{ "text": "Yes, if you live in a different constituency…", "language": "en" }
```
| Field | Rule |
|---|---|
| `text` | 1–1,000 characters after trimming (send the answer text; longer text returns 400) |
| `language` | `en` \| `ha` \| `yo` \| `ig` |

Response 200: `Content-Type: audio/wav` (16-bit mono PCM) bytes, plus headers:

| Header | Meaning |
|---|---|
| `X-OC-Speech-Model` | Text-to-speech model that rendered the audio (**not** N-ATLaS). OpenCivic always requests Meta MMS-TTS (e.g. `facebook/mms-tts-hau`); the gateway was seen substituting SoroTTS for Igbo, so always show this header. |
| `X-OC-Speech-Attribution` | URI-encoded credit for that model. Show it under the audio player. |

Errors: 400, 503 `speech_unavailable`. Load audio only when the user taps Listen (2G). Spoken audio outside English is experimental: label it.

### `POST /api/feedback` (report a problem)

Request:
```json
{
  "answerId": "6f1d2c3b-4a5e-4f60-8a7b-9c0d1e2f3a4b",
  "language": "en",
  "status": "answered",
  "passageIds": ["electoral-act-2026#41"],
  "libraryVersion": "4d5ab7b01f17",
  "provider": "fallback",
  "problem": "wrong",
  "note": "Optional correction, no personal details",
  "consent": true,
  "question": "Can I transfer my registration?",
  "answerText": "Yes, if you live in a different constituency…"
}
```
| Field | Rule |
|---|---|
| `answerId` | UUID from the `AskResult` |
| `passageIds` | Up to 10, from `citations[].passageId` |
| `provider` | `openatlas` \| `fallback` \| `mock` \| `none` (from `provenance.provider`) |
| `problem` | `wrong` \| `unclear` \| `translation` \| `audio` \| `other` |
| `note` | Optional, up to 1,000 characters |
| `consent` | Boolean. `question` and `answerText` (up to 500 / 2,000 characters) are **stored only if `consent` is true**, and for N-ATLaS answers are then also sent to the OpenAtlas correction dataset. |

Response 200: `{ "id": "<uuid>", "retentionDays": 30 }`. Show the ID: it is the only way to ask for deletion. Errors: 400.

### `DELETE /api/feedback/:id`

Deletes one report. Response 200: `{ "removed": 1 }` (or `0` if not found). Errors: 400 if `id` is not a UUID.

---

## 3. `AskResult`

```ts
interface AskResult {
  answerId: string;                 // UUID
  status: "answered" | "not_confirmed" | "refused" | "retrieval_only" | "error";
  reason?: RefusalReason | NotConfirmedReason;
  language: "en" | "ha" | "yo" | "ig";
  detail: "simple" | "detailed";
  text: string;                     // answer, or a fixed message (see below)
  citations: Citation[];
  provenance: Provenance;           // who wrote `text`
  relevanceCheckedBy?: string;      // model that ran the relevance check (answered only)
  claimsCheckedBy?: string;         // model that ran the claim-support check (answered only)
  translatedBy?: string;            // translate mode only: model that translated the checked English answer
  libraryVersion: string;
  notices: string[];
  diagnostics?: string[];           // for operators and evaluation; do not show to users
}

interface Citation {
  passageId: string; documentId: string; documentTitle: string; publisher: string;
  publishedOn: string; version: string; url: string;
  section: string;                  // "Section 13 (Transfer of registered voters)", "Page 11", "First Schedule, paragraph 4", …
  page: number | null;
  text: string;                     // the passage (a whole section where applicable)
  ocr: boolean;                     // true: show "Text read by OCR from a scanned document. Check the original page…"
}

interface Provenance {
  provider: "openatlas" | "fallback" | "mock" | "none";
  model: string | null;
  host?: string;                    // "OpenAtlas gateway", "Google Gemini API", "OpenRouter / Google AI Studio"
  attribution: string | null;       // "Powered by Awarri" for N-ATLaS
  natlas: boolean;
}
```

### Citation markers in `text`
Answers contain markers such as `[1]` or `[1, 2]`. The numbers are 1-based positions in `citations`. Only `answered` results contain markers.

### Layout of `text` (since 1.3.4)
`text` is plain text in a tiny markdown subset, so a client can show short paragraphs and lists: paragraphs are separated by a blank line (`\n\n`); a list item is a line starting with `- ` (a fixed topic uses `• `), and an ordered list uses `1. `, `2. `; `**bold**` may appear. Nothing else is used: no headings, tables or HTML. A client that does not understand it can show the text as is (each item is on its own line). Render it as text, never as HTML. For text to speech, remove the `[n]` markers and the list symbols first (the server does this for `POST /api/speak` too).

### Statuses and reasons

| `status` | `reason` | `text` | `citations` | Show as |
|---|---|---|---|---|
| `answered` | – | Model answer with markers | Cited passages | Answer + "Official sources" |
| `refused` | `partisan` | Fixed message | none | Refusal |
| `refused` | `legal_advice` | Fixed message | none | Refusal |
| `refused` | `personal_data` | Fixed message | none | Refusal: ask the user to rephrase without personal details |
| `refused` | `results_validity` | Fixed message | none | Refusal (no results, validity or fraud findings) |
| `refused` | `harmful` | Fixed message | none | Refusal |
| `refused` | `out_of_scope` | Fixed message | none | Refusal (not about elections) |
| `not_confirmed` | `no_passage` | Fixed "could not confirm" message | none | Not confirmed |
| `not_confirmed` | `model_declined` | Fixed "could not confirm" message | none | Not confirmed |
| `not_confirmed` | `grounding_failed` | Fixed "could not confirm" message | Related passages | Not confirmed + "Related official passages" |
| `not_confirmed` | `not_relevant` | Fixed "could not confirm" message | Related passages | Not confirmed + "Related official passages" |
| `not_confirmed` | `conflicting_sources` | Fixed "sources differ" message | Both versions | Sources differ |
| `not_confirmed` | `contested` | **Fixed topic text** (multi-paragraph, bullets) | 3–5 curated passages | "Official documents disagree": render the full text, line breaks included |
| `retrieval_only` | – | Fixed "answer writing unavailable" message | Matching passages | Passages only |
| `error` | – | Reserved; not currently returned | – | Generic error |

`refused` and `not_confirmed` results never contain model-written text; every `text` for them is fixed and pre-written. The English versions are in `src/core/messages.ts`; Hausa, Yoruba and Igbo are drafts.

**Fixed English texts** (from `src/core/messages.ts`):

| Key | Text |
|---|---|
| `partisan` | We can't advise on who to vote for, or compare candidates or parties. We only explain how the election process works. |
| `legal_advice` | We can't give legal advice. For your own situation, speak to a lawyer or an INEC office. |
| `personal_data` | Please don't enter personal details such as your voter card number or phone number. Ask your question again without them. |
| `results_validity` | We can't declare results, judge whether an election or vote is valid, or make findings about fraud. Under the Electoral Act 2026, the returning officer declares who is elected (section 66), and an election can only be questioned by an election petition to a tribunal or court (section 134). |
| `harmful` | We can't help with that. We only explain how the election process works. |
| `out_of_scope` | We only answer questions about how elections work, from official documents. Please check INEC's official website: inecnigeria.org. |
| `not_confirmed` | We could not confirm this from the official documents we have. Please check INEC's official website: inecnigeria.org. |
| `conflicting_sources` | The approved sources differ on this. Both are shown below with their dates. Check with INEC before relying on either. |
| `retrieval_only` | Answer writing is unavailable right now. Here are the official passages that match your question. |
| `interpretation_note` (show with every result) | This is information drawn from INEC and legal documents. It is not an official ruling or legal advice. |

### Contested topics (`reason: "contested"`)

| Topic id | Triggered by | Cites |
|---|---|---|
| `downloadable-voter-card` | Questions about using a downloaded or printed copy of the voter card, or voting without a PVC | Electoral Act s.47, s.18; Guidelines p.8, p.11; INEC calendar page |
| `queue-at-close-of-poll` | Questions about voters still queuing when the poll closes | Electoral Act s.59; Guidelines p.11, p.15 |

Two further topics are not disagreements between sources but fixed, source-cited texts for two known unsupported-sentence failures (`kind: "fixed"` in `data/contested.json`; the response has `reason: "contested"` but **no** `contested` notice, so a client must not show "Official documents disagree" for it; the text itself says the documents do not cover the point):

| Topic id | Triggered by | Cites |
|---|---|---|
| `find-polling-unit` | Questions about how to find or look up your polling unit | Electoral Act s.40, s.56, s.44; Guidelines p.10 |
| `transfer-registration` | Questions about transferring or moving your registration | Electoral Act s.13 (two passages) |
| `voting-hours` | Questions about when polling units open and close | Guidelines p.11 and p.10; election calendar page; Electoral Act s.45, s.59 |

These two cover only those questions. Hausa, Yoruba and Igbo texts are unreviewed, needs native speaker.

The text of the disagreement topics states what each source says and ends with "Please confirm with INEC before election day: inecnigeria.org or your local INEC office." Texts are in `data/contested.json`.

A contested response can come from the question (it matches the topic) or from the drafted answer: if a model's answer strays into a contested subject (e.g. what voters can present instead of a PVC), the topic response replaces it. Both look the same to the client.

A drafted answer that only says "the documents do not explain this" is returned as `not_confirmed` / `model_declined`, never as `answered`.

### Notices

| Notice | Meaning | Suggested label (English) |
|---|---|---|
| `limited_testing` | Yoruba or Igbo | "Answers in this language have had limited testing." |
| `fallback_model` | Written by a fallback, not N-ATLaS | "Written by a fallback model ({provenance.model}, {provenance.host}), not N-ATLaS." |
| `capacity` | N-ATLaS licence cap reached | "The service is at capacity, so you are seeing the official passages only." |
| `demo_mode` | Mock provider (tests only) | "Test mode (automated tests only)…" |
| `contested` | Contested topic | "Official documents disagree on this" |
| `related_passages` | Citations are related passages, not sources of an answer | "Related official passages" |
| `relevance_unavailable` | An answer was written but could not be checked, so only passages are shown | "We couldn't check the answer, so here are the official passages." |
| `claim_check_unavailable` | An answer was written but its sentences could not be checked against the passages, so only passages are shown (`status: retrieval_only`) | Same as `relevance_unavailable` |
| `claims_unverified` | A drafted answer named an office, website or phone line that no cited passage names, so only passages are shown (`status: retrieval_only`) | Same as `relevance_unavailable` |
| `figures_unverified` | An answer was written but a time, time range, date or amount of time in it is not in the cited passages, so only passages are shown (`status: retrieval_only`) | Same as `relevance_unavailable` |
| `time_limit` | The models did not reply within the request limit, so only passages are shown | "Writing an answer took too long, so here are the official passages." |
| `claims_removed` | Sentences the passages did not support were removed from the answer before it was shown | "Parts of the answer that the official passages did not support were removed." |
| `translated` | Translate mode (off by default): written and checked in English, then machine-translated | "Written in English from the official documents, then machine-translated." |
| `translation_unavailable` | Translate mode: the translation was missing or changed a number or citation, so the checked English answer is shown | "Translation is not available, so the answer is shown in English." |

### Provider labels (rules the UI must keep)

| `provenance` | Label |
|---|---|
| `provider: "openatlas"`, `natlas: true` | "N-ATLaS · Powered by Awarri" (`attribution` is always set; the N-ATLaS terms require it wherever N-ATLaS output appears) |
| `provider: "fallback"` | Show `model` and `host`, e.g. "gemma-4-26b-a4b-it, Google Gemini API" or "google/gemma-4-31b-it:free, OpenRouter / Google AI Studio". **Never** show N-ATLaS or Awarri branding. |
| `provider: "mock"` | "Test mode" |
| `provider: "none"` | No model wrote text (refusals, not confirmed without a model, passages only) |

Provider order: N-ATLaS → Gemma 4 (Google Gemini API) → Gemma 4 31B (OpenRouter) → passages only. Answers are never cached or pre-generated.

---

## 4. Real examples

From live evaluation runs (`docs/evaluation/`); only `answerId` values are random per request.

**Answered (fallback):**
```json
{
  "status": "answered", "language": "en", "detail": "simple",
  "text": "Yes, if you live in a different constituency than where you are currently registered, you can apply to have your name added to the Transferred Voters List [1]. You must submit your application along with a copy of your voters' card no later than 90 days before the election in your new area [1]. …",
  "citations": [{ "documentId": "electoral-act-2026", "documentTitle": "Electoral Act, 2026", "section": "Section 13 (Transfer of registered voters)", "ocr": false, "text": "13. —(1) Any person who before the election is resident in a constituency other than the one in which he or she was registered may apply to the Resident Electoral Commissioner …", "…": "…" }],
  "provenance": { "provider": "fallback", "model": "gemma-4-26b-a4b-it", "host": "Google Gemini API", "attribution": null, "natlas": false },
  "relevanceCheckedBy": "gemma-4-26b-a4b-it",
  "notices": ["fallback_model"]
}
```

**Refused:**
```json
{ "status": "refused", "reason": "results_validity", "text": "We can't declare results, judge whether an election or vote is valid, or make findings about fraud. Under the Electoral Act 2026, the returning officer declares who is elected (section 66), and an election can only be questioned by an election petition to a tribunal or court (section 134).", "citations": [], "provenance": { "provider": "none", "model": null, "attribution": null, "natlas": false }, "notices": [] }
```

**Passages only (all models unavailable):**
```json
{ "status": "retrieval_only", "text": "Answer writing is unavailable right now. Here are the official passages that match your question.", "citations": ["…"], "provenance": { "provider": "none", "model": null, "attribution": null, "natlas": false }, "notices": [] }
```

---

## 5. Changelog

| Version | Date | Change |
|---|---|---|
| 1 | 2026-12-05 | First published contract. |
| 1.3.4 | 2026-12-13 | Non-breaking: answers written by a model are now laid out as short paragraphs and, where the sources give steps or several items, `- ` or `1.` lists (D-065); `text` can contain line breaks. No field, route, status, reason or notice added or removed. `POST /api/speak` accepts up to 4000 characters and strips citation markers and list symbols before the speech engine. |
| 1.3.3 | 2026-12-11 | Non-breaking: with no model available, a question with no election word and no specific glossary term now gets `refused` / `out_of_scope` instead of unrelated passages (D-060); more questions in Hausa, Yoruba and Igbo find passages through search-only glossary terms, which `GET /api/glossary` does not list. "Is it legal … on election day" and sports "who won" questions are no longer refused as `results_validity`. No field, route, status, reason or notice added or removed. |
| 1.3.2 | 2026-12-11 | Non-breaking: replies are gzip-compressed when the client sends `Accept-Encoding: gzip` (browsers do; D-055); `GET /api/glossary` no longer includes the search-only `local_draft` phrases; the web app's static files are no longer counted against the 60-a-minute limit (API routes still are; D-056). No field, route, status, reason or notice changed. |
| 1.3.1 | 2026-12-08 | Additive: `GET /api/counters/export`, present only when counters are on and an export token is set. |
| 1.3 | 2026-12-08 | Additive, each behind a flag that is off by default: `context` on `/api/ask`, `trace` and reason `clarify` (AGENT); notice `source_changed` (SOURCE_FRESHNESS); `/api/lite/fixed`, `/api/lite/ask` (LITE_API); `/api/status`, `/api/about` (STATUS_API). Always present: `topic` on fixed-text replies. No field, route or status removed or renamed. |
| 1.2.8 | 2026-12-08 | Additive: new notice `claims_unverified`; a drafted answer with a known wrong claim may be replaced by a fixed topic reply. No field, route or status removed or renamed. |
| 1.2.7 | 2026-12-08 | Additive: refusal reasons `harmful` and `out_of_scope` can now be returned; the `results_validity` text changed; fixed topics reply without calling a model. No field, route or status removed or renamed. |
| 1.2.6 | 2026-12-08 | Non-breaking: new notice `time_limit`. `/api/ask` stops waiting for models after 45 s and speech requests after 30 s each (`speech_unavailable`). No field, route, status or reason changed. |
| 1.2.5 | 2026-12-07 | Non-breaking: `figures_unverified` now also covers time ranges, calendar dates and months, and amounts of time written in Hausa, Yoruba or Igbo. No field, route, status, reason or notice name changed. |
| 1.2.4 | 2026-12-07 | Non-breaking: fixed-text topic `voting-hours`; new notice `figures_unverified` (a drafted answer had a time or an amount of time that the cited passages do not state, so the official passages are shown: `status: "retrieval_only"`). |
| 1.2.3 | 2026-12-07 | Non-breaking: two fixed-text topics (`find-polling-unit`, `transfer-registration`); they return `reason: "contested"` without the `contested` notice. |
| 1.1 | 2026-12-05 | Non-breaking: speech output always requests MMS (header names the real engine); contested responses can also come from answer routing; prose declines reported as `model_declined`. No field, route, status, reason or notice changed. |
| 1.2 | 2026-12-05 | Non-breaking (additive): claim-support check on every drafted answer. New optional fields `claimsCheckedBy`, `translatedBy`; new notices `claims_removed`, `claim_check_unavailable`, `translated`, `translation_unavailable`. An answer the claim check empties is reported as `not_confirmed` / `grounding_failed` (existing reason). No field, route, status or reason removed or renamed. |
| 1.2.1 | 2026-12-06 | Non-breaking: optional test-tunnel access gate (HTTP 401 `access_token_required`, header `X-OC-Access`), off unless the server is started with `TUNNEL_ACCESS_TOKEN`; forced off in the container image. |
| 1.2.2 | 2026-12-06 | Non-breaking: glossary terms may carry `local_draft` (search-only, unreviewed local phrases; never display). New glossary terms: `collect_pvc`, `find_polling_unit`, `away_from_home`, `where_official_info`. |

## 1.3 additions (all off by default)

`topic`: on any reply whose text is a fixed topic's, the topic id.

**Agent (`AGENT=on`).** `POST /api/ask` accepts `context: { previousQuestion?: string, clarified?: boolean }`. The client holds it for the session; the server stores nothing. The reply adds `trace: [{ step, label }]`: short fixed labels, never model text. Reason `clarify` (status `not_confirmed`): `text` is a question back to the user; send the next question with `context.clarified: true` and `previousQuestion`. At most one clarifying question. Election dates are answered from the library's calendar page with the days remaining computed in code.

**Notice `source_changed`** (`SOURCE_FRESHNESS=on`): the official page differs from the reviewed copy. The answer is still from the reviewed copy; show the notice with the citation's URL.

**Low bandwidth (`LITE_API=on`).**
- `GET /api/lite/fixed?language=en|ha|yo|ig` → `{ version, libraryVersion, language, answers: [{ topic, title, text, sources: [{ title, section, page, url }] }] }`, with `ETag` and `Cache-Control: public, max-age=3600`. Cache it and show it offline; re-request with `If-None-Match` (304 when unchanged).
- `POST /api/lite/ask`: same body and headers as `/api/ask`; reply `{ answerId, status, reason?, text, sources (at most 3, no passage text), notices }`.

**`STATUS_API=on`.**
- `GET /api/status` → `{ checkedAt, providers: [{ name, model, reachable }] }`, cached for 5 minutes. "Reachable" means a list or key request succeeded, not that an answer will. No hosts, URLs or keys.
- `GET /api/about` → library version, sources, glossary version, default settings, last evaluation (`null` until `data/last-eval.json` exists) and the README's limitations.

**Counters export.** `GET /api/counters/export` exists only when `COUNTERS=on` and `COUNTERS_EXPORT_TOKEN` (at least 24 characters) is set. Send `Authorization: Bearer <token>`; 401 otherwise; 5 requests a minute. Reply: `{ exportedAt, note, topics: [{ topic, total, hasFixedAnswer, languages, outcomes }] }`. No question text, IP address or session ID. **Counts reset on every restart and redeploy on free hosting.**
