import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadConfig } from "../config.ts";
import { ContestedTopics } from "../core/contested.ts";
import { embeddingFeatures } from "../core/embedding-setup.ts";
import { loadGlossary } from "../core/glossary.ts";
import { AnswerService } from "../core/pipeline.ts";
import type { LibraryIndex } from "../core/types.ts";
import { createRouter } from "../models/factory.ts";
import { loadCases, report, runEval, type EvalRow } from "./run.ts";
import { RunStore } from "./store.ts";

// Usage: npm run eval -- [library.json]
// Uses MODEL_MODE from the environment. Note: every case counts against the N-ATLaS licence cap as one user ("oc_eval").
const config = loadConfig();
const libraryPath = process.argv[2] ?? config.LIBRARY_PATH;
if (!existsSync(libraryPath)) {
  console.error(`No library at ${libraryPath}. Run "npm run ingest" first.`);
  process.exit(1);
}
const library = JSON.parse(readFileSync(libraryPath, "utf8")) as LibraryIndex;
const router = createRouter(config);
const glossary = loadGlossary(config.GLOSSARY_PATH);
const service = new AnswerService(library, glossary, router, ContestedTopics.load("data/contested.json", glossary, library), {
  claimCheck: config.CLAIM_CHECK !== "off",
    ...embeddingFeatures(config, library),
    mergeGuardRestate: config.MERGE_GUARD_RESTATE === "on",
    answerChecks: config.ANSWER_CHECKS === "on",
    answerChecksExtra: config.ANSWER_CHECKS_EXTRA === "on",
    registrationCheck: config.REGISTRATION_CHECK_EN === "on",
    titleBoost: config.TITLE_BOOST === "on",
  figureCheck: config.FIGURE_CHECK !== "off",
  requestLimitMs: config.REQUEST_LIMIT_MS,
  ...(config.CLAIM_CHECK === "en" ? { claimCheckLanguages: ["en" as const] } : {}),
  translate: config.TRANSLATE_MODE === "on",
  claimJudge: config.CLAIM_JUDGE,
});
console.error(`claim check: ${config.CLAIM_CHECK}, translate mode: ${config.TRANSLATE_MODE}`);
// The gold set describes the real library; it is not used for other libraries (e.g. the test fixture).
const expected = libraryPath === "sources/index/library.json" ? "eval/expected.json" : undefined;
// EVAL_DELAY_MS paces requests to stay within the model provider's rate limits.
const delayMs = Number(process.env.EVAL_DELAY_MS ?? 0);
// EVAL_ONLY_LANG=en runs only the starter-FAQ questions in that language (other groups are skipped).
const onlyLang = process.env.EVAL_ONLY_LANG;
// EVAL_ONLY_FAQ="FAQ-003,FAQ-007" runs only those starter questions (in every language, or in EVAL_ONLY_LANG); other groups are skipped.
const onlyFaq = (process.env.EVAL_ONLY_FAQ ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const allCases = loadCases("data/synthetic/voter_info_faq_multilingual.csv", "eval/cases.json", expected);
const cases = allCases.filter((c) => {
  if (onlyLang && !(c.faqId && c.language === onlyLang)) return false;
  if (onlyFaq.length && !(c.faqId && onlyFaq.includes(c.faqId))) return false;
  return true;
});
// EVAL_RUN=<name>: results are appended to var/eval/runs/<name>.jsonl as each case finishes, and a run that is
// started again with the same name skips the cases already done.
const run = process.env.EVAL_RUN;
const store = run ? new RunStore<EvalRow>(`var/eval/runs/${run}.jsonl`, run) : undefined;
if (store) console.error(`run ${run}: ${store.size} of ${cases.length} cases already done`);
const rows = await runEval(service, cases, {
  delayMs,
  store,
  onProgress: (i, n) => { if (i % 10 === 0 || i === n) console.error(`case ${i}/${n}`); },
});
const date = new Date().toISOString();
const outDir = run ? "var/eval/runs" : "var/eval";
mkdirSync(outDir, { recursive: true });
const stamp = run ?? date.slice(0, 19).replace(/[:T]/g, "-");
if (!run) writeFileSync(`${outDir}/${stamp}.json`, JSON.stringify(rows, null, 2));
const md = report(rows, { libraryVersion: library.version, mode: `${config.MODEL_MODE}; claim check ${config.CLAIM_CHECK}; translate mode ${config.TRANSLATE_MODE}; claim judge ${config.CLAIM_JUDGE}`, date, providers: router.chain.map((p) => p.name).join(" > ") });
writeFileSync(`${outDir}/${stamp}.md`, md);
console.log(md);
