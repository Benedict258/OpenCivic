import fs from "node:fs";
const edit = (p, from, to) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", eol));
};
const P = "src/core/pipeline.ts";
edit(P, "mergeGuardRestate?: boolean } = {},", "mergeGuardRestate?: boolean; answerChecks?: boolean } = {},");
edit(P, "    this.mergeGuardRestate = options.mergeGuardRestate ?? false;\n", "    this.mergeGuardRestate = options.mergeGuardRestate ?? false;\n    this.answerChecks = options.answerChecks ?? true;\n");
edit(P, "  private readonly mergeGuardRestate: boolean;\n", "  private readonly mergeGuardRestate: boolean;\n  private readonly answerChecks: boolean;\n");
edit(P, "    // 5b. Deterministic figure check", `    // 5a. Known failure patterns in a drafted answer (D-044): replaced by the fixed topic text, or by the passages.
    if (this.answerChecks) {
      const cited = new Set(grounding.cited);
      const finding = checkAnswer(
        grounding.displayText.replace(/\\[\\s*\\d+(?:\\s*,\\s*\\d+)*\\s*\\]/g, " "),
        passages.filter((q) => cited.has(q.passageId)).map((q) => q.text).join(" "),
        \`\${question}\\n\${restated}\`,
      );
      if (finding) {
        const fixed = finding.topic ? this.contested?.byId(finding.topic) : null;
        const diagnostics = [\`answer check \${finding.check}: \${finding.detail.slice(0, 120)}\`];
        if (fixed) {
          return { ...base, status: "not_confirmed", reason: "contested", text: fixed.topic.message[language], citations: this.cite(fixed.passages.map((p) => p.id)), provenance: NO_PROVENANCE, notices: [...notices, ...(fixed.topic.kind === "fixed" ? [] : ["contested"])], diagnostics };
        }
        const passagesOnly = this.retrievalOnly(base, results, providerNotices, false);
        return { ...passagesOnly, notices: [...passagesOnly.notices, "claims_unverified"], diagnostics };
      }
    }

    // 5b. Deterministic figure check`);
edit(P, 'import { checkFigures } from "./figures.ts";', 'import { checkAnswer } from "./answer-checks.ts";\nimport { checkFigures } from "./figures.ts";');

edit("src/config.ts", "  LIBRARY_PATH: z.string()", '  /** Code checks for known wrong claims in drafted answers (D-044). */\n  ANSWER_CHECKS: z.enum(["on", "off"]).default("on"),\n  LIBRARY_PATH: z.string()');
for (const p of ["src/server/index.ts", "src/eval/cli.ts"]) edit(p, 'mergeGuardRestate: config.MERGE_GUARD_RESTATE === "on",', 'mergeGuardRestate: config.MERGE_GUARD_RESTATE === "on",\n    answerChecks: config.ANSWER_CHECKS === "on",');

