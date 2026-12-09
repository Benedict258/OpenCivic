import fs from "node:fs";
const jp = "Checkpoint/build-Context-Memory.json";
const j = JSON.parse(fs.readFileSync(jp, "utf8"));
j.git.branch = "main";
j.git.last_commit = "d087b2f Checkpoint backup (main; the merge of agent-flow is 3eece94; agent-flow itself is at 772c1b7 and should be fast-forwarded to main before more work)";
j.git.uncommitted_changes = ["docs/design-handoff/ (untracked, from the design side; never commit)"];
j.git.backup = { repo_url: "https://github.com/Benedict258/OpenCivic", branch: "main", commit: "d087b2f63e73ddaf3fdc543f7c785b5583b86d56", pushed_on: "2026-12-09" };
j.checkpoint.last_updated = "2026-12-09";
j.changelog.unshift({ date: "2026-12-09", change: "Checkpoint folder and CLAUDE.md committed and pushed straight to main as 'Checkpoint backup' (owner chose main over a Backup branch)", why: "Handover backup; the push redeployed the live service" });
fs.writeFileSync(jp, JSON.stringify(j, null, 2) + "\n");

const p = "Checkpoint/04_Current_State_and_Progress.md";
const raw = fs.readFileSync(p, "utf8");
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
let s = raw.replaceAll("\r\n", "\n");
const from = s.indexOf("- Current branch:");
const to = s.indexOf("- Local branch `glossary-review`");
if (from < 0 || to < 0) throw new Error("git section not found");
s = s.slice(0, from) +
  "- `main` is the branch last worked on: `d087b2f` (\"Checkpoint backup\", adds this folder and `CLAUDE.md`), pushed on 2026-12-09. Before it: `3eece94` (\"Merge agent-flow into main\", a normal merge commit). Pushes to `main` redeploy Render. Previous `main` before the merge was `64a28299ca3745b8eba1543f8b5669723bc75165` (rollback point; commands in `08`).\n" +
  "- `agent-flow` is at `772c1b7`, fully contained in `main`. Working branch for new work: switch to `agent-flow` and fast-forward it to `main` (`git checkout agent-flow && git merge --ff-only main`) before continuing; merge to `main` again only when the owner says so.\n" +
  s.slice(to);
fs.writeFileSync(p, s.replaceAll("\n", eol));
console.log("recorded");
