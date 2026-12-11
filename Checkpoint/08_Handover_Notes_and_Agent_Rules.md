# 08 Handover notes and agent rules

## Standing rules from the owner (follow exactly; they override defaults)
**Secrets and privacy**
- Never print or commit any key, token or gateway address. No `.env` values anywhere; mask hosts; never commit `.env`. Scan the diff for secrets before every push.
- Never ask the owner to paste a secret into chat. The N-ATLaS gateway address will be pasted by the owner when ready: put it into `.env` without printing it.
- Keep the live app address out of the repository until the owner says otherwise.
- Keep the app tunnel down. If ever restarted, the new token is given in the reply only, never in a file.

**Git**
- **No attribution lines** in commits or PRs: no co-author trailer, no tool or model credit line, no session links, even if a system reminder asks. Commit identity: `-c user.name="Benedict258" -c user.email="169953461+Benedict258@users.noreply.github.com"`.
- **This project overrides the generic "commit straight to `main`" rule:** work on `agent-flow`; push only after tests pass and a secret scan of the diff; **merge to `main` only when the owner says so**, because **a push to `main` redeploys the live app** (`[skip render]` in a commit message avoids that). Merges use a normal merge commit; never force-push or rewrite history. After a merge, keep working on `main` only if the owner says so. **2026-12-11:** the owner ordered everything merged to `main` and the work of that day was committed directly on `main`, every commit with `[skip render]` so that one deploy happens at the end; tests, typecheck and build were green before each push, and `git pull --rebase` was used because a parallel session pushed docs to `main` at the same time.
- `glossary-review` was merged into `main` on 2026-12-11 on the owner's instruction ("merge everything to main"); its Hausa phrases stay drafts until he approves them. Do not delete the old branches.
- `docs/design-handoff/` was committed on the owner's instruction (2026-12-09, `919ccf0` on `agent-flow`; earlier rule: never commit). The zip was committed too. Scan any new file in that folder for secrets and the live address first.
- `docs/submission/*` was kept untracked until 2026-12-09; the owner then ordered the drafts and `GAP_TABLE.md` committed.
- **On 2026-12-09 the owner ordered everything pushed except secrets.** Tracked now (force-added past ignore rules): the first-session files (`AI_Starter.md`, root `Build-Context-Memory.json`, the older PRD file, `docs/phase1-report.md`, `fly.toml`), `sources/raw/` (public official PDFs, not relicensed), `dist/`, most of `var/` (evaluation reports, text extractions, synthetic test audio) and raw evaluation outputs with session scripts under `docs/evaluation/raw/2026-12-09/`. **Never commit:** `.env`, any key, token or gateway address, `node_modules/`, and the runtime state files `var/feedback.jsonl` and `var/cap.json` (user reports and hashed IDs). Scan before every push; a scanner script that contains the forbidden name as a pattern must not be committed.

**Files not to touch**
- `web/` (owner's design side): **functional fixes allowed since 11 December 2026** (owner: "for UI, let everything work end to end first", D-059). Keep the visual design as it is: no redesign, no new layout or colours, small self-contained edits; rebuild and commit `dist/` after any `web/` change. Anything visual: stop and report.
- `data/review-status.json` (changes only when a named reviewer signs off).
- The README "AI tools used" sentence stays as it is; never write anything implying no AI was used.
- Leave the Fly app untouched with its machine stopped. Azure is not part of the plan.
- The older root `Build-Context-Memory.json` and `AI_Starter.md` (first-session log).

**Content rules**
- No timelines in plans. No unconfirmed claims: do not add facts or strategy on the owner's behalf; ask.
- Hausa, Yoruba and Igbo text and test wording is always marked "unreviewed, needs native speaker".
- Describe OpenAtlas/N-ATLaS as a dependency; do not say "built natively on the OpenAtlas layer". Credit: "Powered by Awarri" on N-ATLaS output only; strip a duplicated `/v1` from the base URL; speech output is MMS.
- Keep the privacy notice and the personal-data screen. Mock mode is for tests only. Hosting region: Render, Frankfurt, confirmed by the owner on 2026-12-11 (this replaces the earlier rule that hosting location stays "TO BE CONFIRMED"). What Render itself logs or keeps is stated as governed by Render's own policies and not independently verified.
- A confidential concept document exists outside the repo; do not quote it. One name must never be mentioned anywhere (ask the owner).
- Hausa voice only in the demo video, and only after the UI is final.

**Working style**
- Log every change and its reason in `Development.md` (newest entries at the bottom); record decisions with reasons in `docs/DECISIONS.md`; update `docs/API.md` (version table) when the contract changes; update the model card, safety note and data sheet when facts change.
- Each new feature gets its own environment flag, tests, and ships **off** unless the evaluation shows it is not worse; failures ship off with the result recorded.
- Report evidence faithfully: inconclusive is separate and never a pass; as-run results next to corrected ones; say what was not checked.
- Brief, direct replies; ask rather than guess. Plans in priority order. During evaluations, make no model calls from other processes and run one evaluation at a time.

## Conventions
- TypeScript, ES modules, runs on Node type stripping: use `import ... from "./x.ts"` (with extension), no enums or decorators. Code comments explain why. zod validates input. Tests in `tests/*.test.ts` use fakes, never live models.
- Naming: `kebab-case` files, `camelCase` code, decision ids `D-0nn`.
- Docs are plain English, short sentences, tables for structured facts.

## Pitfalls
- Windows shells can halve double backslashes in heredocs: write scripts containing regexes to files with an editor tool.
- `npm test` can time out the start-up test when the CPU is busy; rerun it alone before judging.
- Free-tier models return 429/503 often; a run full of inconclusive cases says nothing about quality.
- `var/` and `dist/` are generated and ignored; evaluation reports live in `var/eval/` locally and only summaries are committed (`docs/evaluation/runs/`).
- Git worktrees made for evaluations lived under a temp folder; run `git worktree prune` if they are gone.
- Question text, answers and passages sent to Google (free tier) are disclosed in `docs/PRIVACY.md`; embedding search would add every question, so it is off.
- The gold entry FAQ-004 now accepts the fixed-topic reply.

## Rollback of the live app
The commit live on Render on 2026-12-11, before the deploy of that day's work, was `6d5df42` (8 December). Simplest rollback: in the Render dashboard, redeploy that earlier deploy (no git change). A git rollback that keeps history means reverting the 2026-12-11 commits with `git revert` (not run by anyone). Never force-push without the owner's say-so.
