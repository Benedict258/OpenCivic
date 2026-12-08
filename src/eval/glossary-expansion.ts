// Offline alternative to hybrid search: widen glossary expansions once, at build time, using embeddings. No runtime calls.
// Method fixed before measuring: for each non-generic term, the 3 closest passages, then their 5 most distinctive words.
// node --env-file=.env src/eval/glossary-expansion.ts
import { readFileSync } from "node:fs";
import { loadConfig } from "../config.ts";
import { GeminiEmbedder, VectorIndex, type EmbeddingFile } from "../core/embeddings.ts";
import { expandQuery, loadGlossary, type Glossary } from "../core/glossary.ts";
import { Bm25Index, retrieve } from "../core/retrieval.ts";
import { cleanText, tokenize } from "../core/text.ts";
import type { LibraryIndex } from "../core/types.ts";
import { loadCases } from "./run.ts";

const config = loadConfig();
const library = JSON.parse(readFileSync(config.LIBRARY_PATH, "utf8")) as LibraryIndex;
const glossary = loadGlossary(config.GLOSSARY_PATH);
const embedder = new GeminiEmbedder({ apiKey: config.FALLBACK_API_KEY, model: config.EMBEDDING_MODEL, timeoutMs: 30_000 });
const vectors = new VectorIndex(JSON.parse(readFileSync(config.EMBEDDINGS_PATH, "utf8")) as EmbeddingFile, library.passages, library.version);

const documentFrequency = new Map<string, number>();
for (const p of library.passages) for (const t of new Set(tokenize(p.text))) documentFrequency.set(t, (documentFrequency.get(t) ?? 0) + 1);

const specific = glossary.terms.filter((t) => !t.generic);
const termVectors: Float32Array[] = [];
for (let i = 0; i < specific.length; i += 20) {
  termVectors.push(...(await embedder.embed(specific.slice(i, i + 20).map((t) => `${t.en}. ${t.explain_en}`), "query")));
}
const added = new Map<string, string[]>();
specific.forEach((term, i) => {
  const have = new Set(term.expand.flatMap((e) => tokenize(e)));
  const counts = new Map<string, number>();
  for (const r of vectors.search(termVectors[i]!, 3)) for (const t of tokenize(r.passage.text)) counts.set(t, (counts.get(t) ?? 0) + 1);
  const best = [...counts]
    .filter(([t]) => !have.has(t) && t.length > 3 && !/\d/.test(t))
    .map(([t, n]) => [t, n * Math.log(library.passages.length / (documentFrequency.get(t) ?? 1))] as const)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([t]) => t);
  added.set(term.id, best);
});
const widened: Glossary = { ...glossary, terms: glossary.terms.map((t) => ({ ...t, expand: [...t.expand, ...(added.get(t.id) ?? [])] })) };

const bm25 = new Bm25Index(library.passages);
const cases = loadCases("data/synthetic/voter_info_faq_multilingual.csv", "eval/cases.json", "eval/expected.json").filter((c) => c.faqId && c.expectedSections);
for (const [name, g] of [["current glossary", glossary], ["widened glossary", widened]] as const) {
  const cells: Record<string, { n: number; hit: number; top1: number }> = {};
  for (const c of cases) {
    const question = cleanText(c.question, c.language);
    const keys = retrieve(bm25, [question, ...expandQuery(g, question).expansions]).map((r) => `${r.passage.documentId}:${r.passage.section.replace(/ \(.*\)$/, "")}`);
    for (const language of [c.language, "all"]) {
      const cell = (cells[language] ??= { n: 0, hit: 0, top1: 0 });
      cell.n++;
      if (keys.some((k) => c.expectedSections!.includes(k))) cell.hit++;
      if (keys[0] && c.expectedSections!.includes(keys[0])) cell.top1++;
    }
  }
  console.log(name.padEnd(18), Object.entries(cells).map(([l, c]) => `${l} ${c.hit}/${c.n} (first ${c.top1})`).join("  "));
}
console.log("\nexample additions:", [...added].slice(0, 8));
