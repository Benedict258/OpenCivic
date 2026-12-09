import fs from "node:fs";
const p = process.argv[2];
const lines = fs.readFileSync(p, "utf8").split("\n");
const i = lines.findIndex((l) => l.startsWith('edit("docs/API.md"'));
lines[i] = [
  'edit("docs/API.md", "| 1.2.7 |", "| 1.2.8 | 2026-12-08 | Additive: new notice `claims_unverified`; a drafted answer with a known wrong claim may be replaced by a fixed topic reply. No field, route or status removed or renamed. |\n| 1.2.7 |");',
  'edit("docs/API.md", "| `figures_unverified` |", "| `claims_unverified` | A drafted answer named an office, website or phone line that no cited passage names, so only passages are shown (`status: retrieval_only`) | Same as `relevance_unavailable` |\n| `figures_unverified` |");',
].join("\n");
fs.writeFileSync(p, lines.join("\n"));
