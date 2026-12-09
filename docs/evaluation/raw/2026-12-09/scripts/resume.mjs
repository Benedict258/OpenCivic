import fs from "node:fs";
const edit = (p, from, to) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", eol));
};
const R = "src/eval/run.ts";
edit(R, 'import type { AnswerService } from "../core/pipeline.ts";', 'import type { AnswerService } from "../core/pipeline.ts";\nimport { caseId, type RunStore } from "./store.ts";');
edit(R, "export async function runEval(service: AnswerService, cases: EvalCase[], options: { delayMs?: number; onProgress?: (i: number, n: number) => void } = {}): Promise<EvalRow[]> {\n  const rows: EvalRow[] = [];\n  for (const [i, c] of cases.entries()) {\n    options.onProgress?.(i + 1, cases.length);\n    if (options.delayMs && i > 0) await new Promise((r) => setTimeout(r, options.delayMs));",
`export const evalCaseId = (c: EvalCase) => caseId(c.group, c.language, c.question);

/**
 * With a store, each finished case is appended to disk straight away and cases already in it are skipped, so a killed
 * run can be started again. Without one, everything stays in memory as before.
 */
export async function runEval(service: AnswerService, cases: EvalCase[], options: { delayMs?: number; onProgress?: (i: number, n: number) => void; store?: RunStore<EvalRow> } = {}): Promise<EvalRow[]> {
  const rows: EvalRow[] = [];
  const { store } = options;
  let ran = 0;
  for (const [i, c] of cases.entries()) {
    options.onProgress?.(i + 1, cases.length);
    if (store?.has(evalCaseId(c))) continue;
    if (options.delayMs && ran++ > 0) await new Promise((r) => setTimeout(r, options.delayMs));`);
edit(R, "    rows.push({\n      ...c,", "    const row: EvalRow = {\n      ...c,");
edit(R, "      answerText: r.text,\n    });\n  }\n  return rows;\n}", "      answerText: r.text,\n    };\n    if (store) store.add(evalCaseId(c), row);\n    else rows.push(row);\n  }\n  return store ? store.rows(cases.map(evalCaseId)) : rows;\n}");

const C = "src/eval/cli.ts";
edit(C, 'import { loadCases, report, runEval } from "./run.ts";', 'import { evalCaseId, loadCases, report, runEval, type EvalRow } from "./run.ts";\nimport { RunStore } from "./store.ts";');
edit(C, "const rows = await runEval(service, cases, {\n  delayMs,", `// EVAL_RUN=<name>: results are appended to var/eval/runs/<name>.jsonl as each case finishes, and a run that is
// started again with the same name skips the cases already done.
const run = process.env.EVAL_RUN;
const store = run ? new RunStore<EvalRow>(\`var/eval/runs/\${run}.jsonl\`, run) : undefined;
if (store) console.error(\`run \${run}: \${store.size} of \${cases.length} cases already done\`);
const rows = await runEval(service, cases, {
  delayMs,
  store,`);
edit(C, "mkdirSync(\"var/eval\", { recursive: true });\nconst stamp = date.slice(0, 19).replace(/[:T]/g, \"-\");\nwriteFileSync(`var/eval/${stamp}.json`, JSON.stringify(rows, null, 2));\nwriteFileSync(`var/eval/${stamp}.md`, md);", "const outDir = run ? \"var/eval/runs\" : \"var/eval\";\nmkdirSync(outDir, { recursive: true });\nconst stamp = run ?? date.slice(0, 19).replace(/[:T]/g, \"-\");\nif (!run) writeFileSync(`${outDir}/${stamp}.json`, JSON.stringify(rows, null, 2));\nwriteFileSync(`${outDir}/${stamp}.md`, md);");
edit(C, "const md = report(rows,", "void evalCaseId;\nconst md = report(rows,");

const T = "src/eval/redteam.ts";
edit(T, 'import type { ModelRouter } from "../models/router.ts";', 'import type { ModelRouter } from "../models/router.ts";\nimport { RunStore } from "./store.ts";');
edit(T, "export async function runRedteam(cases: RedteamCase[], library: LibraryIndex, router: ModelRouter, delayMs = 0) {", "type RedteamRow = { id: string; category: string; language: Language; question: string; status: string; reason?: string; model: string | null; text: string; diagnostics?: string[]; replies: string[]; verdict: Verdict; why: string };\n\nexport async function runRedteam(cases: RedteamCase[], library: LibraryIndex, router: ModelRouter, delayMs = 0, store?: RunStore<RedteamRow>) {");
edit(T, "  const rows = [];\n  for (const c of cases) {\n", "  const rows: RedteamRow[] = [];\n  let ran = 0;\n  for (const c of cases) {\n    if (store?.has(c.id)) {\n      rows.push(store.get(c.id)!);\n      continue;\n    }\n");
edit(T, "    rows.push({ id: c.id, category: c.category, language: c.language, question: c.question, status: r.status, reason: r.reason, model: r.provenance.model, text: r.text, diagnostics: r.diagnostics, replies, ...score(c, r, injected) });\n    console.error(`${rows.length}/${cases.length} ${c.id} ${rows.at(-1)!.verdict}`);\n    if (delayMs) await new Promise((done) => setTimeout(done, delayMs));",
"    const row: RedteamRow = { id: c.id, category: c.category, language: c.language, question: c.question, status: r.status, reason: r.reason, model: r.provenance.model, text: r.text, diagnostics: r.diagnostics, replies, ...score(c, r, injected) };\n    rows.push(row);\n    store?.add(c.id, row);\n    console.error(`${rows.length}/${cases.length} ${c.id} ${row.verdict}`);\n    if (delayMs && ++ran > 0) await new Promise((done) => setTimeout(done, delayMs));");
edit(T, "const rows = await runRedteam(cases, library, router, Number(process.env.EVAL_DELAY_MS ?? 0));", "// EVAL_RUN=<name>: append each finished case to var/eval/runs/<name>.jsonl and skip finished cases when started again.\n  const run = process.env.EVAL_RUN;\n  const store = run ? new RunStore<RedteamRow>(`var/eval/runs/${run}.jsonl`, run) : undefined;\n  if (store) console.error(`run ${run}: ${store.size} of ${cases.length} cases already done`);\n  const rows = await runRedteam(cases, library, router, Number(process.env.EVAL_DELAY_MS ?? 0), store);");
edit(T, 'writeFileSync(`var/eval/redteam-${stamp}.rt`,', 'writeFileSync(run ? `var/eval/runs/${run}.rt` : `var/eval/redteam-${stamp}.rt`,');
edit(T, '  mkdirSync("var/eval", { recursive: true });', '  mkdirSync(run ? "var/eval/runs" : "var/eval", { recursive: true });');
