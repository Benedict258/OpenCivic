import { readFileSync } from "node:fs";
const runs = { A: "2026-12-05-23-43-51", B: "2026-12-06-20-57-03", C: "2026-12-06-21-30-47", D: "2026-12-06-22-01-12" };
const data = Object.fromEntries(Object.entries(runs).map(([k, v]) => [k, JSON.parse(readFileSync(`var/eval/${v}.json`, "utf8"))]));
const faq = (k, l) => data[k].filter((r) => r.faqId && r.language === l);
const has = (r, n) => (r.notices ?? []).includes(n);
console.log("lang run answered contested notAnswered(excl contested) | claims_removed claimsRejected claimUnavail | translated translationUnavail | pass");
for (const l of ["en", "ha", "yo", "ig"]) for (const k of "ABCD") {
  const rs = faq(k, l);
  const ans = rs.filter((r) => r.status === "answered").length;
  const con = rs.filter((r) => has(r, "contested") || (r.status === "not_confirmed" && r.reason === "contested")).length;
  const na = rs.length - ans - con;
  const rem = rs.filter((r) => has(r, "claims_removed")).length;
  const cu = rs.filter((r) => has(r, "claim_check_unavailable")).length;
  const tr = rs.filter((r) => has(r, "translated")).length;
  const tu = rs.filter((r) => has(r, "translation_unavailable")).length;
  console.log(`${l} ${k} ${ans}/${rs.length} con=${con} notAns=${na} | rem=${rem} cu=${cu} | tr=${tr} tu=${tu} | pass=${rs.filter((r) => r.pass).length}`);
}
const causes = {};
for (const k of "ABCD") for (const r of data[k]) for (const d of r.diagnostics ?? []) { const key = `${k} ${r.language} ${d.replace(/"[^"]*"/g, '"…"').slice(0, 90)}`; causes[key] = (causes[key] ?? 0) + 1; }
console.log("\nDIAGNOSTICS by run/lang"); for (const [k, v] of Object.entries(causes).sort()) console.log(v, k);
console.log("\nstatus keys sample:", Object.keys(data.D.find((r) => r.faqId) ?? {}).join(","));
