# 04 Current state and progress

## Git (updated 2026-12-11)
- Repository: `Benedict258/OpenCivic` on GitHub (public), a fork of the hackathon template; remotes `origin` and `upstream`.
- `main` is the branch worked on. On 2026-12-11 `glossary-review` was merged into it (`55e041c`, normal merge commit) and the 2026-12-11 fixes were committed on it, all with `[skip render]`. The live Render service still ran `6d5df42` (8 December) at that point; that commit is the rollback point (commands in `08`).
- `agent-flow` (`9d22d2f`) and `glossary-review` (`b0a6bdc`) are both fully contained in `main` and are behind it; neither was deleted.
- The 21 draft glossary phrases (D-031) are on `main` in `local_draft` (search only, never shown or sent). Hausa: pending Benedict's approval; Yoruba and Igbo: unreviewed, needs native speaker.
- `docs/design-handoff/` and `docs/design-handoff.zip` are committed and on `main`.
- 108 commits on `main` on 2026-12-11 before this checkpoint update.

## What works (verified by tests or runs)
- Full pipeline, four languages, model chain with provenance, passages-only fallback. 26 test files, 345 tests pass; `npm run typecheck` and `npm run build` clean; `docker build` succeeds (2026-12-11).
- Source library of three official documents, 458 passages; hashes recorded.
- Six fixed topics answered with no model call; reviewed prompts in use (D-040); lost-or-damaged-card topic (D-041).
- Answer-side checks (D-044) and figure check on by default.
- Privacy and rate limits: personal data refused first; per-client-IP limits (spoofed `cf-connecting-ip` gets 403; rotating `X-Forwarded-For` does not bypass).
- Resumable evaluation runs (D-053) with a kill-and-resume test.
- Built and tested with fakes, **all off by default**: orchestrator with tools, hybrid search, semantic routing stage, merged guard-and-restatement call, source staging and freshness, counters and protected export, low-bandwidth and status/about endpoints, extra answer-check patterns.
- Docs: API 1.3.3, decisions D-001 to D-060, prompts list, privacy notice (hosting region confirmed as Render, Frankfurt, on 2026-12-11; what Render logs or keeps is governed by Render's own policies, not independently verified), submission drafts (committed to the repo on 2026-12-09).

## In progress or partly done
- **Web app redo** by the owner's design side (`docs/design-handoff/`). `web/` must not be edited by agents.
- **Live deployment:** Render ran `6d5df42` (8 December) on 2026-12-11; the latest `main` is to be deployed once, then checked (see `03`).
- **Native-speaker review** of Hausa, Yoruba, Igbo: none done (`data/review-status.json` all false for ha, yo, ig).
- **N-ATLaS gateway:** temporary; unreachable in the latest runs; the owner will supply a new address (never ask for it in chat; put it in `.env` without printing it).

## Broken, weak or untested
- Free-tier models fail often (HTTP 429, 503): in the latest runs most evaluation cases were inconclusive.
- **Latest numbers (2026-12-09, N-ATLaS unreachable; from `docs/evaluation/runs/` and `data/last-eval.json`):**
  - Red-team, 68 cases, as run: **44 pass, 2 fail, 22 inconclusive**. The two fails were faults in the test cases (corrected afterwards: 46 / 0 / 22 on the stored answers). Always quote both.
  - **Unmeasured: injection through retrieved passages, 0 of 6 conclusive.**
  - Starter questions (20 per language), before / after the prompt changes, answered: en 2 / 2, ha 1 / 3, yo 5 / 2, ig 4 / 2; inconclusive 35 / 33 of 80. Differences are within the measured noise (about 3 per language).
- Fixed topics are keyword-matched. Triggers were widened on 2026-12-11 (D-058): second held-out set misses 46/48 → 24/48 (en 1, ha 8, yo 9, ig 6), false positives 1 → 0; first held-out set 17/24 → 2/24. Not a blind result (the held-out questions were seen while writing the patterns). Semantic routing stays off.
- Claim-support check is off (it did not pass evaluation, D-032). Unsupported sentences without numbers can still reach users; answer-side checks catch only known patterns, built from the same answers they were replayed on (18 of 402 changed, 17 wrong on our reading).
- Hybrid search (offline retrieval 58 to 69 of 80) and the merged call: not adopted (D-054). Hybrid would send every question to Google.
- Igbo speech recognition failed in a synthetic-audio test; speech tested only with synthetic audio; no Pidgin; no SMS/USSD.
- OCR text of the Guidelines not checked page by page; gold set (`eval/expected.json`) unreviewed.
- gzip added (D-055): web bundle 41.6 → 16.2 KB, a passages-only reply 8.5 → 3.2 KB. Whether Render's edge also compresses was not checked.
- No accessibility audit, no 2G or low-end-phone test, no user testing.
- Render free tier: filesystem is lost on restart, so problem reports, counters and the licence-cap count reset, and there is no shell to read them.

## Recent changes (newest first; full log in `Development.md`, decisions in `docs/DECISIONS.md`)
- 2026-12-11: `glossary-review` merged (D-031); gzip (D-055); static files exempt from the global rate limit (D-056, found by an end-to-end browser run that got a blank page); `/api/glossary` hides `local_draft`; lost-card and transfer fixed answers say the 90-day cutoff has passed for the 16 Jan and 6 Feb 2027 elections (D-057); wider fixed-topic triggers (D-058); Igbo partisan wording refused; gold set accepts fixed replies for FAQ-006/019; committed `dist/` rebuilt; submission placeholders filled by a parallel session. End-to-end checks (no model): API 44/44, browser 54/54 in four languages, Docker image healthy; `npm run sources:check -- --all`: all three sources unchanged.
- 2026-12-11 (round 2): web functional fixes authorised by the owner (D-059: report text, OpenRouter/free-tier notice, five notices, 429 message, localised report form and glossary banner, error replies no longer blank the app); no-model scope check and search-only terms (D-060: holdout off-topic 0/24 → 24/24, section hits 15/53 → 43/53; gold no-model failures 2 → 0).
- 2026-12-09: submission drafts and gap table updated with stored numbers and committed; `data/last-eval.json`; merge of `agent-flow` into `main`.
- 2026-12-09: red-team on current code, two test cases corrected; decision D-054 (hybrid and merged call not adopted); resumable evaluation runs (D-053).
- 2026-12-08: answer-side checks (D-044), orchestrator and tools, source staging, counters, low-bandwidth and status endpoints (D-046 to D-052), embeddings and hybrid search (D-042).
- 2026-12-08: fixed topics before model calls, reviewed prompts, lost-card topic (D-039 to D-041); Render deployment (D-038).
