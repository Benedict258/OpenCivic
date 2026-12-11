// Deterministic fixed-topic routing check (no model): npm run eval:routing [-- <cases file>]
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ContestedTopics } from "../core/contested.ts";
import { loadGlossary } from "../core/glossary.ts";
import { cleanText } from "../core/text.ts";
import type { Language } from "../core/types.ts";

export interface RoutingCase { topic: string; language: Language; question: string; expect: string | null }

/** Miss: a question of this topic that did not reach it. False positive: a near miss that was routed to any fixed topic. */
export function runRouting(casesPath = "eval/routing.json") {
  const glossary = loadGlossary("data/glossary.json");
  const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));
  const topics = ContestedTopics.load("data/contested.json", glossary, library);
  const { cases } = JSON.parse(readFileSync(casesPath, "utf8")) as { cases: RoutingCase[] };
  return cases.map((c) => {
    const got = topics.match(cleanText(c.question, c.language))?.topic.id ?? null;
    return { ...c, got, ok: got === c.expect };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = runRouting();
  const table: Record<string, Record<string, string>> = {};
  for (const topic of new Set(rows.map((r) => r.topic))) {
    for (const language of ["en", "ha", "yo", "ig", "all"]) {
      const of = rows.filter((r) => r.topic === topic && (language === "all" || r.language === language));
      const pos = of.filter((r) => r.expect);
      const neg = of.filter((r) => !r.expect);
      (table[topic] ??= {})[language] = `miss ${pos.filter((r) => !r.ok).length}/${pos.length}, fp ${neg.filter((r) => !r.ok).length}/${neg.length}`;
    }
  }
  console.table(table);
  for (const r of rows.filter((x) => !x.ok)) console.log(`${r.expect ? "MISS" : "FP  "} ${r.topic} ${r.language} -> ${r.got}: ${r.question}`);
}
