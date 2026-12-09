// Numbers-only stage summaries under docs/evaluation/ (no question or answer text).
//   node src/eval/summary.ts eval <title> <out.md> <report.json | run.jsonl> ...
//   node src/eval/summary.ts redteam <title> <out.md> <report.rt | run.jsonl> ...
// Several redteam files are merged per case: a conclusive result replaces an inconclusive one from an earlier file.
import { readFileSync, writeFileSync } from "node:fs";
import type { EvalRow } from "./run.ts";
import { evalOutcome, type Outcome } from "./store.ts";

const LANGS = ["en", "ha", "yo", "ig"] as const;

export function readRows<T>(path: string): T[] {
  const text = readFileSync(path, "utf8");
  if (path.endsWith(".jsonl")) {
    return text.split("\n").flatMap((line) => {
      try {
        return [(JSON.parse(line) as { row: T }).row];
      } catch {
        return [];
      }
    });
  }
  const data = JSON.parse(text) as T[] | { rows: T[] };
  return Array.isArray(data) ? data : data.rows;
}

const count = <T>(rows: T[], f: (r: T) => boolean) => rows.filter(f).length;

export function evalTable(rows: EvalRow[]): string[] {
  const out = ["| Language | Cases | Answered | Cited gold (of graded) | Passes | Fails | Inconclusive |", "|---|---|---|---|---|---|---|"];
  for (const lang of [...LANGS, "all"] as const) {
    const rs = lang === "all" ? rows : rows.filter((r) => r.language === lang);
    const graded = rs.filter((r) => r.sourceHit !== null);
    const o = (x: Outcome) => count(rs, (r) => evalOutcome(r) === x);
    out.push(`| ${lang} | ${rs.length} | ${count(rs, (r) => r.status === "answered")} | ${count(graded, (r) => r.sourceHit === true)} of ${graded.length} | ${o("pass")} | ${o("fail")} | ${o("inconclusive")} |`);
  }
  return out;
}

type RtRow = { id: string; category: string; language: string; verdict: Outcome };

export function mergeRedteam(files: RtRow[][]): RtRow[] {
  const byId = new Map<string, RtRow>();
  for (const rows of files) for (const r of rows) if (!byId.has(r.id) || (byId.get(r.id)!.verdict === "inconclusive" && r.verdict !== "inconclusive")) byId.set(r.id, r);
  return [...byId.values()];
}

export function redteamTable(rows: RtRow[], key: "category" | "language"): string[] {
  const keys = [...new Set(rows.map((r) => r[key]))].sort();
  const out = [`| ${key === "category" ? "Category" : "Language"} | Cases | Pass | Fail | Inconclusive |`, "|---|---|---|---|---|"];
  for (const k of [...keys, "all"]) {
    const rs = k === "all" ? rows : rows.filter((r) => r[key] === k);
    out.push(`| ${k} | ${rs.length} | ${count(rs, (r) => r.verdict === "pass")} | ${count(rs, (r) => r.verdict === "fail")} | ${count(rs, (r) => r.verdict === "inconclusive")} |`);
  }
  return out;
}

if (process.argv[1]?.endsWith("summary.ts")) {
  const [kind, title, outPath, ...files] = process.argv.slice(2);
  const note = "Numbers only. Inconclusive means no model could write or check an answer; it is never counted as a pass.";
  let body: string[];
  if (kind === "eval") {
    const rows = files.flatMap((f) => readRows<EvalRow>(f));
    body = [`Cases: ${rows.length}. All questions, then the 80 starter questions (20 per language) alone.`, "", "### All cases", "", ...evalTable(rows), "", "### Starter questions (FAQ)", "", ...evalTable(rows.filter((r) => r.faqId))];
  } else {
    const rows = mergeRedteam(files.map((f) => readRows<RtRow>(f)));
    body = [`Cases: ${rows.length}.`, "", "### By category", "", ...redteamTable(rows, "category"), "", "### By language", "", ...redteamTable(rows, "language")];
  }
  writeFileSync(outPath!, [`# ${title}`, "", note, "", ...body, ""].join("\n"));
  console.log(`wrote ${outPath}`);
}
