import fs from "node:fs";
const section = [
  "## 4. Staged pages (`sources/staging/`)",
  "",
  "For files made by `npm run sources:fetch`. Nothing is added to the library automatically.",
  "",
  "Reviewer name: __________  Date: __________  Staged file: __________",
  "",
  "- [ ] The URL is the official publisher's page, and the site's terms permit this use.",
  "- [ ] The staged text matches the page as seen in a browser: no missing tables, dates or paragraphs.",
  "- [ ] It is a public page and contains no personal data.",
  "- [ ] What changed compared with the current library copy: __________",
  "- [ ] Fixed answers, calendar dates and glossary entries affected: __________",
  "",
  "To accept: copy the text into `sources/text/` and update `sources/manifest.json` (URL, retrieval date, hash); record the staged file's `sha256` for that URL in `data/source-baseline.json`; run `npm run ingest`, `npm run embed`, `npm test` and the evaluation; commit with the reviewer's name. To reject: delete the staged files and note why.",
];
const path = "docs/reviews/SOURCE_REVIEW_CHECKLIST.md";
const md = fs.readFileSync(path, "utf8");
const eol = md.includes("\r\n") ? "\r\n" : "\n";
fs.writeFileSync(path, md.replace("## Sign-off", () => section.join(eol) + eol + eol + "## Sign-off"));

const gen = "scripts/review-checklist.mjs";
const g = fs.readFileSync(gen, "utf8");
const mark = 'writeFileSync("docs/reviews/SOURCE_REVIEW_CHECKLIST.md"';
fs.writeFileSync(gen, g.replace(mark, () => `// Section 4 goes before the sign-off.\nout.splice(out.findIndex((l) => l.includes("## Sign-off")), 0, ...${JSON.stringify([...section, ""], null, 2)});\n${mark}`));

const status = "src/server/status.ts";
const s = fs.readFileSync(status, "utf8");
fs.writeFileSync(status, s.replace("[^\\n]*limitations[^\\n]*", () => "[^\\n]*(?:limits|limitations)[^\\n]*"));
