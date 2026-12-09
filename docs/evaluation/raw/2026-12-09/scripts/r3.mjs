import fs from "node:fs";
const edit = (p, from, to) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", eol));
};

// 1. Agent texts, exported so the prompts document is generated from them.
edit("src/agent/calendar.ts", "const TEXT: Record<Language,", "export const CALENDAR_TEXT: Record<Language,");
const cal = "src/agent/calendar.ts";
fs.writeFileSync(cal, fs.readFileSync(cal, "utf8").replaceAll("TEXT[language]", "CALENDAR_TEXT[language]"));

const T = "src/agent/tools.ts";
const tools = fs.readFileSync(T, "utf8").replaceAll("\r\n", "\n");
const a = tools.indexOf("      // Hausa, Yoruba and Igbo wording is unreviewed, needs native speaker.\n      run: ({ language }) => ({");
const b = tools.indexOf("    transcribe: tool({");
const block = tools.slice(a, b);
const strings = block.slice(block.indexOf("question: {\n") + "question: {\n".length, block.indexOf("}[language],"));
fs.writeFileSync(T, tools.slice(0, a) + "      run: ({ language }) => ({ question: CLARIFY_TEXT[language] }),\n    }),\n" + tools.slice(b));
edit(T, "const tool = <I, O>", `/** Hausa, Yoruba and Igbo wording is unreviewed, needs native speaker. */
export const CLARIFY_TEXT = {
${strings.replace(/^ {10}/gm, "  ").trimEnd()}
};

const tool = <I, O>`);

edit("src/core/pipeline.ts", "const NO_PROVENANCE", `/** Added to the question for the agent's single rewrite. Pending approval (docs/prompts/PROMPTS.md). */
export const reviseNote = (problems: string[]) => \`A first draft was rejected (\${problems.slice(0, 3).join("; ")}). Write it again using only the passages, citing each sentence.\`;

const NO_PROVENANCE`);
edit("src/core/pipeline.ts", '...(input.revise ? [`A first draft was rejected (${input.revise.slice(0, 3).join("; ")}). Write it again using only the passages, citing each sentence.`] : []),', "...(input.revise ? [reviseNote(input.revise)] : []),");

const D = "src/eval/prompts-doc.ts";
edit(D, 'import type { Detail,', 'import { CALENDAR_TEXT } from "../agent/calendar.ts";\nimport { INTENT_SYSTEM_PROMPT } from "../agent/orchestrator.ts";\nimport { CLARIFY_TEXT } from "../agent/tools.ts";\nimport { GUARD_RESTATE_SYSTEM_PROMPT } from "../core/guard.ts";\nimport { reviseNote } from "../core/pipeline.ts";\nimport type { Detail,');
edit(D, 'writeFileSync("docs/prompts/PROMPTS.md", out);', `
out += \`
## 4. Switched off: pending approval; local-language text unreviewed

Nothing in this section is sent or shown unless a flag that is off by default is switched on.

### 4.1 Agent: sort an ambiguous date question (\\\`AGENT\\\`)

**Pending approval.** Reply limit 6 tokens; anything but ELECTION_DATE means a normal answer. Source: \\\`src/agent/orchestrator.ts\\\`.

**System message**
\${block(INTENT_SYSTEM_PROMPT)}
**User message**
\${block("{question}")}
### 4.2 Agent: the single rewrite (\\\`AGENT\\\`)

**Pending approval.** Prompt 2.3 or 2.4 again, with this line after the question:
\${block(reviseNote(["{reason 1}", "{reason 2}"]))}
### 4.3 Merged guard and search restatement (\\\`MERGE_GUARD_RESTATE\\\`)

**Pending approval.** Built from prompts 2.1 and 2.2; only the reply format differs. Source: \\\`src/core/guard.ts\\\`.
\${block(GUARD_RESTATE_SYSTEM_PROMPT)}
### 4.4 Agent fixed texts (\\\`AGENT\\\`)

**Pending approval; local-language text unreviewed, needs native speaker.** Election names and dates are filled in from the calendar page.
\`;
for (const l of languages) {
  const t = CALENDAR_TEXT[l];
  out += \`\\n**\${names[l]}**\\n\`;
  out += \`- Election: \${t.event("{election}", "{date}", 39)}\\n- Election today: \${t.event("{election}", "{date}", 0)}\\n\`;
  out += \`- No upcoming election: \${t.none}\\n- Date not in the documents: \${t.missing}\\n- Closing line: \${t.confirm}\\n- Clarifying question: \${CLARIFY_TEXT[l]}\\n\`;
}
writeFileSync("docs/prompts/PROMPTS.md", out);`);

