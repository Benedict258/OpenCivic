import { similarity, type Embedder } from "./embeddings.ts";

/** Example questions per fixed topic (data/topic-examples.json). */
export type TopicExamples = Record<string, string[]>;

/**
 * Second routing stage (SEMANTIC_ROUTING): the question is compared with example questions for each fixed topic.
 * Only a very close match routes; anything else, and any failure, goes on to normal answering.
 */
export class SemanticTopics {
  private readonly embedder: Embedder;
  private readonly examples: TopicExamples;
  readonly threshold: number;
  private vectors: Promise<Array<{ topic: string; vector: Float32Array }>> | null = null;

  constructor(embedder: Embedder, examples: TopicExamples, threshold: number) {
    this.embedder = embedder;
    this.examples = examples;
    this.threshold = threshold;
  }

  /** Embeds the examples once; a failure is not cached, so a later question tries again. */
  private load() {
    return (this.vectors ??= (async () => {
      const rows = Object.entries(this.examples).flatMap(([topic, list]) => list.map((text) => ({ topic, text })));
      const vectors: Float32Array[] = [];
      for (let i = 0; i < rows.length; i += 50) vectors.push(...(await this.embedder.embed(rows.slice(i, i + 50).map((r) => r.text), "query")));
      return rows.map((r, i) => ({ topic: r.topic, vector: vectors[i]! }));
    })().catch((err) => {
      this.vectors = null;
      throw err;
    }));
  }

  async nearest(question: string): Promise<{ topic: string; score: number } | null> {
    const examples = await this.load();
    const [query] = await this.embedder.embed([question], "query");
    let best: { topic: string; score: number } | null = null;
    for (const e of examples) {
      const score = similarity(query!, e.vector);
      if (!best || score > best.score) best = { topic: e.topic, score };
    }
    return best;
  }

  async match(question: string): Promise<string | null> {
    try {
      const best = await this.nearest(question);
      return best && best.score >= this.threshold ? best.topic : null;
    } catch (err) {
      console.error(`Semantic routing unavailable: ${(err as Error).name}`);
      return null;
    }
  }
}
