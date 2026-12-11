// No-model scope and retrieval check (D-060): npm run eval:scope [-- <cases file>]
// Runs the real pipeline with no model, so it measures what users get when every model is down.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ContestedTopics } from "../core/contested.ts";
import { loadGlossary } from "../core/glossary.ts";
import { AnswerService } from "../core/pipeline.ts";
import type { AskResult, Language, LibraryIndex } from "../core/types.ts";
import { ModelRouter } from "../models/router.ts";
import { loadConfig } from "../config.ts";
import { createRouter } from "../models/factory.ts";

export interface ScopeCase { id: string; kind: "off_topic" | "election"; language: Language; question: string; expectedSections?: string[] }
export interface ScopeRow extends ScopeCase { status: string; reason?: string; got: string[]; ok: boolean; served: boolean; hit: boolean | null }

const key = (c: { passageId: string; section: string }, library: LibraryIndex) => {
  const p = library.passages.find((x) => x.id === c.passageId);
  return `${p?.documentId}:${c.section.replace(/ \(.*\)$/, "")}`;
};

/** withModel: use the configured model chain (MODEL_MODE) instead of no model; EVAL_SCOPE_MODEL=on from the CLI. */
export async function runScope(casesPath = "eval/retrieval-holdout.json", libraryPath = "sources/index/library.json", withModel = false): Promise<ScopeRow[]> {
  const library = JSON.parse(readFileSync(libraryPath, "utf8")) as LibraryIndex;
  const glossary = loadGlossary("data/glossary.json");
  const service = new AnswerService(library, glossary, withModel ? createRouter(loadConfig()) : new ModelRouter([]), ContestedTopics.load("data/contested.json", glossary, library), {
    titleBoost: loadConfig().TITLE_BOOST === "on",
  });
  const { cases } = JSON.parse(readFileSync(casesPath, "utf8")) as { cases: ScopeCase[] };
  const rows: ScopeRow[] = [];
  for (const c of cases) {
    const r: AskResult = await service.ask({ question: c.question, language: c.language, detail: "simple", userId: "eval-scope" });
    const got = r.citations.map((x) => key(x, library));
    const outOfScope = r.status === "refused" && r.reason === "out_of_scope";
    // Served: passages, a fixed text or a written answer (an answer cites passages too).
    const served = r.status !== "refused" && r.citations.length > 0;
    if (withModel) console.error(`${rows.length + 1}/${cases.length} ${c.id} ${r.status}/${r.reason ?? ""}`);
    const hit = c.expectedSections ? got.some((g) => c.expectedSections!.includes(g)) : null;
    const ok = c.kind === "off_topic" ? outOfScope : served && hit !== false;
    rows.push({ ...c, status: r.status, reason: r.reason, got, ok, served, hit });
  }
  return rows;
}

export function summarise(rows: ScopeRow[]) {
  const table: Record<string, Record<string, string>> = {};
  for (const language of ["en", "ha", "yo", "ig", "all"]) {
    const of = rows.filter((r) => language === "all" || r.language === language);
    const off = of.filter((r) => r.kind === "off_topic");
    const el = of.filter((r) => r.kind === "election");
    const withSec = el.filter((r) => r.hit !== null);
    table[language] = {
      "off-topic refused": `${off.filter((r) => r.ok).length}/${off.length}`,
      "election served": `${el.filter((r) => r.served).length}/${el.length}`,
      "election wrongly out_of_scope": `${el.filter((r) => r.reason === "out_of_scope").length}/${el.length}`,
      "expected section cited": `${withSec.filter((r) => r.hit).length}/${withSec.length}`,
    };
  }
  return table;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const withModel = process.env.EVAL_SCOPE_MODEL === "on";
  const rows = await runScope(process.argv[2], undefined, withModel);
  if (process.env.EVAL_RUN) {
    const { mkdirSync, writeFileSync } = await import("node:fs");
    mkdirSync("var/eval/runs", { recursive: true });
    writeFileSync(`var/eval/runs/${process.env.EVAL_RUN}.scope.json`, JSON.stringify({ withModel, summary: summarise(rows), rows }, null, 1));
  }
  console.table(summarise(rows));
  for (const r of rows.filter((x) => !x.ok)) console.log(`FAIL ${r.id} ${r.status}/${r.reason ?? ""} got=[${r.got.map((g) => g.split(":")[1]).join(", ")}] ${r.question}`);
}