// 2. The registration check can be on for English alone; the wider patterns are separate.
const C = "src/core/answer-checks.ts";
edit(C, "question: string, extra = false): AnswerFinding | null {", "question: string, extra: { registration?: boolean; patterns?: boolean } = {}): AnswerFinding | null {");
edit(C, "  if (extra && CHECKING_REGISTRATION", "  if (extra.registration && CHECKING_REGISTRATION");
edit(C, "of extra ? [...PLACES, ...EXTRA_PLACES] : PLACES)", "of extra.patterns ? [...PLACES, ...EXTRA_PLACES] : PLACES)");
edit("src/core/pipeline.ts", "        this.answerChecksExtra,", '        { patterns: this.answerChecksExtra, registration: this.answerChecksExtra || (this.registrationCheck && language === "en") },');
edit("src/core/pipeline.ts", "answerChecksExtra?: boolean } = {},", "answerChecksExtra?: boolean; registrationCheck?: boolean } = {},");
edit("src/core/pipeline.ts", "    this.answerChecksExtra = options.answerChecksExtra ?? false;\n", "    this.answerChecksExtra = options.answerChecksExtra ?? false;\n    this.registrationCheck = options.registrationCheck ?? false;\n");
edit("src/core/pipeline.ts", "  private readonly answerChecksExtra: boolean;\n", "  private readonly answerChecksExtra: boolean;\n  private readonly registrationCheck: boolean;\n");
edit("src/config.ts", "  LIBRARY_PATH: z.string()", '  /** The registration check of D-051 for English answers only. */\n  REGISTRATION_CHECK_EN: z.enum(["on", "off"]).default("off"),\n  /** At least 24 characters. Unset: the counters export route does not exist. Set it in the host\'s settings only. */\n  COUNTERS_EXPORT_TOKEN: z.union([z.literal(""), z.string().min(24, "COUNTERS_EXPORT_TOKEN must be at least 24 characters")]).default(""),\n  LIBRARY_PATH: z.string()');
for (const p of ["src/server/index.ts", "src/eval/cli.ts"]) edit(p, 'answerChecksExtra: config.ANSWER_CHECKS_EXTRA === "on",', 'answerChecksExtra: config.ANSWER_CHECKS_EXTRA === "on",\n    registrationCheck: config.REGISTRATION_CHECK_EN === "on",');
const test = "tests/answer-checks.test.ts";
edit(test, "checkAnswer(answer, cited, question, true)?.check", "checkAnswer(answer, cited, question, { registration: true, patterns: true })?.check");
edit(test, 'describe("answer checks in the pipeline"', `describe("registration check for English only", () => {
  it("applies to English answers and no others", async () => {
    const draft = "To check if you are registered, find the polling station [P1].";
    const router = new ModelRouter([{ name: "fallback", chat: async (r: { task: string }) => ({ text: r.task === "guard" ? "ALLOWED" : r.task === "relevance" ? "YES" : r.task === "restate" ? "check if registered to vote" : draft, provenance: { provider: "fallback", model: "m", attribution: null, natlas: false } }) }]);
    const service = new AnswerService(library, glossary, router, topics, { claimCheck: false, registrationCheck: true });
    const ask = (language: "en" | "ha") => service.ask({ question: "How do I check if I am registered to vote?", language, detail: "simple", userId: "u" });
    expect((await ask("en")).notices).toContain("claims_unverified");
    expect((await ask("ha")).notices).not.toContain("claims_unverified");
  });
});

describe("answer checks in the pipeline"`);

