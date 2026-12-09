import fs from "node:fs";
const dir = "docs/submission/";
const edits = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const text = new Map();
const eols = new Map();
const load = (f) => {
  if (!text.has(f)) {
    const raw = fs.readFileSync(dir + f, "utf8");
    eols.set(f, raw.includes("\r\n") ? "\r\n" : "\n");
    text.set(f, raw.replaceAll("\r\n", "\n"));
  }
  return text.get(f);
};
let failed = 0;
for (const e of edits) {
  const s = load(e.file);
  if (e.append) {
    text.set(e.file, s.replace(/\n*$/, "\n") + "\n".repeat(0) + e.append);
    continue;
  }
  const n = s.split(e.old).length - 1;
  if (n !== 1) {
    console.error(`${e.file}: anchor found ${n} times: ${e.old.slice(0, 70)}`);
    failed++;
    continue;
  }
  text.set(e.file, s.replace(e.old, () => e.new));
}
if (failed) {
  console.error(`${failed} anchors failed; nothing written`);
  process.exit(1);
}
for (const [f, s] of text) fs.writeFileSync(dir + f, s.replaceAll("\n", eols.get(f)));
console.log("applied", edits.length, "edits to", [...text.keys()].join(", "));
