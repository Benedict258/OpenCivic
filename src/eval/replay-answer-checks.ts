// Replays the answer-side checks over every stored report, with no model calls: node src/eval/replay-answer-checks.ts
// Prints each distinct answer a check would change, for reading by hand.
import { readdirSync, readFileSync } from "node:fs";
import { readRows } from "./summary.ts";
import { checkAnswer } from "../core/answer-checks.ts";
import type { LibraryIndex } from "../core/types.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8")) as LibraryIndex;
const label = (documentId: string, section: string) => `${documentId}:${section.replace(/ \(.*\)$/, "")}`;
const textOf = new Map<string, string>();
for (const p of library.passages) {
  const key = label(p.documentId, p.section);
  textOf.set(key, `${textOf.get(key) ?? ""} ${p.text}`);
}

type Row = { status: string; language: string; faqId?: string; question: string; answerText?: string; sections: string[] };
const rowsIn = (path: string): Row[] => readRows<Row>(path);
const stored = () => readdirSync("var/eval").filter((f) => f.endsWith(".json")).flatMap((f) => rowsIn(`var/eval/${f}`));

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
  const text = row.answerText.replace(/\[[\d, ]+\]/g, " ");
  const cited = row.sections.map((s) => textOf.get(s) ?? "").join(" ");
  const base = checkAnswer(text, cited, row.question);
  const finding = proposed ? (base ? null : checkAnswer(text, cited, row.question, { registration: true, patterns: true })) : base;
  if (!finding) continue;
  total.changed++;
  total.byCheck[finding.check] = (total.byCheck[finding.check] ?? 0) + 1;
  console.log(`\n--- ${row.language} ${row.faqId ?? ""} ${finding.check} -> ${finding.topic ?? "passages"} [${row.sections.join(", ")}]`);
  console.log(`flagged: ${finding.detail.slice(0, 220)}`);
  if (process.argv.includes("--full")) console.log(row.answerText.replace(/\s+/g, " "));
}
console.log("\ndistinct answered texts, and how many would change:", JSON.stringify(totals));