fs.writeFileSync("tests/answer-checks.test.ts", `import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkAnswer } from "../src/core/answer-checks.ts";
import { ContestedTopics } from "../src/core/contested.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { ModelRouter } from "../src/models/router.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));
const glossary = loadGlossary("data/glossary.json");
const topics = ContestedTopics.load("data/contested.json", glossary, library);
const check = (answer: string, cited = "", question = "How do I find my polling unit?") => checkAnswer(answer, cited, question)?.check ?? null;

describe("answer checks", () => {
  it("catches invented ways to find a polling unit, only for polling-unit questions", () => {
    const answer = "To find your polling unit, check where you registered. You can find this on your Voter's Card or by asking local electoral officials.";
    expect(check(answer)).toBe("polling_unit_lookup");
    expect(check("The documents do not say how to find your polling unit on your voter's card.")).toBeNull();
    expect(check(answer, "electoral officials office", "Am I registered?")).toBeNull();
  });
  it("catches extra documents for a transfer, not documents for registration", () => {
    expect(check("To transfer your registration, provide proof of residency and your voter's card.", "", "Can I transfer?")).toBe("transfer_documents");
    expect(check("To transfer your registration, attach a copy of your voter's card.", "", "Can I transfer?")).toBeNull();
    expect(check("To register, bring your passport.", "", "How do I register?")).toBeNull();
  });
  it("catches wrong opening and closing times and accepts the documented ones", () => {
    expect(check("Polling units open at 8:00 AM and close at 8:30 AM.")).toBe("voting_hours");
    expect(check("Voting opens at 8:30am and closes at 2:30pm.")).toBeNull();
  });
  it("catches an office or website no cited passage names", () => {
    expect(check("Visit your local INEC office.", "The Commission shall keep a register.", "How do I register?")).toBe("unsupported_place");
    expect(check("Apply at the electoral office.", "apply in person to the electoral officer", "How do I apply?")).toBeNull();
    expect(check("See the INEC website.", "published on its official website", "Where is the list?")).toBeNull();
  });
});

describe("answer checks in the pipeline", () => {
  const model = (answer: string) =>
    new ModelRouter([{ name: "fallback", chat: async (r: { task: string }) => ({ text: r.task === "guard" ? "ALLOWED" : r.task === "relevance" ? "YES" : answer, provenance: { provider: "fallback", model: "m", attribution: null, natlas: false } }) }]);
  const ask = (answer: string, options = {}) =>
    new AnswerService(library, glossary, model(answer), topics, options).ask({ question: "Who can observe an election at a polling unit?", language: "en", detail: "simple", userId: "u" });

  it("shows passages with a notice when no fixed text matches", async () => {
    const r = await ask("Observers register at the police station [1].");
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("claims_unverified");
  });
  it("replaces wrong hours with the fixed hours text", async () => {
    const r = await ask("Voting opens at 10:00am and closes at 6:00pm [1].");
    expect(r.reason).toBe("contested");
    expect(r.text).toBe(topics.byId("voting-hours")!.topic.message.en);
  });
  it("can be switched off", async () => {
    const r = await ask("Observers register at the police station [1].", { answerChecks: false, figureCheck: false });
    expect(r.status).toBe("answered");
  });
});
`);

fs.appendFileSync("docs/DECISIONS.md", `
## D-044 · Answer-side checks for known wrong claims (ON)

Question-side routing is not tuned further (D-042). Instead a drafted answer is checked in code, before the figure and relevance checks:

| Pattern | Result |
|---|---|
| A way to find a polling unit the sources do not give (card, officials, website, NIN), for polling-unit questions | fixed polling-unit text |
| Extra documents for a registration transfer ("proof of residency") | fixed transfer text |
| An opening time other than 8:00/8:30am, or a closing time other than 2:30pm | fixed voting-hours text |
| An office, police station, website or phone line that no cited passage names | official passages, notice \`claims_unverified\` |

**Replay** of every stored report, no model calls (\`node src/eval/replay-answer-checks.ts\`): 18 of 402 distinct answered texts change.

| | en | ha | yo | ig |
|---|---|---|---|---|
| Distinct answers | 110 | 99 | 94 | 99 |
| Changed | 8 | 5 | 0 | 5 |
| Of those, wrong on our reading | 8 | 5 | 0 | 4 |
| Mostly supported (one added line) | 0 | 0 | 0 | 1 |

**Limits.** The patterns were built from failures in these same reports, and two faults found in the first replay were fixed against it, so these figures show few false alarms on known text and say nothing about how many new errors are caught. The judgement is ours; no native speaker has reviewed it. No Yoruba answer was flagged, which may mean the Yoruba patterns miss. Some wrong "am I registered?" answers that send people to an office or polling station still pass.
`);
edit("README.md", "- **Fixed topics are found by keywords.** On new wording they are usually missed (46 of 48 held-out questions), and those questions are answered by a model from retrieved passages.", "- **Fixed topics only catch wording close to what they were tuned on.** On 48 unseen rewordings (12 per language) they missed 46: English 12/12, Hausa 12/12, Yoruba 12/12, Igbo 10/12. Unseen wording goes to the model, protected by the answer-side checks (grounding, figures, known wrong claims, relevance), which catch some errors, not all.");
edit("docs/API.md", "| 1.2.7 |", "| 1.2.8 | 2026-12-08 | Additive: new notice `claims_unverified`; a drafted answer with a known wrong claim may be replaced by a fixed topic reply. No field, route or status removed or renamed. |\n| 1.2.7 |");
edit("docs/API.md", "| `figures_unverified` |", "| `claims_unverified` | A drafted answer named an office, website or phone line that no cited passage names, so only passages are shown (`status: retrieval_only`) | Same as `relevance_unavailable` |\n| `figures_unverified` |");
fs.appendFileSync("Development.md", "\n## 2026-12-08 · Answer-side checks (D-044)\n\nAdded `src/core/answer-checks.ts` (on by default) with tests and an offline replay. README states how often fixed topics miss unseen wording.\n");
