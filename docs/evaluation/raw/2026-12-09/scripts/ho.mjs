import { pathToFileURL } from "node:url";
const { runRouting } = await import(pathToFileURL(process.cwd() + "/src/eval/routing.ts"));
const rows = runRouting("eval/routing-holdout.json");
const pos = rows.filter((r) => r.expect), neg = rows.filter((r) => !r.expect);
console.log(process.argv[2], "miss", pos.filter((r) => !r.ok).length + "/" + pos.length, "fp", neg.filter((r) => !r.ok).length + "/" + neg.length);
for (const l of ["en", "ha", "yo", "ig"]) console.log("  ", l, "miss", pos.filter((r) => !r.ok && r.language === l).length, "fp", neg.filter((r) => !r.ok && r.language === l).length);
for (const t of new Set(rows.map((r) => r.topic))) console.log("  ", t, "miss", pos.filter((r) => !r.ok && r.topic === t).length + "/4", "fp", neg.filter((r) => !r.ok && r.topic === t).length + "/4");
