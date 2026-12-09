import fs from "node:fs";
const seen = new Set();
const rows = [];
for (const f of fs.readdirSync("var/eval").filter((x) => x.endsWith(".json"))) {
  for (const r of JSON.parse(fs.readFileSync("var/eval/" + f))) {
    if (r.status !== "answered" || !r.answerText || seen.has(r.answerText)) continue;
    seen.add(r.answerText);
    rows.push(r);
  }
}
const [lang, ids, max] = process.argv.slice(2);
const count = {};
for (const r of rows.filter((r) => r.language === lang)) count[r.faqId] = (count[r.faqId] ?? 0) + 1;
console.log(lang, "distinct answers per question:", JSON.stringify(count));
for (const id of ids.split(",")) {
  for (const r of rows.filter((r) => r.language === lang && r.faqId === id).slice(0, Number(max))) {
    console.log(`\n## ${id} [${r.sections.map((s) => s.replace("electoral-act-2026:", "A ").replace("inec-regulations-guidelines-2026:", "G ").replace(/ \(.*\)/, "")).join(", ")}]`);
    console.log(r.answerText.replace(/\s+/g, " ").slice(0, 600));
  }
}
