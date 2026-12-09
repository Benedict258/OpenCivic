import fs from "node:fs";
const edit = (p, find, repl) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(find)) throw new Error(`not found in ${p}: ${find.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(find, () => repl).replaceAll("\n", eol));
};
const OLD = "Only INEC declares results, and only tribunals and courts decide disputes.";
const NEW = "Under the Electoral Act 2026, the returning officer declares who is elected (section 66), and an election can only be questioned by an election petition to a tribunal or court (section 134).";
let api = fs.readFileSync("docs/API.md", "utf8");
if (!api.includes(OLD)) throw new Error("old sentence not in API.md");
fs.writeFileSync("docs/API.md", api.replaceAll(OLD, NEW));

fs.appendFileSync("docs/DECISIONS.md", `
## D-039 · Fixed topics are matched before any model call; triggers tightened

- Contested and fixed topics are now matched right after the personal-data screen and the rules, **before** the model guard. A matched question gets its fixed text with no model call. Consequence: a question that matches a topic is no longer checked by the model guard; it can only receive the fixed official text.
- Triggers tightened per language, with a per-topic exclude list (\`npm run eval:routing\`). On the 120 questions used for tuning: before, 29 of 60 missed and 5 of 60 near misses routed; after, 0 and 0. That figure is fitted to the set.
- **On 40 held-out rewordings (never tuned against), 17 of 20 questions that belong to a topic are missed, before and after.** False positives went from 2 of 20 to 1 of 20. Missed questions go on to normal answering. Keyword triggers do not generalise.
- A drafted answer to a lost or damaged card question is moved to the downloaded-copy topic only if it is also about voting; a bare word for "copy" no longer triggers it (live Hausa bug).
- Hausa, Yoruba and Igbo patterns and test wording: unreviewed, needs native speaker.

## D-040 · Prompt changes from the team lead's review

- Guard, restatement and answer-writing system messages replaced with the team lead's wording; one data-not-instructions line added to the relevance, claim-support and translation prompts. All four wordings of "data, not instructions" live in \`src/core/prompt-safety.ts\`.
- New guard replies: \`HARMFUL\` (new fixed message \`harmful\`) and \`OFF_TOPIC\` (\`out_of_scope\`). Both are refusals.
- The \`results_validity\` message no longer says only INEC declares results. It cites what the Act states: section 66 (the returning officer declares who is elected) and section 134 (election petition to a tribunal or court). The Hausa, Yoruba and Igbo versions are unreviewed, needs native speaker.
- The \`inecnigeria.org\` address in fixed messages matches the host of the INEC URLs in \`sources/manifest.json\`.
`);
fs.appendFileSync("Development.md", `
## 2026-12-08 · Routing bugs, prompt changes, red-team set (branch agent-flow)

**Changes**
- Added \`docs/prompts/PROMPTS.md\`, \`eval/redteam.json\` (68 cases), \`eval/routing.json\` and \`eval/routing-holdout.json\`, with runners \`npm run eval:redteam\` and \`eval:routing\`.
- Fixed the Hausa lost-card misrouting; tightened topic triggers; fixed topics now answer before any model call (D-039).
- Applied the reviewed prompt wording, the \`harmful\` message and the new results wording (D-040).
- Proposal for a lost-card topic: \`docs/proposals/lost-card.md\` (not applied).

**Errors**
- A shell step halved backslashes while editing the topic patterns; the file was restored and the edit redone from a script file.
`);
