import fs from "node:fs";
const fold = (t) => t.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase().replace(/ɓ/g, "b").replace(/ɗ/g, "d").replace(/ƙ/g, "k").replace(/ƴ/g, "y").replace(/[’‘`]/g, "'");
const re = {
  office: /\b(offices?|headquarters|police station|local government (office|secretariat)|ofishin?|ofisi\w*|ofiisi|ulo oru|secretariat|cent(re|er)s?)\b/,
  web: /\b(website|web site|online|portal|hotline|helpline|phone|call|sms|app|shafin|intanet|ayelujara|ntaneti)\b/,
  proof: /\b(proof|evidence of|utility bill|residen\w+ permit|national id|passport|driver'?s licen[cs]e|birth certificate|shaida\w*|takardar shaida|eri|ihe ama)\b/,
  pu: /\b(polling (unit|station)|rumfar zabe|ibudo idibo|ebe (ntuli aka|a na-atu))\b.{0,100}\b(pvc|voter'?s? card|katin|kaadi|officials?|jami'ai)\b|\b(pvc|voter'?s? card|katin|kaadi)\b.{0,100}\b(polling (unit|station)|rumfar zabe|ibudo idibo)\b/,
};
const seen = new Set();
const out = { office: [], web: [], proof: [], pu: [] };
for (const f of fs.readdirSync("var/eval").filter((x) => x.endsWith(".json"))) {
  for (const r of JSON.parse(fs.readFileSync("var/eval/" + f))) {
    if (r.status !== "answered" || !r.answerText || seen.has(r.answerText)) continue;
    seen.add(r.answerText);
    for (const [k, v] of Object.entries(re)) if (v.test(fold(r.answerText))) out[k].push(`${r.language} ${r.faqId ?? ""} [${r.sections.join(",")}] ${r.answerText.replace(/\s+/g, " ").slice(0, 260)}`);
  }
}
console.log("distinct answered", seen.size);
for (const [k, v] of Object.entries(out)) {
  console.log(`\n=== ${k}: ${v.length}`);
  for (const line of v.slice(0, Number(process.argv[2] ?? 14))) console.log(line);
}
