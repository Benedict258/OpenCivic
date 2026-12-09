import fs from "node:fs";
const edit = (p, from, to) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", eol));
};
fs.appendFileSync("docs/DECISIONS.md", `
## D-042 · Embeddings: hybrid search and a semantic routing stage (both OFF)

**Built.** Passage embeddings (\`gemini-embedding-001\`, 768 dimensions) in a flat file tied to the library version (\`npm run embed\`); reciprocal rank fusion with BM25; keyword search alone if the embedding call fails or times out (4 s). A second routing stage compares a question with example questions per fixed topic (\`data/topic-examples.json\`).

**Retrieval, gold set** (\`npm run eval:retrieval\`; a correct section among the top 4):

| | all | en | ha | yo | ig | correct section first (all) |
|---|---|---|---|---|---|---|
| Keywords | 58/80 | 17/20 | 14/20 | 13/20 | 14/20 | 51/80 |
| Hybrid | 69/80 | 19/20 | 17/20 | 17/20 | 16/20 | 50/80 |

Caveats: the gold set is our own, unreviewed, and the same questions have been used while building; non-English questions were measured without the English restatement that production adds, so the real gain is probably smaller. The full answer evaluation with hybrid on has **not** been run.

**Semantic routing** (\`npm run eval:semantic\`; threshold 0.872 chosen on the tuning set; 96 fresh held-out questions): misses 46/48 and false positives 1/48 both with and without the stage. **No benefit at that threshold.** The held-out set also shows how weak keyword triggers are on new wording. It was not used to lower the threshold.

**Decision.** \`SEMANTIC_ROUTING=off\` (no benefit). \`HYBRID_RETRIEVAL=off\` until the team lead decides: switching it on sends every question that reaches retrieval to Google for embedding, also when N-ATLaS is working, and the privacy text would have to say so.
`);
edit("README.md", "- N-ATLaS is licensed non-commercial", "- **Fixed topics are found by keywords.** On new wording they are usually missed (46 of 48 held-out questions), and those questions are answered by a model from retrieved passages.\n- N-ATLaS is licensed non-commercial");
fs.appendFileSync("docs/PRIVACY.md", "\n## Optional search features (off)\n\nIf `HYBRID_RETRIEVAL` or `SEMANTIC_ROUTING` is switched on, question text that passes the personal-data screen is sent to **Google's Gemini embedding API** (free tier), also when N-ATLaS is working. Both are off. This notice must change before either is switched on.\n");
fs.appendFileSync("Development.md", "\n## 2026-12-08 · B3 embeddings built, both features off (D-042)\n\nHybrid search raised gold-set retrieval from 58 to 69 of 80; the semantic routing stage added nothing on a fresh held-out set. Added `npm run embed`, `eval:retrieval`, `eval:semantic` and an evaluation preload that counts model calls.\n");
