// Gold-set retrieval hits, keyword only against keyword + embeddings: npm run eval:retrieval. No answer model is called,
// so non-English questions are searched without the English restatement used in production.
import { readFileSync } from "node:fs";
import { loadConfig } from "../config.ts";
import { fuse, GeminiEmbedder, VectorIndex, type EmbeddingFile } from "../core/embeddings.ts";
import { expandQuery, loadGlossary } from "../core/glossary.ts";
import { Bm25Index, DEFAULT_RETRIEVAL, retrieve, type ScoredPassage } from "../core/retrieval.ts";
import { cleanText } from "../core/text.ts";
import type { LibraryIndex } from "../core/types.ts";
import { loadCases } from "./run.ts";

const config = loadConfig();
const library = JSON.parse(readFileSync(config.LIBRARY_PATH, "utf8")) as LibraryIndex;
const glossary = loadGlossary(config.GLOSSARY_PATH);
const embedder = new GeminiEmbedder({ apiKey: config.FALLBACK_API_KEY, model: config.EMBEDDING_MODEL, timeoutMs: 30_000 });
const vectors = new VectorIndex(JSON.parse(readFileSync(config.EMBEDDINGS_PATH, "utf8")) as EmbeddingFile, library.passages, library.version);
const bm25 = new Bm25Index(library.passages);
const cases = loadCases("data/synthetic/voter_info_faq_multilingual.csv", "eval/cases.json", "eval/expected.json").filter((c) => c.faqId && c.expectedSections);

const questions = cases.map((c) => cleanText(c.question, c.language));
const embedded: Float32Array[] = [];
for (let i = 0; i < questions.length; ) {
  try {
    embedded.push(...(await embedder.embed(questions.slice(i, i + 20), "query")));
    i += 20;
    await new Promise((done) => setTimeout(done, 15_000));
  } catch (err) {
    if (!String(err).includes("429")) throw err;
    await new Promise((done) => setTimeout(done, 65_000));
  }
}

const key = (r: ScoredPassage) => `${r.passage.documentId}:${r.passage.section.replace(/ \(.*\)$/, "")}`;
const table: Record<string, Record<string, { n: number; hit: number; top1: number }>> = {};
cases.forEach((c, i) => {
  const keyword = retrieve(bm25, [questions[i]!, ...expandQuery(glossary, questions[i]!).expansions]);
  const variants = {
    keyword,
    hybrid: keyword.length ? fuse(keyword, vectors.search(embedded[i]!, DEFAULT_RETRIEVAL.limit * 2), DEFAULT_RETRIEVAL.limit) : keyword,
    "embeddings only": vectors.search(embedded[i]!, DEFAULT_RETRIEVAL.limit),
  };
  for (const [name, results] of Object.entries(variants)) {
    for (const language of [c.language, "all"]) {
      const cell = ((table[name] ??= {})[language] ??= { n: 0, hit: 0, top1: 0 });
      cell.n++;
      if (results.some((r) => c.expectedSections!.includes(key(r)))) cell.hit++;
      if (results[0] && c.expectedSections!.includes(key(results[0]))) cell.top1++;
    }
  }
});
for (const [name, byLanguage] of Object.entries(table)) {
  console.log(name.padEnd(16), Object.entries(byLanguage).map(([l, c]) => `${l} ${c.hit}/${c.n} (first ${c.top1})`).join("  "));
}
