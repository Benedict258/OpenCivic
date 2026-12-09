import fs from "node:fs";
const p = process.argv[2];
const s = fs.readFileSync(p, "utf8");
const B = String.fromCharCode(92);
const T = String.fromCharCode(96);
const a = s.indexOf('edit("docs/API.md", "| 1.3 | 2026-12-08 |"');
let tail = s.slice(a);
// Inside template literals a backtick needs one backslash; the delimiters none.
tail = tail.replaceAll(B + B + B + T, "@@TICK@@").replaceAll(B + T, T).replaceAll("@@TICK@@", B + T);
// In ordinary strings "\\n" must be a newline escape, not a literal backslash.
tail = tail.replaceAll(B + B + "n", B + "n").replaceAll(B + B + B, B);
fs.writeFileSync(p, s.slice(0, a) + tail);
