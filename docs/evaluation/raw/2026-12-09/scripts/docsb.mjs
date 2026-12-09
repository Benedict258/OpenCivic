import fs from "node:fs";
const edit = (p, from, to) => {
  const raw = fs.readFileSync(p, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const s = raw.replaceAll("\r\n", "\n");
  if (!s.includes(from)) throw new Error(`not found in ${p}: ${from.slice(0, 60)}`);
  fs.writeFileSync(p, s.replace(from, () => to).replaceAll("\n", eol));
};
edit("docs/API.md", "| 1.2.8 |", "| 1.3 | 2026-12-08 | Additive, each behind a flag that is off by default: `context` on `/api/ask`, `trace` and reason `clarify` (AGENT); notice `source_changed` (SOURCE_FRESHNESS); `/api/lite/fixed`, `/api/lite/ask` (LITE_API); `/api/status`, `/api/about` (STATUS_API). Always present: `topic` on fixed-text replies. No field, route or status removed or renamed. |\n| 1.2.8 |");
fs.appendFileSync("docs/API.md", `
## 1.3 additions (all off by default)

\`topic\`: on any reply whose text is a fixed topic's, the topic id.

**Agent (\`AGENT=on\`).** \`POST /api/ask\` accepts \`context: { previousQuestion?: string, clarified?: boolean }\`. The client holds it for the session; the server stores nothing. The reply adds \`trace: [{ step, label }]\`: short fixed labels, never model text. Reason \`clarify\` (status \`not_confirmed\`): \`text\` is a question back to the user; send the next question with \`context.clarified: true\` and \`previousQuestion\`. At most one clarifying question. Election dates are answered from the library's calendar page with the days remaining computed in code.

**Notice \`source_changed\`** (\`SOURCE_FRESHNESS=on\`): the official page differs from the reviewed copy. The answer is still from the reviewed copy; show the notice with the citation's URL.

**Low bandwidth (\`LITE_API=on\`).**
- \`GET /api/lite/fixed?language=en|ha|yo|ig\` → \`{ version, libraryVersion, language, answers: [{ topic, title, text, sources: [{ title, section, page, url }] }] }\`, with \`ETag\` and \`Cache-Control: public, max-age=3600\`. Cache it and show it offline; re-request with \`If-None-Match\` (304 when unchanged).
- \`POST /api/lite/ask\`: same body and headers as \`/api/ask\`; reply \`{ answerId, status, reason?, text, sources (at most 3, no passage text), notices }\`.

**\`STATUS_API=on\`.**
- \`GET /api/status\` → \`{ checkedAt, providers: [{ name, model, reachable }] }\`, cached for 5 minutes. "Reachable" means a list or key request succeeded, not that an answer will. No hosts, URLs or keys.
- \`GET /api/about\` → library version, sources, glossary version, default settings, last evaluation (\`null\` until \`data/last-eval.json\` exists) and the README's limitations.
`);
fs.appendFileSync("docs/DECISIONS.md", `
## D-046 · One bounded orchestrator with typed tools (\`AGENT\`, off)

One agent, not several. Order: personal-data screen, rules, follow-up merge, fixed answers, intent by rules (a model only for an ambiguous date question), tools, then the existing answer pipeline with its checks, with at most one rewrite after a failed grounding check; at most 8 steps within the 45 s request limit. Models never decide facts. Not measured by the answer evaluation, so it stays off. The intent prompt and the Hausa, Yoruba and Igbo calendar and clarify wording are new and unreviewed.

## D-047 · Source fetching and freshness (\`SOURCE_FRESHNESS\`, off)

\`npm run sources:fetch\` stages allowlisted official pages after checking robots.txt; a person reviews them; nothing merges itself. Freshness compares the hash of the fetched text with the hash a reviewer recorded (\`data/source-baseline.json\`), not with the library's hash of the raw PDF or HTML, which cannot match fetched text. With no recorded hash the result is "unknown". Live text is never used to answer. Firecrawl has not been run live (no key); its reply shape comes from its documentation, which says nothing about robots.txt, so our tool checks it.

## D-048 · Anonymous counters (\`COUNTERS\`, off)

Counts per (fixed topic or top two cited sections, language, outcome). No question text, IP address or session ID. On Render's free tier the file is lost at each restart or deploy and there is no shell, so \`npm run faq:report\` only helps where the disk and a shell exist.

## D-049 · Low-bandwidth endpoints (\`LITE_API\`, off)

A cacheable bundle of fixed answers and a text-only ask. The interface does not use them yet.

## D-050 · Status and about endpoints (\`STATUS_API\`, off)

Reachability by list or key requests only, cached. Facts are read from repository files.
`);
fs.appendFileSync("docs/PRIVACY.md", "\n## Optional features (off)\n\n- **Counters (`COUNTERS`):** how often each topic, language and outcome occurs. No question text, IP address or session ID.\n- **Follow-up questions (`AGENT`):** the previous question is sent back by your browser with the next one, screened for personal data the same way, and not stored by the server.\n- **Source freshness (`SOURCE_FRESHNESS`):** the server may fetch an official page through Firecrawl. No question text or user data is sent.\n");
edit(".env.example", "", "") ;
fs.appendFileSync(".env.example", "\n# Optional features, all off by default (docs/DECISIONS.md D-046 to D-050)\nAGENT=off\nSOURCE_FRESHNESS=off\nFIRECRAWL_API_KEY=\nCOUNTERS=off\nLITE_API=off\nSTATUS_API=off\n");
fs.appendFileSync("Development.md", "\n## 2026-12-08 · B4 to B8 built, all off by default (D-046 to D-050)\n\nOrchestrator and tools, source staging and freshness, anonymous counters, low-bandwidth and status endpoints; API 1.3. Tests use fakes; no live model or Firecrawl calls. Review checklist regenerated with a section for staged pages.\n");
