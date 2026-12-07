// Offline replay of stored evaluation outputs (var/eval/*.json) through the deterministic figure check.
// No model calls. Cited passages are approximated by all passages of the cited sections (a slightly permissive
// stand-in: the stored reports keep section names, not passage ids), so the drop counts are a lower bound.
import { readdirSync, readFileSync } from "node:fs";
import { amountMentions, checkFigures, timeMentions } from "../core/figures.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8")) as { passages: Array<{ documentId: string; section: string; text: string }> };
const files = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync("var/eval").filter((f) => f.endsWith(".json")).map((f) => `var/eval/${f}`);

const textOf = (sections: string[]) => {
  const parts: string[] = [];
  for (const s of sections) {
    const i = s.indexOf(":");
    const doc = s.slice(0, i);
    const sec = s.slice(i + 1);
    for (const p of library.passages) if (p.documentId === doc && (p.section === sec || p.section.startsWith(sec + " "))) parts.push(p.text);
  }
  return parts.join(" ");
};

const rows: Array<{ file: string; lang: string; faq: string; q: string; problems: string[]; answer: string }> = [];
let answered = 0;
let withFigures = 0;
const supportedFigures: string[] = [];
const byLang: Record<string, { answered: number; dropped: number }> = {};
for (const f of files) {
  const data = JSON.parse(readFileSync(f, "utf8")) as Array<{ status: string; language: string; faqId?: string; question: string; sections: string[]; answerText?: string }>;
  for (const c of (Array.isArray(data) ? data : Object.values(data)) as typeof data) {
    if (c.status !== "answered" || !c.answerText) continue;
    answered++;
    const l = (byLang[c.language] ??= { answered: 0, dropped: 0 });
    l.answered++;
    const body = c.answerText.replace(/\[\s*\d+(?:\s*,\s*\d+)*\s*\]/g, " ");
    const r = checkFigures(body, textOf(c.sections));
    if (timeMentions(body).length || amountMentions(body).length) {
      withFigures++;
      if (r.ok) supportedFigures.push(`${c.language} ${c.faqId ?? ""}: ${[...timeMentions(body).map((x) => `${x.role} ${x.text}`), ...amountMentions(body).map((x) => x.text)].join(", ")}`);
    }
    if (!r.ok) {
      l.dropped++;
      rows.push({ file: f.split("/").pop()!, lang: c.language, faq: c.faqId ?? "", q: c.question, problems: r.problems, answer: c.answerText });
    }
  }
}
console.log(JSON.stringify({ files: files.length, answered, withTimeOrAmount: withFigures, dropped: rows.length, byLang }, null, 1));
console.log("kept, with a time or amount:\n " + supportedFigures.join("\n "));
for (const r of rows) console.log(`\n[${r.file}] ${r.lang} ${r.faq} :: ${r.q}\n  problems: ${r.problems.join(" | ")}\n  answer: ${r.answer.slice(0, 400)}`);
