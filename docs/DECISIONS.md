# Architecture decisions

Each decision records what was chosen, why, and what was considered instead. Status is "Accepted" once Benedict approved it, "Proposed" while it waits for approval.

---

## D-001 · Model adapter with provenance on every output
**Status:** Accepted (2026-12-03)

**Decision.** All model calls go through one interface (`src/models/types.ts`) with three providers: N-ATLaS via `@openatlas/sdk` (primary), a swappable fallback, and a deterministic mock. Every result carries `provenance { provider, model, attribution, natlas }`. The UI shows the N-ATLaS attribution ("Powered by Awarri") only when `natlas` is true; fallback output is labelled with its real model name; mock output is labelled "Demo mode".

**Why.** The N-ATLaS endpoint is temporary (Kaggle), the app must run without it, and fallback output must never be presented as N-ATLaS output.

**Alternatives.** Calling the SDK directly from the pipeline (simpler, but no fallback, no offline tests, and no way to label who answered).

## D-002 · Router order and failure behaviour
**Status:** Accepted (2026-12-03)

**Decision.** `MODEL_MODE=auto` tries N-ATLaS, then the fallback, and moves on only when a provider is unavailable or capped, never because of a poor answer. If no model is available the app runs **retrieval-only**: it shows the matching official passages with a fixed message and no generated text. Mock is used only when `MODEL_MODE=mock` is set explicitly.

**Why.** Retrieval-only is still useful (the Track 3 brief allows "pure retrieval") and cannot invent anything. Silent fallback to mock in production would show canned answers as real.

## D-003 · BM25 keyword search plus a multilingual glossary, before embeddings
**Status:** Accepted (2026-12-03)

**Decision.** Retrieval is BM25 over section-aware passages. Non-English questions reach English sources through (a) an N-ATLaS restatement into an English query and (b) a curated glossary that maps Hausa, Yoruba and Igbo election terms to English search terms. Generic words (e.g. the word for "vote") are flagged and cannot make a question answerable on their own.

**Why.** The library is small; BM25 runs offline (tests, mock mode, no endpoint) and its matches are explainable to judges and reviewers. The glossary doubles as the PRD's glossary feature.

**Trade-off.** Weaker than embeddings on paraphrased questions. Embeddings can be added behind `retrieve()` if the evaluation on the real library shows misses.

**Found in testing.** Without the "generic" flag, every Hausa/Yoruba/Igbo FAQ question was "answered" because the word for "vote" matched some passage. Two very short Yoruba entries ("ṣí", "tì") matched common function words. Both were fixed and are covered by the evaluation.

## D-004 · Fallback model
**Status:** Proposed

**Recommendation.** Claude through the official Anthropic SDK (`@anthropic-ai/sdk`), chat only, with the model ID in configuration (default `claude-opus-5-5`; `claude-haiku-5-5` is the lower-cost option). It handles Hausa, Yoruba and Igbo text, follows "answer only from these passages" instructions well, and its output passes through the same grounding check.

**Consequences.** Questions and retrieved passages are sent to Anthropic when the fallback is used, which the privacy note must say. The fallback does not do speech: voice input shows "type instead" and English audio can use the device's own voice, labelled as such.

## D-005 · Grounding post-check
**Status:** Accepted (2026-12-03)

**Decision.** Every model answer must cite at least one provided passage, cite no unknown passage, and contain no number (date, time, section, count) that is missing from the cited passages. Failing answers are returned as "not confirmed" with the related passages shown.

**Why.** Enforces the Track 3 red line "no invented electoral rules or dates" and the target of zero unsupported answers.

## D-006 · Fixed messages, never generated
**Status:** Accepted (2026-12-03)

**Decision.** Refusals, "not confirmed", conflicting-sources and retrieval-only messages are pre-written in four languages (`src/core/messages.ts`). Hausa, Yoruba and Igbo versions are drafts flagged `MESSAGES_REVIEWED=false`, and the UI shows a draft label until a native speaker signs off.

## D-007 · Privacy by construction
**Status:** Accepted (2026-12-03)

- Personal data (phone, email, NIN/BVN-length numbers, VIN-like IDs) is screened before any processing; such questions are refused and never sent anywhere.
- One random ID per browser in local storage. The server HMACs it with `SESSION_HASH_SECRET` before using it as the SDK `user`; the raw ID is never stored or forwarded.
- Server logs record method, path and status only: no IP addresses, headers or bodies.
- Audio is held in request memory only.
- Feedback stores question and answer text only with explicit consent; records are purged after `FEEDBACK_RETENTION_DAYS` and can be deleted by ID. Consented N-ATLaS corrections are also sent to the OpenAtlas correction dataset, which the consent text states.

## D-008 · Conflict handling by document family and version
**Status:** Accepted (2026-12-03)

**Decision.** If passages that are nearly as relevant as the top result come from different versions of the same document family, the answer is "not confirmed" and both are shown with their dates. A weak match from an older version does not count (found in testing: it produced a false conflict).

## D-009 · Licence-cap guard
**Status:** Proposed. See `docs/design/cap-guard.md`. The server currently passes every user through.

## D-010 · Stack
**Status:** Accepted (2026-12-03)

TypeScript on Node 22.18+ (run directly with Node's type stripping, no build step for the server), Fastify with `@fastify/rate-limit` and `@fastify/static`, zod for input validation, Preact + Vite for a PWA of about 17 KB gzipped (JS and CSS), Vitest for tests. `@fastify/rate-limit` and `@fastify/static` are official Fastify plugins added under the Fastify approval.
