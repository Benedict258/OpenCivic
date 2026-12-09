import fs from "node:fs";
const edit = (p, from, to) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", eol));
};
// Replay: with --extra, report only what the proposed patterns add.
const R = "src/eval/replay-answer-checks.ts";
edit(R, "const finding = checkAnswer(", "const check = (extra: boolean) => checkAnswer(");
edit(R, '.join(" "), row.question);\n    if (!finding) continue;', '.join(" "), row.question, extra);\n    const proposed = process.argv.includes("--extra");\n    const finding = proposed ? (check(false) ? null : check(true)) : check(false);\n    if (!finding) continue;');

const P = "src/core/pipeline.ts";
edit(P, "answerChecks?: boolean } = {},", "answerChecks?: boolean; answerChecksExtra?: boolean } = {},");
edit(P, "    this.answerChecks = options.answerChecks ?? true;\n", "    this.answerChecks = options.answerChecks ?? true;\n    this.answerChecksExtra = options.answerChecksExtra ?? false;\n");
edit(P, "  private readonly answerChecks: boolean;\n", "  private readonly answerChecks: boolean;\n  private readonly answerChecksExtra: boolean;\n");
edit(P, '[question, restated].join(" "),', '[question, restated].join(" "),\n        this.answerChecksExtra,');
edit("src/config.ts", "  LIBRARY_PATH: z.string()", '  /** Proposed Yoruba and Igbo patterns and the registration check (D-051). Unreviewed. */\n  ANSWER_CHECKS_EXTRA: z.enum(["on", "off"]).default("off"),\n  LIBRARY_PATH: z.string()');
for (const p of ["src/server/index.ts", "src/eval/cli.ts"]) edit(p, 'answerChecks: config.ANSWER_CHECKS === "on",', 'answerChecks: config.ANSWER_CHECKS === "on",\n    answerChecksExtra: config.ANSWER_CHECKS_EXTRA === "on",');
edit("tests/answer-checks.test.ts", 'describe("answer checks in the pipeline"', `describe("proposed extra patterns (off by default; wording unreviewed, needs native speaker)", () => {
  const extra = (answer: string, question = "Where is information?", cited = "") => checkAnswer(answer, cited, question, true)?.check ?? null;
  it("catches Yoruba and Igbo website claims the first patterns miss", () => {
    const yo = "O le ṣayẹwo eyi lori ayelujara lori oju opo wẹẹbu INEC.";
    expect(checkAnswer(yo, "", "?")).toBeNull();
    expect(extra(yo)).toBe("unsupported_place");
    expect(extra("Gaa na weebụsaịtị INEC.")).toBe("unsupported_place");
    expect(extra(yo, "?", "published on its official website")).toBeNull();
  });
  it("catches wrong ways of checking registration only for that question", () => {
    const wrong = "Find your local election office or polling station.";
    expect(extra(wrong, "How do I check if I am registered to vote?")).toBe("registration_check");
    expect(extra("The documents do not explain how to use a polling station for this.", "Am I registered?")).toBeNull();
    expect(extra("The Presiding Officer is at the polling unit.", "Who runs a polling unit?")).toBeNull();
  });
});

describe("answer checks in the pipeline"`);
