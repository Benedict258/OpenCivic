# System Architecture: OpenCivic

How the PRD's features are built. OpenCivic is a standalone application. It calls N-ATLaS through the OpenAtlas SDK, behind its own model adapter, which also supports a fallback model and a mock mode used only by automated tests. Core features are specified in full; Next features are marked where they differ. Decisions and their reasons are in `docs/DECISIONS.md`.

## 1. Principles

- **Grounded or silent.** No retrieved passage, no factual answer.
- **Models behind an adapter.** OpenCivic calls language models only through its own adapter. N-ATLaS via the OpenAtlas SDK is the primary provider. A swappable fallback (a Gemma model via the Gemini API) and a mock (tests only) sit behind the same interface. Each answer records which provider produced it, and only N-ATLaS output is labelled as N-ATLaS. Speech output comes from the SDK's `speak()` function, which uses SoroTTS / Meta MMS-TTS rather than N-ATLaS, and is credited to that engine.
- **Text and voice are equal.** Every flow works end to end in both.
- **Privacy by default.** No accounts, no stored audio, anonymous sessions.
- **Honest limits.** Experimental features and uncertainty are labelled in the interface.
- **One journey first.** Build one question, answered end to end, before widening.

## 2. System overview

```mermaid
flowchart LR
  U[Voter] -->|text or voice| W[Web app]
  W --> A[Civic API]
  A --> G[Guard]
  A --> R[Retrieval service]
  R --> I[(Document index)]
  A --> S[OpenAtlas SDK]
  S --> GW[OpenAtlas gateway]
  GW --> L[N-ATLaS LLM]
  GW --> V[N-ATLaS ASR by language]
  GW --> T[Optional speech output]
  A --> F[(Feedback store)]
  P[Ingestion pipeline] --> I
  E[Evaluation harness] --> A
```

| Component | Status | Role |
| --- | --- | --- |
| OpenAtlas SDK (`@openatlas/sdk`) | External dependency | Client for N-ATLaS chat and transcription, text repair, issue reporting and speech output |
| Model adapter | New | Routes model calls to N-ATLaS, the fallback, or retrieval-only, and records provenance |
| Licence-cap guard | New | Keeps N-ATLaS use within 1,000 active users per 30 days |
| Web app | New | Language picker, text and voice input, answer view, source card, audio, feedback |
| Civic API | New | Orchestrates guard, retrieval, answer composition and audio |
| Ingestion pipeline | New | Turns approved public documents into an indexed library with source locations |
| Retrieval service | New | Finds relevant passages for a question |
| Guard | New | Refusals and conflict handling |
| Feedback store | New | Stores user error reports |
| Evaluation harness | New | Runs the test set and produces the accuracy report |

## 3. Components

### 3.1 Web app
- TypeScript, to match the OpenAtlas stack. The framework is an open decision.
- Language picker (Hausa, Yoruba, Igbo, Nigerian English). Voice input needs a language code, so the picker is required for voice.
- Text box and a microphone button using the browser's audio recording.
- Answer view: answer text, source card, audio player, simple/detailed toggle, share and report buttons.
- A fixed interpretation note on every answer: information from INEC documents, not an official ruling or legal advice, with a pointer to INEC's official channels.
- A notice beside the input telling users not to enter personal details such as voter ID numbers.
- States: loading, answered, not confirmed, refused, error.
- Lightweight pages, with no heavy dependencies, for low-end phones and weak connections.

### 3.2 Civic API
Runs server-side so the OpenAtlas API key is never exposed to the browser.

| Endpoint | Purpose |
| --- | --- |
| `POST /ask` | Text question, returns answer, sources and status |
| `POST /ask-audio` | Audio question plus language, returns the same plus the transcript |
| `POST /audio` | Text answer to audio, using the optional speech function |
| `POST /feedback` | Report a wrong answer |
| `GET /sources` | List approved documents with dates |
| `GET /health` | Liveness, and a warm-up call to the models |

### 3.3 Ingestion pipeline
1. Read a source manifest listing each approved document: title, URL, version, publication date.
2. Extract text from each document. Use OCR for scanned pages.
3. Clean text with the SDK's text repair function.
4. Split into passages by section or clause, keeping page number and text position.
5. Store passages with metadata and add them to the index.
6. Stamp the index with a build version, so answers can name the library version they used.

Only public INEC and legal documents go in the library. Documents are downloaded manually once and added to the manifest. The pipeline does not crawl or probe INEC or any other institution's systems.

### 3.4 Retrieval
- Hybrid search: keyword matching plus embedding similarity. The embedding model is an open decision.
- Source documents are mostly English, and questions arrive in four languages. For each question, the system first cleans the text, then asks N-ATLaS to restate it as a short English search query. It searches with both the original and the English query.
- Take the top passages above a relevance threshold. Below the threshold, the result is "not found".
- This cross-language step is the main technical risk and is tested directly (see section 9).

### 3.5 Answer composer
- Sends the passages and the question to the N-ATLaS LLM through the SDK, with the session ID as the user ID.
- Instructions: answer only from the passages, in the user's language, briefly; return a fixed marker if the passages do not answer the question.
- Post-checks: the answer cites at least one passage ID, every cited ID exists, and the marker triggers the "not confirmed" state.
- Simple and detailed modes change the instruction (short plain answer or fuller explanation).

### 3.6 Guard
- Pre-check on the question: partisan, persuasive, candidate-comparison, or legal-advice requests are refused with a fixed message in each language. Rules first, with an N-ATLaS check for cases the rules miss.
- Conflict handling: if retrieved passages from different documents or versions disagree, show both with their dates and mark the answer "not confirmed".
- Fixed refusal and "not confirmed" messages are written and reviewed in advance, not generated.

