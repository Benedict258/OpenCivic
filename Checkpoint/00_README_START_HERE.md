# OpenCivic: checkpoint, start here

Date: 2026-12-09. Project: **OpenCivic**, a nonpartisan election-information assistant for Nigerian voters (English, Hausa, Yoruba, Igbo; text and voice), built for the #AI4Elections Hackathon, Track 3, brief 3A. Answers come only from approved public documents, with the source passage shown.

This folder lets someone with no memory of earlier sessions continue the work. Everything here is taken from the repository, `Development.md`, `docs/DECISIONS.md`, git history and runs seen in the last sessions. Where something could not be found it says `Unknown: ask the owner`.

## Take over in five minutes

1. Read this page, then `04_Current_State_and_Progress.md` and `06_Open_Tasks_and_Next_Steps.md`.
2. Read `08_Handover_Notes_and_Agent_Rules.md` **before touching anything**. The owner has strict rules.
3. Run `npm ci`, `npm test`, `npm run typecheck` (commands in `03_Setup_Run_and_Deploy.md`).
4. Read `docs/DECISIONS.md` (D-001 to D-058) before changing behaviour. Each decision has its reason and its evidence.
5. Read `Development.md` (newest entries at the bottom) for the full change log.

## The three most important things

1. **Pushing to `main` redeploys the live app** (Render free web service). Until 2026-12-11 work happened on `agent-flow` and was merged to `main` only when the owner said so; on 2026-12-11 the owner ordered everything merged to `main`, and that session committed straight to `main` with `[skip render]` on every commit (the owner or the lead agent triggers one deploy). Ask the owner which branch to use next. Always run tests, typecheck and build, and scan for secrets, before a push. Never print, log or commit any key, token, gateway address or the live URL. `.env` is never committed.
2. **Everything claimed must come from a stored run or a source file.** The owner wants honest numbers: report inconclusive cases separately and never as passes, and always give the as-run red-team result (44 pass, 2 fail, 22 inconclusive) next to the corrected one (46 / 0 / 22). Do not add claims, timelines or strategy on the owner's behalf.
3. **All Hausa, Yoruba and Igbo text is unreviewed** and must stay marked "unreviewed, needs native speaker". `data/review-status.json` flags change only when a named reviewer signs off; never set them in code. Every new feature is behind its own flag and is **off by default**; only the answer-side checks (D-044) and figure check are on.

## Index of this folder

| File | What it holds |
|---|---|
| `00_README_START_HERE.md` | This page |
| `01_Project_Overview.md` | Purpose, users, features, stage, deadline |
| `02_Architecture_and_Tech_Stack.md` | Stack, pipeline, modules, data flow |
| `03_Setup_Run_and_Deploy.md` | Install, run, test, build, deploy, evaluation commands |
| `04_Current_State_and_Progress.md` | What works, what does not, git state, latest numbers |
| `05_Decisions_and_Rationale.md` | Key decisions and why |
| `06_Open_Tasks_and_Next_Steps.md` | Prioritised unfinished work |
| `07_Environment_Secrets_and_Accounts.md` | Every setting by name, accounts by name (no values) |
| `08_Handover_Notes_and_Agent_Rules.md` | Rules, conventions, pitfalls |
| `09_Files_and_Folders_Map.md` | Folder and file map |
| `build-Context-Memory.json` | Machine-readable memory; update it after meaningful changes |

Note: a different, older `Build-Context-Memory.json` (capital B) exists in the project root from the first session. It is not this checkpoint's file; leave it alone. It was kept out of git by a private local exclude rule (which also matched this checkpoint's file by name, so that file needed `git add -f` the first time). On 2026-12-09 the owner ordered everything except secrets pushed, so the old root file and the other first-session files are now tracked too.
