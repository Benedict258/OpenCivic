import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadConfig } from "../config.ts";
import { loadGlossary } from "../core/glossary.ts";
import { AnswerService } from "../core/pipeline.ts";
import type { LibraryIndex } from "../core/types.ts";
import { createRouter } from "../models/factory.ts";
import { loadCases, report, runEval } from "./run.ts";

// Usage: npm run eval -- [library.json]
// Uses MODEL_MODE from the environment. Note: every case counts against the N-ATLaS licence cap as one user ("oc_eval").
const config = loadConfig();
const libraryPath = process.argv[2] ?? config.LIBRARY_PATH;
if (!existsSync(libraryPath)) {
  console.error(`No library at ${libraryPath}. Run "npm run ingest" first.`);
  process.exit(1);
}
const library = JSON.parse(readFileSync(libraryPath, "utf8")) as LibraryIndex;
const service = new AnswerService(library, loadGlossary(config.GLOSSARY_PATH), createRouter(config));
const rows = await runEval(service, loadCases("data/synthetic/voter_info_faq_multilingual.csv", "eval/cases.json"));
const date = new Date().toISOString();
mkdirSync("var/eval", { recursive: true });
const stamp = date.slice(0, 19).replace(/[:T]/g, "-");
writeFileSync(`var/eval/${stamp}.json`, JSON.stringify(rows, null, 2));
const md = report(rows, { libraryVersion: library.version, mode: config.MODEL_MODE, date });
writeFileSync(`var/eval/${stamp}.md`, md);
console.log(md);