### 3.7 Voice
- Input: audio goes to the SDK's transcription function with the chosen language code. Audio is held in memory for the request and not stored by the Civic API. Whether the OpenAtlas gateway retains audio must be confirmed before the privacy note says "no stored audio".
- Output: the SDK's optional speech function reads the answer. The OpenAtlas site says output is clear in English and experimental in Hausa, Yoruba and Igbo, so the interface labels it and falls back to text if audio fails.

### 3.8 Source card
- Shows the exact passage text with the matching sentence highlighted, the document title and date, and a link to the original page.
- Built from the stored page number and text position in each passage.

### 3.9 Feedback
- A "report a wrong answer" button sends the report through the SDK's issue-reporting function and saves it locally.
- A saved report holds the language, answer ID, passage IDs and an optional note. The question text is only saved if the user ticks a consent box.
- Consented feedback text is the only stored user data. It has a fixed retention period (to be decided) and is deleted after it, and a reporter can ask for deletion of their report.
- Reports are reviewed by the named human reviewer (see the PRD's human oversight roles), and errors found feed back into the source library and test sets.

### 3.10 Evaluation harness
- Test files per language: question, expected behaviour (answer, refuse, not confirmed) and expected source passage.
- A runner calls the API, records pass or fail, and produces the accuracy report for the submission.
- Hausa and English are reviewed by team members who speak them. Yoruba and Igbo get lighter checks, and the limits are stated.

## 4. Request flows

### 4.1 Text question

```mermaid
sequenceDiagram
  participant U as Voter
  participant W as Web app
  participant A as Civic API
  participant G as Guard
  participant R as Retrieval
  participant O as OpenAtlas
  U->>W: Question in Hausa
  W->>A: POST /ask
  A->>G: Pre-check
  G-->>A: Allowed
  A->>O: Clean text, restate as English query
  A->>R: Search with both queries
  R-->>A: Passages or none
  A->>O: Compose answer from passages
  O-->>A: Answer with passage IDs
  A-->>W: Answer, source card, status
  W-->>U: Text, source and audio button
```

### 4.2 Voice question
Same as the text flow with one extra first step: `POST /ask-audio` sends audio and the language code, and the transcript is produced before the guard step. The transcript is shown to the voter so they can correct it.

## 5. Data model

| Entity | Fields |
| --- | --- |
| Document | id, title, url, version, publication date, language |
| Passage | id, document id, section, page, text position, text |
| Answer | id, session id, language, status, answer text, passage ids, library version |
| Feedback | id, answer id, language, passage ids, note, optional question text |

Answers are not stored beyond what the feedback record needs.

## 6. Languages

- Codes follow the SDK: Hausa, Yoruba, Igbo and Nigerian English.
- Pidgin is not one of the four SDK language codes and is not promised.
- Next: a glossary layer, a table of election terms per language shown next to the English term, labelled as a draft and improved by corrections.

## 7. Accessibility

- Semantic HTML, keyboard operation, and a live region that announces new answers to screen readers.
- Large-text and high-contrast toggles.
- A full audio path: spoken question in, spoken answer out, with no reading needed.
- Visible focus and large touch targets.

## 8. Privacy and security

- Anonymous random session ID per visit, not linked across visits.
- No accounts, no stored audio, no tracking that identifies a person.
- API keys stay on the server, and all traffic uses HTTPS.
- Rate limits on every endpoint.
- Documents are treated as data. Text inside a document cannot change the assistant's rules.
- Data minimisation to meet the Nigeria Data Protection Act 2023: nothing is collected that the answer does not need, and the session ID sent to the OpenAtlas gateway is the random anonymous ID.
- Secure development basics: secrets kept in server configuration and never in the repository, dependency checks, and input validation on every endpoint.
- No consequential action follows from any answer. The system never declares results or the validity of votes, and flagged problems go to a named human reviewer.
- A short privacy and safety note ships with the submission. It also states the system's limitations and the safeguards and conditions required before any further testing or pilot.

## 9. Constraints from OpenAtlas and N-ATLaS

| Constraint | How the design handles it |
| --- | --- |
| Non-commercial licence, 1,000 active users per 30 days | State it in the submission and describe the post-hackathon path honestly |
| First call after start-up is slow | Warm-up call on health check, and a loading state in the interface |
| No uptime guarantee, not load-tested | Simple error states and retry, and no scale claims |
| Speech output experimental outside English | Label it, fall back to text |
| Text repair fixes broken characters but does not add tone marks | Do not claim tone restoration |

## 10. Risks

| Risk | Mitigation |
| --- | --- |
| Cross-language retrieval returns the wrong passage | Test set per language, relevance threshold, "not confirmed" when unsure |
| Model answers beyond the passages | Strict instructions, citation check, refusal marker, test cases |
| Conflicting or outdated sources | Version stamps, show both sources with dates |
| Weak Yoruba and Igbo quality | Light testing, clear labelling, Hausa and English prioritised |
| Experimental speech quality | Label it, text fallback |
| Tool drifts toward partisan content | Guard, fixed refusals, test cases |

## 11. Dropped: "check what I received"

Dropped from scope on 2026-12-03 because it overlaps Track 1 (information integrity).

## 12. Open technical decisions

- Web framework and hosting provider (the programme's Azure credits may be an option).
- Whether the OpenAtlas gateway retains audio or request content.
- Retention period for consented feedback text.
- Embedding model and search index.
- Whether browser speech is worth offering as a fallback for English.
- Final source library and how updates are handled.
- Who reviews Yoruba and Igbo test answers.
