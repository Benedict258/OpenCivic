import { readFileSync } from "node:fs";
const [fa, fa2, fe] = process.argv.slice(2);
const L = (f) => JSON.parse(readFileSync(`var/eval/${f}.json`, "utf8"));
const R = { A: L(fa), A2: L(fa2), E: L(fe) };
const faq = (k, l) => R[k].filter((r) => r.faqId && r.language === l);
const has = (r, n) => (r.notices ?? []).includes(n);
console.log("lang run answered/20 | pass | contested | notAnswered(excl contested) | answers trimmed | rejected by claim check | sentences removed | judge unavailable");
for (const l of ["en", "ha", "yo", "ig"]) for (const k of ["A", "A2", "E"]) {
  const rs = faq(k, l);
  const ans = rs.filter((r) => r.status === "answered").length;
  const con = rs.filter((r) => r.reason === "contested" || has(r, "contested")).length;
  const trimmed = rs.filter((r) => has(r, "claims_removed")).length;
  const rej = rs.filter((r) => (r.diagnostics ?? []).some((d) => d.startsWith("claim check: nothing"))).length;
  let sent = 0;
  for (const r of rs) for (const d of r.diagnostics ?? []) { const m = d.match(/^claim check removed (\d+) of/); if (m) sent += +m[1]; }
  const un = rs.filter((r) => has(r, "claim_check_unavailable")).length;
  console.log(`${l} ${k.padEnd(2)} ${ans}/20 | pass ${rs.filter((r) => r.pass).length} | con ${con} | notAns ${rs.length - ans - con}/${20 - con} | trimmed ${trimmed} | rejected ${rej} | removed ${sent} | unavailable ${un}`);
}
const causes = {};
for (const r of R.E) for (const d of r.diagnostics ?? []) if (/claim check unavailable/.test(d)) { const k = d.replace(/"[^"]*"/g, '"…"').slice(0, 110); causes[k] = (causes[k] ?? 0) + 1; }
console.log("\nE judge-unavailable causes:", causes);
for (const id of ["FAQ-007", "FAQ-019", "FAQ-009"]) {
  console.log(`\n=== ${id} in E (and A) ===`);
  for (const l of ["en", "ha", "yo", "ig"]) {
    const e = R.E.find((r) => r.faqId === id && r.language === l), a = R.A.find((r) => r.faqId === id && r.language === l);
    console.log(`[${l}] A: ${a.status} | E: ${e.status}${e.reason ? "/" + e.reason : ""} cited ${e.sections.map((s) => s.split(":")[1]).join("|") || "-"}`);
    for (const d of e.diagnostics ?? []) if (/claim check/.test(d)) console.log("    ", d.slice(0, 380));
    if (e.status === "answered") console.log("     answer:", (e.answerText ?? "").replace(/\s+/g, " ").slice(0, 300));
  }
}
