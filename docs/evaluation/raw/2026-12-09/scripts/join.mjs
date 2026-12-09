import fs from "node:fs";
const p = process.argv[2];
const s = fs.readFileSync(p, "utf8").replace(/\|\r?\n\| (1\.2\.7|`figures_unverified`) \|"\);/g, (_, x) => "|" + String.fromCharCode(92) + "n| " + x + ' |");');
fs.writeFileSync(p, s);

// Submission drafts (untracked): say plainly what fixed topics catch.
const line = "- **Fixed topics only catch wording close to what they were tuned on.** On 48 unseen rewordings (12 per language) they missed 46: English 12/12, Hausa 12/12, Yoruba 12/12, Igbo 10/12 (Hausa, Yoruba and Igbo wording unreviewed, needs native speaker). Unseen wording goes to the model, protected by the answer-side checks (grounding, figures, known wrong claims, relevance). Those checks catch some errors, not all.\n";
const edit = (file, before) => {
  const raw = fs.readFileSync(file, "utf8");
  if (!raw.includes(before)) throw new Error(`not found in ${file}`);
  fs.writeFileSync(file, raw.replace(before, () => before + (raw.includes("\r\n") ? line.replace("\n", "\r\n") : line)));
};
for (const [file, heading] of [["docs/submission/SAFETY_AND_LIMITATIONS.md", "## 4. Known limitations"], ["docs/submission/MODEL_CARD.md", "## Uncertainty and abstention"]]) {
  const eol = fs.readFileSync(file, "utf8").includes("\r\n") ? "\r\n" : "\n";
  edit(file, heading + eol);
}
