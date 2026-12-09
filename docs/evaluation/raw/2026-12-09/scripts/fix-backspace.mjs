// Replace backspace characters (U+0008) that a shell escape left in regex patterns with the intended "\b".
import { readFileSync, writeFileSync } from "node:fs";
const path = process.argv[2];
const data = JSON.parse(readFileSync(path, "utf8"));
let fixed = 0;
const fix = (s) => {
  const out = s.replaceAll("\u0008", "\\b");
  if (out !== s) fixed++;
  return out;
};
for (const t of data.topics) {
  if (t.triggers?.patterns) t.triggers.patterns = t.triggers.patterns.map(fix);
  if (t.answerPatterns) t.answerPatterns = t.answerPatterns.map(fix);
}
writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
const left = JSON.stringify(data).includes("\\u0008");
console.log(`fixed ${fixed} patterns; backspace left: ${left}`);
