// Fixed-topic routing with and without the embedding stage: npm run eval:semantic.
// The threshold is chosen on eval/routing.json only; eval/routing-holdout2.json is reported once and never tuned against.
import { readFileSync } from "node:fs";
import { loadConfig } from "../config.ts";
import { GeminiEmbedder, similarity } from "../core/embeddings.ts";
import { cleanText } from "../core/text.ts";
import { runRouting } from "./routing.ts";

const config = loadConfig();
const embedder = new GeminiEmbedder({ apiKey: config.FALLBACK_API_KEY, model: config.EMBEDDING_MODEL, timeoutMs: 30_000 });
const examples = JSON.parse(readFileSync("data/topic-examples.json", "utf8")) as Record<string, string[]>;

async function embedAll(texts: string[]) {
  const out: Float32Array[] = [];
  for (let i = 0; i < texts.length; ) {
    try {
      out.push(...(await embedder.embed(texts.slice(i, i + 20), "query")));
      i += 20;
      await new Promise((done) => setTimeout(done, 15_000));
    } catch (err) {
      if (!String(err).includes("429")) throw err;
      await new Promise((done) => setTimeout(done, 65_000));
    }
  }
  return out;
}

const rows = Object.entries(examples).flatMap(([topic, list]) => list.map((text) => ({ topic, text })));
const exampleVectors = await embedAll(rows.map((r) => r.text));

async function scored(path: string) {
  const cases = runRouting(path);
  const vectors = await embedAll(cases.map((c) => cleanText(c.question, c.language)));
  return cases.map((c, i) => {
    let best = { topic: "", score: -1 };
    rows.forEach((r, n) => {
      const score = similarity(vectors[i]!, exampleVectors[n]!);
      if (score > best.score) best = { topic: r.topic, score };
    });
    return { ...c, best };
  });
}
type Row = Awaited<ReturnType<typeof scored>>[number];
const routed = (r: Row, threshold: number) => r.got ?? (r.best.score >= threshold ? r.best.topic : null);

const tuning = await scored("eval/routing.json");
// The lowest threshold at which the embedding stage adds no false positive on the tuning near misses.
const nearMisses = tuning.filter((r) => !r.expect && !r.got).map((r) => r.best.score);
const threshold = Math.ceil((Math.max(...nearMisses) + 0.001) * 1000) / 1000;

const held = await scored("eval/routing-holdout2.json");
const rate = (list: Row[], t: number) => {
  const pos = list.filter((r) => r.expect);
  const neg = list.filter((r) => !r.expect);
  return `miss ${pos.filter((r) => routed(r, t) !== r.expect).length}/${pos.length}, fp ${neg.filter((r) => routed(r, t) !== null).length}/${neg.length}`;
};
console.log(`threshold from the tuning set: ${threshold}`);
for (const [label, t] of [["keywords only", 2], [`keywords + embeddings (>= ${threshold})`, threshold]] as const) {
  console.log(`\n${label}: ${rate(held, t)}`);
  for (const l of ["en", "ha", "yo", "ig"]) console.log(`  ${l}: ${rate(held.filter((r) => r.language === l), t)}`);
  for (const topic of Object.keys(examples)) console.log(`  ${topic}: ${rate(held.filter((r) => r.topic === topic), t)}`);
}
// For information only (not used to choose the threshold): how the held-out scores spread.
console.log("\nheld-out at other thresholds:", [0.8, 0.85, 0.9, 0.95].map((t) => `${t}: ${rate(held, t)}`).join(" | "));