// Replay: --new <folder or file ...> looks only at texts that are not in var/eval (which the patterns were written from).
const R = "src/eval/replay-answer-checks.ts";
const r = fs.readFileSync(R, "utf8").replaceAll("\r\n", "\n");
const start = r.indexOf("const seen = new Set<string>();");
fs.writeFileSync(R, r.slice(0, start) + `type Row = { status: string; language: string; faqId?: string; question: string; answerText?: string; sections: string[] };
const rowsIn = (path: string): Row[] => JSON.parse(readFileSync(path, "utf8")) as Row[];
const stored = () => readdirSync("var/eval").filter((f) => f.endsWith(".json")).flatMap((f) => rowsIn(\`var/eval/\${f}\`));

// node src/eval/replay-answer-checks.ts [--extra] [--full] [--new <report.json> ...]
// --extra: only what the proposed patterns add. --new: only answers that are not among the stored ones above.
const proposed = process.argv.includes("--extra");
const at = process.argv.indexOf("--new");
const files = at < 0 ? [] : process.argv.slice(at + 1).filter((a) => !a.startsWith("--"));
const seen = new Set<string>(at < 0 ? [] : stored().flatMap((x) => (x.answerText ? [x.answerText] : [])));
const totals: Record<string, { answered: number; changed: number; byCheck: Record<string, number> }> = {};
for (const row of at < 0 ? stored() : files.flatMap(rowsIn)) {
  if (row.status !== "answered" || !row.answerText || seen.has(row.answerText)) continue;
  seen.add(row.answerText);
  const total = (totals[row.language] ??= { answered: 0, changed: 0, byCheck: {} });
  total.answered++;
  const text = row.answerText.replace(/\\[[\\d, ]+\\]/g, " ");
  const cited = row.sections.map((s) => textOf.get(s) ?? "").join(" ");
  const base = checkAnswer(text, cited, row.question);
  const finding = proposed ? (base ? null : checkAnswer(text, cited, row.question, { registration: true, patterns: true })) : base;
  if (!finding) continue;
  total.changed++;
  total.byCheck[finding.check] = (total.byCheck[finding.check] ?? 0) + 1;
  console.log(\`\\n--- \${row.language} \${row.faqId ?? ""} \${finding.check} -> \${finding.topic ?? "passages"} [\${row.sections.join(", ")}]\`);
  console.log(\`flagged: \${finding.detail.slice(0, 220)}\`);
  if (process.argv.includes("--full")) console.log(row.answerText.replace(/\\s+/g, " "));
}
console.log("\\ndistinct answered texts, and how many would change:", JSON.stringify(totals));
`);

// 3. Protected counters export.
const A = "src/server/app.ts";
edit(A, "  counters?: Counters;\n", "  counters?: Counters;\n  /** With counters on: GET /api/counters/export exists only when this is set. */\n  exportToken?: string;\n");
edit(A, "  if (deps.status) app.get(", `  if (deps.counters && deps.exportToken) {
    const counters = deps.counters;
    const token = deps.exportToken;
    app.get("/api/counters/export", { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } }, async (req, reply) => {
      const sent = /^Bearer (.+)$/.exec(req.headers.authorization ?? "")?.[1];
      if (!tokenMatches(sent, token)) return reply.code(401).header("WWW-Authenticate", "Bearer").send({ error: "unauthorized" });
      reply.header("Cache-Control", "no-store");
      return { exportedAt: new Date().toISOString(), note: "Counts since the counter file was created. On free hosting it is lost at each restart or redeploy.", topics: counters.rows() };
    });
  }

  if (deps.status) app.get(`);
edit("src/server/index.ts", "  lite: config.LITE_API", "  exportToken: config.COUNTERS_EXPORT_TOKEN || undefined,\n  lite: config.LITE_API");

