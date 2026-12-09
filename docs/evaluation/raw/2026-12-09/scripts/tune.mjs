import fs from "node:fs";
const p = "data/contested.json";
const raw = fs.readFileSync(p, "utf8");
const d = JSON.parse(raw);
const T = Object.fromEntries(d.topics.map((t) => [t.id, t]));
const r = String.raw;
const add = (id, patterns, exclude) => {
  T[id].triggers.patterns.push(...patterns);
  if (exclude) T[id].triggers.exclude = exclude;
};
add("downloadable-voter-card", [r`\bkwafi\w* (na |ta )?(pvc|katin)`, r`\beda (pvc|kaadi)`, r`\bmbiputa (pvc|kaadi)`]);
const q = T["queue-at-close-of-poll"].triggers.patterns;
q[0] = q[0].replace("2[.:]30", r`2[.:]30(\s?pm)?`);
add("queue-at-close-of-poll", [
  r`\b(close|closes|closed|ends?|over)\b.{0,60}\b(queue|queuing|queueing|in line|on the line)\b`,
  r`\blayi\b.{0,40}\b2[.:]30\b`, r`\b(kare|kurewa)\b.{0,50}\blayi\b`,
  r`\bila\b.{0,40}\b2[.:]30\b`, r`\b(tan|pari)\b.{0,60}\blori ila\b`,
  r`\bahiri\b.{0,40}\b2[.:]30\b`, r`\boge (agwu|gwuru)\b.{0,60}\bahiri\b`,
]);
const f = T["find-polling-unit"].triggers.patterns;
const old = r`\bmo\b.{0,25}\bibudo idibo\b`;
if (!f.includes(old)) throw new Error("pattern to replace not found");
f.splice(f.indexOf(old), 1, r`\b(le|se) mo ibudo idibo\b`);
add("find-polling-unit", [
  r`\b(gano|nemo)\b.{0,40}(rumf|wurin zabe|wajen zabe|polling unit)`,
  r`\ba ina (ne )?zan (yi zabe|kada kuri|jefa kuri)`, r`\bwace rumf\w* zabe\b`,
  r`\bnibo ni (mo|n) (ti )?(maa |yoo |yio )?dibo\b`, r`\bibudo idibo wo ni mo\b`,
  r`\bebee ka m ga-?\s?(atu|tuo) vootu\b`, r`\bchota\b.{0,40}\b(ebe|vootu)`, r`\bkedu ebe (ntuli aka|ituli vootu) m (no|di)\b`,
]);
add("transfer-registration", [
  r`\b(canja|canza|sauya|mayar)\w*\b.{0,30}(rajista|rumfar zabe|wurin zabe)`,
  r`\bgbe iforukosile\b`, r`\byi ibudo idibo (mi )?pada\b`,
  r`\b(ibufe|bufee|igbanwe)\b.{0,20}(ndebanye aha|ebe ntuli aka)`,
], [r`\b(ballot box(es)?|results?|collation|election date)\b`, r`\b(sakamako|akwatunan|ranar zabe|esi idibo|apoti idibo|ojo idibo|nsonaazu|igbe ntuli|ubochi ntuli)`]);
add("voting-hours", [
  r`\bwhen\b.{0,30}\b(voting|polls?) (start|starts|begin|begins|end|ends|close|closes)\b`, r`\b(until|till) what time\b.{0,30}\bvote\b`,
  r`\byaushe ake (fara|bude|rufe) (yin )?(zabe|rumf)`, r`\bkarfe nawa\b.{0,40}\bzabe\b`,
  r`\bnigba wo ni idibo (bere|maa bere|yoo bere|pari)\b`, r`\baago melo\b.{0,40}\bdibo\b`,
  r`\bmgbe ntuli aka na-?\s?(amalite|ebido|akwusi)`, r`\belekere ole\b.{0,50}\bvootu\b`,
], [r`\b(registration|register|campaigns?|collation|office|results?)\b`, r`\b(rajista|kamfen|ofishin|iforukosile|ipolongo|ofiisi|ndebanye aha|mkpoosa|ulo oru)\b`, r`\bafter\b.{0,20}\b(polls?|voting) (close|closes|end|ends)`]);
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
fs.writeFileSync(p, (JSON.stringify(d, null, 2) + "\n").replaceAll("\n", eol));
