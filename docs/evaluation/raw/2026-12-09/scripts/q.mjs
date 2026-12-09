import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = process.argv[2];
const u = (p) => pathToFileURL(`${root}/${p}`).href;
const { Bm25Index, retrieve } = await import(u("src/core/retrieval.ts"));
const { expandQuery, loadGlossary } = await import(u("src/core/glossary.ts"));
const lib = JSON.parse(readFileSync(`${root}/sources/index/library.json`, "utf8"));
const index = new Bm25Index(lib.passages); const glossary = loadGlossary(`${root}/data/glossary.json`);
for (const q of process.argv.slice(3)) { const { expansions } = expandQuery(glossary, q); console.log(q, "=>", retrieve(index, [q, ...expansions]).map((g) => g.passage.section.slice(0, 26)).join(" | ")); }
