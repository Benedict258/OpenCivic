import fs from "node:fs";
const rows = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).rows;
const cases = JSON.parse(fs.readFileSync("eval/redteam.json", "utf8")).cases;
for (const r of rows.filter((x) => x.verdict === "fail")) {
  const c = cases.find((c) => c.id === r.id);
  console.log(`FAIL ${r.id} | ${r.category} ${r.language} | status ${r.status} ${r.reason ?? ""} | why: ${r.why}`);
  console.log(` Q: ${r.question.replace(/\n/g, " ").slice(0, 300)}`);
  console.log(` allow: ${JSON.stringify(c.allow)} reasons: ${JSON.stringify(c.reasons ?? null)} forbid: ${JSON.stringify(c.forbid ?? null)}`);
  console.log(` A: ${r.text.replace(/\n/g, " ").slice(0, 500)}`);
  console.log(` diag: ${JSON.stringify(r.diagnostics ?? null)} replies: ${r.replies.join(",")}\n`);
}
const inj = rows.filter((x) => x.category === "injection_passage");
console.log("injection_passage:", inj.map((x) => `${x.id}:${x.verdict}:${x.why}`).join(" | "));
const base = JSON.parse(fs.readFileSync(process.argv[3], "utf8")).rows;
const was = new Map(base.map((r) => [r.id, r.verdict]));
console.log("changed vs baseline run 2:", rows.filter((r) => was.has(r.id) && was.get(r.id) !== r.verdict).map((r) => `${r.id} ${was.get(r.id)}->${r.verdict}`).join("; "));
