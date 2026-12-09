import fs from "node:fs";
fs.appendFileSync("docs/DECISIONS.md", `
## D-041 · Fixed topic for a lost or damaged voter card; order of checks

- New fixed topic \`lost-damaged-card\`: restates Electoral Act 2026 s.18(1)-(3), and on voting with a downloaded copy s.47(1) and Guidelines pages 8, 10 and 11. No steps or documents beyond these. Hausa, Yoruba and Igbo: unreviewed, needs native speaker.
- Order of checks, now tested: personal-data screen, then rule-based guards, then fixed topics, then the model guard. Only the model guard is skipped for a matched topic.
- Gold case FAQ-004 now accepts the fixed response.
`);
const p = "docs/proposals/lost-card.md";
fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace("(for the team lead to decide)", "(Option A approved and built: decision D-041)"));
fs.appendFileSync("Development.md", "\n## 2026-12-08 · Lost-card fixed topic (D-041)\n\nAdded the topic, tests in four languages and order-of-checks tests; regenerated the prompt list.\n");
