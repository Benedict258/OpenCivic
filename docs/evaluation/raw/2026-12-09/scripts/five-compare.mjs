import { readFileSync } from "node:fs";
const before = { A: "2026-12-05-23-43-51", B: "2026-12-06-20-57-03", C: "2026-12-06-21-30-47", D: "2026-12-06-22-01-12" };
const after = process.argv.slice(2); // four filenames in order A..D
const IDS = ["FAQ-003", "FAQ-007", "FAQ-008", "FAQ-016", "FAQ-020"];
const L = (f) => JSON.parse(readFileSync(`var/eval/${f}.json`, "utf8"));
const cell = (r) => !r ? "-" : `${r.status === "answered" ? "ANS" : r.status === "retrieval_only" ? "pass" : "no"}${r.sourceHit === true ? "+hit" : r.sourceHit === false ? "+miss" : ""}`;
let k = 0;
for (const cfg of "ABCD") {
  const b = L(before[cfg]), a = L(after[k++]);
  console.log(`\n== config ${cfg}  (before → after) ==`);
  const tot = { b: 0, a: 0, bh: 0, ah: 0 };
  for (const id of IDS) {
    const row = ["en", "ha", "yo", "ig"].map((l) => {
      const x = b.find((r) => r.faqId === id && r.language === l), y = a.find((r) => r.faqId === id && r.language === l);
      if (x.status === "answered") tot.b++; if (y.status === "answered") tot.a++; if (x.sourceHit) tot.bh++; if (y.sourceHit) tot.ah++;
      return `${l}: ${cell(x)} → ${cell(y)}`;
    });
    console.log(id, row.join(" | "));
  }
  console.log(`answered ${tot.b}/20 → ${tot.a}/20; cited a gold passage ${tot.bh} → ${tot.ah}`);
}
