import fs from "node:fs";
const p = "docs/submission/GAP_TABLE.md";
const raw = fs.readFileSync(p, "utf8");
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
let s = raw.replaceAll("\r\n", "\n");
const lite =
  "response sizes as the server sends them (uncompressed): a fixed-topic answer is 6.4 KB from `/api/ask` and 1.7 KB from the text-only `/api/lite/ask` (74% less); a passages-only answer 11.7 KB against 0.8 KB; the fixed-answer bundle 10 to 12 KB per language, cacheable for an hour and revalidated with an empty 304; the web app 49 KB (about 18 KB gzipped). The server itself sends no compression; whether Render's front end compresses was not checked. Response times over a slow link were not measured.";
const image =
  "A stand-in check from the committed files passed: the web build, the production install, a layout of exactly the files the Dockerfile copies (35 MB; every `COPY` source present), and the Dockerfile's start command serving `/api/health` with HTTP 200. That is not a container build.";
if (!s.includes("{{LITE}}") || !s.includes("{{IMAGE}}")) throw new Error("markers missing");
s = s.replace("{{LITE}}", () => lite).replace("{{IMAGE}}", () => image);
fs.writeFileSync(p, s.replaceAll("\n", eol));
fs.appendFileSync("Development.md", "\n## 2026-12-09 · Submission drafts brought up to date; image and low-bandwidth checks\n\nModel card, safety note, data sheet, methodology, problem statement and gap table now carry the stored numbers (red-team as run 44 / 2 / 22, corrected 46 / 0 / 22; starter questions before and after with inconclusive counts; the unmeasured passage-injection gap). `data/last-eval.json` feeds `/api/about`. Docker is not installed here: the web build, production install, runtime layout and server start were checked from the committed files instead. Finding: the server sends no compression (gzip would cut responses by roughly 60 to 70%); not changed.\n");
