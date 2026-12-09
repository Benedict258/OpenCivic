import fs from "node:fs";
const edit = (p, pairs) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  let s = raw.replaceAll("\r\n", "\n");
  for (const [a, b] of pairs) {
    if (!s.includes(a)) throw new Error(`${p}: not found: ${a.slice(0, 60)}`);
    s = s.replace(a, () => b);
  }
  fs.writeFileSync(p, s.replaceAll("\n", eol));
};
edit("Checkpoint/04_Current_State_and_Progress.md", [
  ["- Uncommitted: only `docs/design-handoff/` (untracked, from the design side; **never commit it**; `docs/design-handoff.zip` is ignored).", "- Uncommitted: nothing. `docs/design-handoff/` (the design side's handoff package, 10 files) was committed to `agent-flow` as `919ccf0` on the owner's instruction after being scanned; it is not yet on `main`. `docs/design-handoff.zip` stays git-ignored."],
]);
edit("Checkpoint/08_Handover_Notes_and_Agent_Rules.md", [
  ["- `docs/design-handoff/` and `docs/design-handoff.zip` are never committed.", "- `docs/design-handoff/` was committed on the owner's instruction (2026-12-09, `919ccf0` on `agent-flow`; earlier rule: never commit). `docs/design-handoff.zip` is still git-ignored and must not be committed. Scan any new file in that folder for secrets and the live address first."],
]);
const jp = "Checkpoint/build-Context-Memory.json";
const j = JSON.parse(fs.readFileSync(jp, "utf8"));
j.git.uncommitted_changes = [];
j.rules_for_agents = j.rules_for_agents.map((r) => r.replace("docs/design-handoff/, or the Fly app", "or the Fly app; docs/design-handoff.zip stays git-ignored"));
j.git.last_commit = "919ccf0 Add the design handoff package (agent-flow; main is 7bf6f7e)";
j.changelog.unshift({ date: "2026-12-09", change: "Committed docs/design-handoff/ (10 files) to agent-flow after a secret and address scan", why: "Owner instructed it, overriding the earlier never-commit rule; the zip stays ignored" });
fs.writeFileSync(jp, JSON.stringify(j, null, 2) + "\n");
