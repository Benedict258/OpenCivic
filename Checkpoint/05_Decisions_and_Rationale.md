# 05 Decisions and rationale

Full text, evidence and dates: `docs/DECISIONS.md` (D-001 to D-060; numbers are not always in order). `stated` = written in that file or by the owner; `inferred` = my reading.

## Design and safety
- **Model adapter with provenance on every output (D-001, D-002, D-018).** Fallback output must never be shown as N-ATLaS output; chain N-ATLaS, Gemma 4, Gemma 4 31B, passages only. Move on only when a provider is unavailable, never on a bad answer. *stated*
- **BM25 plus a multilingual glossary before embeddings (D-003).** Simple, explainable, no extra service. Embeddings were built later and kept off (D-042, D-054). *stated*
- **Grounding post-check, fixed messages, relevance check (D-005, D-006, D-017).** A model must cite provided passages and keep numbers exact; refusals and "not confirmed" texts are never generated. *stated*
- **Privacy by construction (D-007, D-030).** Personal data refused before any model call; hashed browser ID; consented reports, 30-day retention; reports redacted before storage. *stated*
- **Never declare results, validity or fraud (D-012); nonpartisan.** Hackathon rule and risk control. *stated*
- **Hand-curated contested and fixed topics (D-015, D-033, D-035, D-039, D-041).** Where sources disagree, or a model twice added content the sources do not state, a fixed source-cited text is used and no model is called. They are matched **before** the model guard so they answer fast (the model guard had added about 20 s on a live test). *stated*
- **Claim-support check and English-first translate mode: built, off (D-025, D-026, D-032).** With N-ATLaS judging it removed most answers; with Gemma judging it cut Hausa answers outside the noise; the English-only test fell just below the bar. *stated*
- **Deterministic figure check on by default (D-036).** Times, dates and amounts of time in an answer must appear in the cited passages in the same role. *stated*
- **Answer-side checks on by default (D-044).** After the owner decided to stop tuning question-side routing: replace answers that assert a polling-unit lookup, extra transfer documents, wrong hours, or an unsourced office or website. Chosen because the replay dropped no fully supported answer. Limit: patterns were built from the replayed answers. *stated*
- **Reviewed prompts (D-040).** The owner's exact wording for guard, restatement, answer and relevance prompts; passage text is declared data, not instructions. *stated*

## Operations
- **Render free tier instead of Fly.io (D-038).** Owner's decision; docs and image changed accordingly; Fly app kept stopped. *stated*
- **Rate limits key on the platform's client-IP header (D-034).** Rotating `X-Forwarded-For` was a bypass on the first Fly deploy. *stated*
- **Timeouts, retries, 45 s request limit (D-037).** 25/15/12 s per provider. *stated*
- **Licence-cap guard (D-009).** N-ATLaS is capped at 1,000 active users per 30 days. *stated*
- **Access gate for test tunnels (D-028);** tunnel kept down; token never written to a file. *stated*
- **Mock mode is for automated tests only (D-014).** *stated*

## Evaluation and process
- **Gold-set evaluation with honest reporting (D-013, D-053, D-054).** Inconclusive cases (no model could answer) are separate and never passes. Evaluation runs append each case to disk and resume. Hybrid search and the merged call were **not adopted** because the planned repeats could not show a gain beyond the noise (free models failing on about a third of cases) and hybrid sends every question to Google. *stated*
- **Question-side routing not tuned further (D-042).** Held-out tests showed keyword triggers miss unseen wording (46 of 48) and the embedding stage did not help. On 2026-12-11 the keyword triggers were widened (D-058; 24 of 48 missed after, not a blind test); the README and drafts say so plainly. *stated*
- **Offline glossary expansion from embeddings: not adopted (D-045).** No retrieval gain (58 of 80 both ways). *stated*

## Optional features, all off by default (D-046 to D-052)
Orchestrator with tools; source fetching and freshness (compares against a reviewer-recorded text hash, not the library's raw-file hash, because fetched text cannot match PDF or HTML bytes); anonymous counters (no text, IP or session ID) with a token-protected export route; low-bandwidth endpoints; status and about endpoints; wider Yoruba and Igbo answer patterns and an English registration check (unreviewed). *stated, reasoning inferred where marked in DECISIONS.md*

## Owner preferences that shaped decisions
Nothing unconfirmed is claimed; no timelines; no AI attribution; Hausa, Yoruba, Igbo text always marked unreviewed; features ship ON only if the evaluation is not worse; failures ship OFF with the result recorded. *stated*

- **Owner authorised functional `web/` fixes (D-059, 11 Dec 2026).** Visual design unchanged; non-English strings are drafts. *stated*
- **No-model scope check and search-only glossary terms (D-060).** With no model, off-topic questions get `out_of_scope`; 30 hidden search terms with draft local phrases bridge Hausa, Yoruba and Igbo questions to sections. Section-title boost built but off (costs two gold top-1 places). Held-out set written before tuning, but by the same author. *stated*
