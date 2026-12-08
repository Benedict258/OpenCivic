// Replays the answer-side checks over every stored report, with no model calls: node src/eval/replay-answer-checks.ts
// Prints each distinct answer a check would change, for reading by hand.
import { readdirSync, readFileSync } from "node:fs";
import { checkAnswer } from "../core/answer-checks.ts";
import type { LibraryIndex } from "../core/types.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8")) as LibraryIndex;
const label = (documentId: string, section: string) => `${documentId}:${section.replace(/ \(.*\)$/, "")}`;
const textOf = new Map<string, string>();
for (const p of library.passages) {
  const key = label(p.documentId, p.section);
  textOf.set(key, `${textOf.get(key) ?? ""} ${p.text}`);
}

const seen = new Set<string>();
const totals: Record<string, { answered: number; changed: number }> = {};
for (const file of readdirSync("var/eval").filter((f) => f.endsWith(".json"))) {
  for (const row of JSON.parse(readFileSync(`var/eval/${file}`, "utf8")) as Array<{ status: string; language: string; faqId?: string; question: string; answerText?: string; sections: string[] }>) {
    if (row.status !== "answered" || !row.answerText || seen.has(row.answerText)) continue;
    seen.add(row.answerText);
    const total = (totals[row.language] ??= { answered: 0, changed: 0 });
    total.answered++;
    const check = (extra: boolean) => checkAnswer(row.answerText!.replace(/\[[\d, ]+\]/g, " "), row.sections.map((s) => textOf.get(s) ?? "").join(" "), row.question, extra);
    const proposed = process.argv.includes("--extra");
    const finding = proposed ? (check(false) ? null : check(true)) : check(false);
    if (!finding) continue;
    total.changed++;
    console.log(`\n--- ${row.language} ${row.faqId ?? ""} ${finding.check} -> ${finding.topic ?? "passages"} [${row.sections.join(", ")}]`);
    console.log(`flagged: ${finding.detail.slice(0, 220)}`);
    if (process.argv.includes("--full")) console.log(row.answerText.replace(/\s+/g, " "));
  }
}
console.log("\ndistinct answered texts, and how many would change:", totals);