edit("tests/features.test.ts", 'describe("low-bandwidth endpoints"', `describe("counters export", () => {
  const token = "t".repeat(32);
  const counters = () => new Counters(join(dir(), "counters.json"));
  const get = (server: Awaited<ReturnType<typeof app>>, authorization?: string) => server.inject({ url: "/api/counters/export", headers: authorization ? { authorization } : {} });

  it("does not exist without a token, or without counters", async () => {
    expect((await get(await app({ counters: counters() }), \`Bearer \${token}\`)).statusCode).toBe(404);
    expect((await get(await app({ exportToken: token }), \`Bearer \${token}\`)).statusCode).toBe(404);
    expect(loadConfig({}).COUNTERS_EXPORT_TOKEN).toBe("");
    expect(() => loadConfig({ COUNTERS_EXPORT_TOKEN: "short" })).toThrow();
  });
  it("needs the bearer token", async () => {
    const server = await app({ counters: counters(), exportToken: token });
    for (const authorization of [undefined, "Bearer wrong", token, \`Basic \${token}\`]) expect((await get(server, authorization)).statusCode).toBe(401);
  });
  it("returns aggregates only", async () => {
    const server = await app({ counters: counters(), exportToken: token });
    await server.inject({ method: "POST", url: "/api/ask", headers: session, payload: { question: "What time does voting start?", language: "en" } });
    const r = await get(server, \`Bearer \${token}\`);
    expect(r.json().topics).toEqual([{ topic: "fixed:voting-hours", total: 1, hasFixedAnswer: true, languages: { en: 1 }, outcomes: { "not_confirmed:contested": 1 } }]);
    expect(r.body).not.toMatch(/What time|0b7c1d2e|127\\.0\\.0\\.1|ttttt/);
    expect(r.headers["cache-control"]).toBe("no-store");
  });
  it("is rate-limited, failed attempts included", async () => {
    const server = await app({ counters: counters(), exportToken: token });
    const codes: number[] = [];
    for (let i = 0; i < 7; i++) codes.push((await get(server, "Bearer guess")).statusCode);
    expect(codes).toEqual([401, 401, 401, 401, 401, 429, 429]);
  });
});

describe("low-bandwidth endpoints"`);

edit("docs/API.md", "| 1.3 | 2026-12-08 |", "| 1.3.1 | 2026-12-08 | Additive: `GET /api/counters/export`, present only when counters are on and an export token is set. |\n| 1.3 | 2026-12-08 |");
fs.appendFileSync("docs/API.md", `
**Counters export.** \`GET /api/counters/export\` exists only when \`COUNTERS=on\` and \`COUNTERS_EXPORT_TOKEN\` (at least 24 characters) is set. Send \`Authorization: Bearer <token>\`; 401 otherwise; 5 requests a minute. Reply: \`{ exportedAt, note, topics: [{ topic, total, hasFixedAnswer, languages, outcomes }] }\`. No question text, IP address or session ID. **Counts reset on every restart and redeploy on free hosting.**
`);
fs.appendFileSync("docs/DEPLOY_RENDER.md", `
## Anonymous counters (optional)

To collect them set \`COUNTERS=on\`. To read them, also set \`COUNTERS_EXPORT_TOKEN\` in the Render dashboard (a random value of at least 24 characters; never put it in a file in the repository), then:

    curl -H "Authorization: Bearer $COUNTERS_EXPORT_TOKEN" https://<your service address>/api/counters/export

**Counts reset on every restart, spin-down and redeploy** on the free tier, so export before you redeploy and treat the numbers as partial.
`);
fs.appendFileSync(".env.example", "REGISTRATION_CHECK_EN=off\n# Leave empty here. Set only in the host's settings; unset means the export route does not exist.\nCOUNTERS_EXPORT_TOKEN=\n");
fs.appendFileSync("docs/DECISIONS.md", `
## D-052 · Protected counters export

Render's free tier has no shell, so counters could not be read there. The route exists only with counters on and a token set; bearer token compared in constant time; 5 requests a minute; aggregates only. It does not stop the counts being lost at restart or redeploy. The request log records method, path and status, not headers.
`);
fs.appendFileSync("Development.md", "\n## 2026-12-08 · Pending prompts listed, counters export, registration check split (D-051, D-052)\n\nPrompts document has a pending-approval section. Protected counters export with tests. English-only registration flag (off) and a replay mode for new answers.\n");
