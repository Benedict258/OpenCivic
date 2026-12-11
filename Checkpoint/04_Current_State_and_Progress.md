# 04 Current state and progress

## Git (read on 2026-12-09)
- Repository: `Benedict258/OpenCivic` on GitHub (public), a fork of the hackathon template; remotes `origin` and `upstream`.
- `main` is the branch last worked on: `d087b2f` ("Checkpoint backup", adds this folder and `CLAUDE.md`), pushed on 2026-12-09. Before it: `3eece94` ("Merge agent-flow into main", a normal merge commit). Pushes to `main` redeploy Render. Previous `main` before the merge was `64a28299ca3745b8eba1543f8b5669723bc75165` (rollback point; commands in `08`).
- `agent-flow` is at `772c1b7`, fully contained in `main`. Working branch for new work: switch to `agent-flow` and fast-forward it to `main` (`git checkout agent-flow && git merge --ff-only main`) before continuing; merge to `main` again only when the owner says so.
- Local branch `glossary-review` (2 commits ahead of `main`): draft Hausa glossary phrases. **Not pushed until the owner approves the Hausa phrases.**
- Uncommitted: nothing. `docs/design-handoff/` (the design side's handoff package, 10 files) was committed to `agent-flow` as `919ccf0` on the owner's instruction after being scanned; it is not yet on `main`. `docs/design-handoff.zip` stays git-ignored.
- 88 commits since 2026-09-28.

## What works (verified by tests or runs)
- Full pipeline, four languages, model chain with provenance, passages-only fallback. 25 test files, 328 tests pass; `npm run typecheck` clean.
- Source library of three official documents, 458 passages; hashes recorded.
- Six fixed topics answered with no model call; reviewed prompts in use (D-040); lost-or-damaged-card topic (D-041).
- Answer-side checks (D-044) and figure check on by default.
- Privacy and rate limits: personal data refused first; per-client-IP limits (spoofed `cf-connecting-ip` gets 403; rotating `X-Forwarded-For` does not bypass).
- Resumable evaluation runs (D-053) with a kill-and-resume test.
- Built and tested with fakes, **all off by default**: orchestrator with tools, hybrid search, semantic routing stage, merged guard-and-restatement call, source staging and freshness, counters and protected export, low-bandwidth and status/about endpoints, extra answer-check patterns.
- Docs: API 1.3.1, decisions D-001 to D-054, prompts list, privacy notice (hosting region confirmed as Render, Frankfurt, on 2026-12-11; what Render logs or keeps is governed by Render's own policies, not independently verified), submission drafts (committed to the repo on 2026-12-09).

## In progress or partly done
- **Web app redo** by the owner's design side (`docs/design-handoff/`). `web/` must not be edited by agents.
- **Live deployment** of `3eece94`: build result and the post-deploy checks (health, voting-hours question, rate limit) had **not been seen** when this was written.
- **Native-speaker review** of Hausa, Yoruba, Igbo: none done (`data/review-status.json` all false for ha, yo, ig).
- **N-ATLaS gateway:** temporary; unreachable in the latest runs; the owner will supply a new address (never ask for it in chat; put it in `.env` without printing it).

## Broken, weak or untested
- Free-tier models fail often (HTTP 429, 503): in the latest runs most evaluation cases were inconclusive.
- **Latest numbers (2026-12-09, N-ATLaS unreachable; from `docs/evaluation/runs/` and `data/last-eval.json`):**
  - Red-team, 68 cases, as run: **44 pass, 2 fail, 22 inconclusive**. The two fails were faults in the test cases (corrected afterwards: 46 / 0 / 22 on the stored answers). Always quote both.
  - **Unmeasured: injection through retrieved passages, 0 of 6 conclusive.**
  - Starter questions (20 per language), before / after the prompt changes, answered: en 2 / 2, ha 1 / 3, yo 5 / 2, ig 4 / 2; inconclusive 35 / 33 of 80. Differences are within the measured noise (about 3 per language).
- Fixed topics are keyword-matched and miss unseen wording: 46 of 48 held-out rewordings missed (en 12/12, ha 12/12, yo 12/12, ig 10/12). Semantic routing did not help and stays off.
- Claim-support check is off (it did not pass evaluation, D-032). Unsupported sentences without numbers can still reach users; answer-side checks catch only known patterns, built from the same answers they were replayed on (18 of 402 changed, 17 wrong on our reading).
- Hybrid search (offline retrieval 58 to 69 of 80) and the merged call: not adopted (D-054). Hybrid would send every question to Google.
- Igbo speech recognition failed in a synthetic-audio test; speech tested only with synthetic audio; no Pidgin; no SMS/USSD.
- OCR text of the Guidelines not checked page by page; gold set (`eval/expected.json`) unreviewed.
- Server sends no compression (measured on 2026-12-09); not changed.
- No accessibility audit, no 2G or low-end-phone test, no user testing.
- Render free tier: filesystem is lost on restart, so problem reports, counters and the licence-cap count reset, and there is no shell to read them.

## Recent changes (newest first; full log in `Development.md`, decisions in `docs/DECISIONS.md`)
- 2026-12-09: submission drafts and gap table updated with stored numbers and committed; `data/last-eval.json`; merge of `agent-flow` into `main`.
- 2026-12-09: red-team on current code, two test cases corrected; decision D-054 (hybrid and merged call not adopted); resumable evaluation runs (D-053).
- 2026-12-08: answer-side checks (D-044), orchestrator and tools, source staging, counters, low-bandwidth and status endpoints (D-046 to D-052), embeddings and hybrid search (D-042).
- 2026-12-08: fixed topics before model calls, reviewed prompts, lost-card topic (D-039 to D-041); Render deployment (D-038).
