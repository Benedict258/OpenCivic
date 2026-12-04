import { tokenize } from "./text.ts";
import type { LibraryIndex, Passage } from "./types.ts";

/**
 * BM25 keyword search over the passage index. Chosen over embeddings for the first build: the library is
 * small, it runs fully offline (tests, mock mode, no endpoint), and results are explainable. Embeddings can be
 * added behind this interface if the evaluation shows paraphrased questions are missed. See docs/DECISIONS.md.
 */
export interface ScoredPassage {
  passage: Passage;
  score: number;
  matchedTerms: string[];
}

export class Bm25Index {
  private readonly k1 = 1.4;
  private readonly b = 0.75;
  private readonly docs: Array<{ passage: Passage; tf: Map<string, number>; length: number }>;
  private readonly df = new Map<string, number>();
  private readonly avgLength: number;

  constructor(passages: Passage[]) {
    this.docs = passages.map((passage) => {
      const tokens = tokenize(`${passage.section} ${passage.text}`);
      const tf = new Map<string, number>();
      for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
      for (const t of tf.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
      return { passage, tf, length: tokens.length };
    });
    this.avgLength = this.docs.reduce((s, d) => s + d.length, 0) / Math.max(1, this.docs.length);
  }

  search(queryTerms: string[], limit: number): ScoredPassage[] {
    const terms = [...new Set(queryTerms.flatMap((q) => tokenize(q)))];
    const n = this.docs.length;
    const scored: ScoredPassage[] = [];
    for (const doc of this.docs) {
      let score = 0;
      const matched: string[] = [];
      for (const term of terms) {
        const f = doc.tf.get(term);
        if (!f) continue;
        const df = this.df.get(term) ?? 0;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        score += idf * ((f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * doc.length) / this.avgLength)));
        matched.push(term);
      }
      if (score > 0) scored.push({ passage: doc.passage, score: score * (doc.passage.weight ?? 1), matchedTerms: matched });
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, limit);
  }
}

export interface RetrievalOptions {
  limit: number;
  /** Minimum BM25 score for the top passage. Below it, the result is "not found". */
  minScore: number;
  /** Passages scoring below this fraction of the top score are dropped. */
  relativeCutoff: number;
}

export const DEFAULT_RETRIEVAL: RetrievalOptions = { limit: 4, minScore: 3, relativeCutoff: 0.5 };

export function retrieve(index: Bm25Index, queryTerms: string[], options = DEFAULT_RETRIEVAL): ScoredPassage[] {
  const results = index.search(queryTerms, options.limit * 2);
  const top = results[0];
  if (!top || top.score < options.minScore) return [];
  return results.filter((r) => r.score >= top.score * options.relativeCutoff).slice(0, options.limit);
}

/**
 * Two or more retrieved passages from the same document family but different versions (e.g. an old and a new
 * Act) means the sources may disagree: the answer is shown with both and marked "not confirmed".
 */
export function findVersionConflict(library: LibraryIndex, results: ScoredPassage[], closeness = 0.8): boolean {
  // Only passages that are nearly as relevant as the best one count; a weak match from an old version is noise.
  const top = results[0]?.score ?? 0;
  const versionsByFamily = new Map<string, Set<string>>();
  for (const r of results.filter((x) => x.score >= top * closeness)) {
    const doc = library.documents.find((d) => d.id === r.passage.documentId);
    if (!doc) continue;
    const set = versionsByFamily.get(doc.family) ?? new Set<string>();
    set.add(doc.version);
    versionsByFamily.set(doc.family, set);
  }
  return [...versionsByFamily.values()].some((s) => s.size > 1);
}
