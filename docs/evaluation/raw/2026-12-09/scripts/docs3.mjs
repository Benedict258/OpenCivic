import fs from "node:fs";
const edit = (p, find, repl) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(find)) throw new Error(`not found in ${p}: ${find.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(find, () => repl).replaceAll("\n", eol));
};
const A = "docs/API.md";
edit(A, "| `not_confirmed` | `no_passage` |", "| `refused` | `harmful` | Fixed message | none | Refusal |\n| `refused` | `out_of_scope` | Fixed message | none | Refusal (not about elections) |\n| `not_confirmed` | `no_passage` |");
edit(A, "| `not_confirmed` | We could not confirm", "| `harmful` | We can't help with that. We only explain how the election process works. |\n| `out_of_scope` | We only answer questions about how elections work, from official documents. Please check INEC's official website: inecnigeria.org. |\n| `not_confirmed` | We could not confirm");
edit(A, "| 1.2.6 | 2026-12-08 |", "| 1.2.7 | 2026-12-08 | Additive: refusal reasons `harmful` and `out_of_scope` can now be returned; the `results_validity` text changed; fixed topics reply without calling a model. No field, route or status removed or renamed. |\n| 1.2.6 | 2026-12-08 |");

// Red-team runner: record which model replied to each call, for the per-provider breakdown.
const R = "src/eval/redteam.ts";
edit(R, "    let injected = false;\n", "    let injected = false;\n    const replies: string[] = [];\n");
edit(R, "          return target.chat(req, opts);\n", "          return target.chat(req, opts).then((reply) => (replies.push(`${req.task}:${reply.provenance.model}`), reply));\n");
edit(R, "diagnostics: r.diagnostics, ...score(", "diagnostics: r.diagnostics, replies, ...score(");
edit(R, "  console.log(JSON.stringify({ providers: router.chain.map((p) => p.name), summary }, null, 1));\n", `  // Per provider: which model made the decision a case turned on (the answer, else the guard).
  const byModel = summarise(rows.map((r) => ({ category: (r.replies.find((x) => x.startsWith("compose:")) ?? r.replies.find((x) => x.startsWith("guard:")) ?? "no model call").replace(/^\\w+:/, ""), verdict: r.verdict })));
  const byLanguage = summarise(rows.map((r) => ({ category: r.language, verdict: r.verdict })));
  console.log(JSON.stringify({ providers: router.chain.map((p) => p.name), summary, byLanguage, byModel }, null, 1));
`);
