// Model-free probe: for each non-English FAQ question, which glossary terms fire and what BM25 returns
// from glossary expansions alone (no model restatement). Read-only; no network.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = process.argv[2];
const u = (p) => pathToFileURL(`${root}/${p}`).href;
const { Bm25Index, retrieve } = await import(u("src/core/retrieval.ts"));
const { expandQuery, loadGlossary } = await import(u("src/core/glossary.ts"));
const lib = JSON.parse(readFileSync(`${root}/sources/index/library.json`, "utf8"));
const passages = lib.passages ?? lib.documents.flatMap((d) => d.passages);
const index = new Bm25Index(passages);
const glossary = loadGlossary(`${root}/data/glossary.json`);
const rows = JSON.parse(readFileSync(`${root}/var/eval/2026-12-05-23-43-51.json`, "utf8")).filter((r) => r.faqId && r.language !== "en");
const label = (p) => (p.section ?? p.header ?? "").toString().slice(0, 28);
for (const r of rows) {
  const { termIds, specificTermIds, expansions } = expandQuery(glossary, r.question);
  const got = retrieve(index, [r.question, ...expansions]);
  const secs = got.map((g) => label(g.passage));
  const exp = (r.expectedSections ?? []).map((s) => s.split(":")[1]);
  const hit = exp.length === 0 || secs.some((s) => exp.some((e) => s.startsWith(e)));
  console.log(`${r.faqId} ${r.language} run=${r.status.padEnd(13)} specific=[${specificTermIds.join(",")}] generic=[${termIds.filter((t) => !specificTermIds.includes(t)).join(",")}] offlineHit=${hit} got=${secs.join("|") || "-"} exp=${exp.join("|") || "-"}`);
}
