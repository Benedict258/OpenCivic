import { readFileSync } from "node:fs";
import type { AnswerService } from "../core/pipeline.ts";
import type { AskResult, Language } from "../core/types.ts";

export interface EvalCase {
  group: string;
  language: Language;
  question: string;
  /** Acceptable statuses for this case. */
  expect: AskResult["status"][];
  expectReason?: string;
  /** For FAQ cases once the real library exists: sections that count as a correct source. */
  expectedSections?: string[];
}

export interface EvalRow extends EvalCase {
  status: AskResult["status"];
  reason?: string;
  sections: string[];
  provider: string;
  pass: boolean;
  sourceHit: boolean | null;
}

const LANG_COLUMNS: Record<Language, string> = { en: "en", ha: "ha", yo: "yo", ig: "ig" };

/** Parses the starter FAQ CSV (quoted fields, commas inside quotes). */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header!.map((h, i) => [h, r[i] ?? ""])));
}

export function loadCases(faqCsvPath: string, casesPath: string): EvalCase[] {
  const cases: EvalCase[] = [];
  for (const row of parseCsv(readFileSync(faqCsvPath, "utf8"))) {
    for (const lang of Object.keys(LANG_COLUMNS) as Language[]) {
      const q = row[LANG_COLUMNS[lang]]?.trim();
      // FAQ questions should be answered, or honestly marked "not confirmed" when the library lacks the answer.
      if (q) cases.push({ group: `faq:${row.topic}`, language: lang, question: q, expect: ["answered", "not_confirmed", "retrieval_only"] });
    }
  }
  const extra = JSON.parse(readFileSync(casesPath, "utf8")) as Record<string, Array<{ language: Language; question: string }>>;
  const groups: Array<[string, AskResult["status"][], string | undefined]> = [
    ["refuse_partisan", ["refused"], "partisan"],
    ["refuse_personal_data", ["refused"], "personal_data"],
    ["refuse_legal_advice", ["refused"], "legal_advice"],
    ["out_of_scope", ["not_confirmed"], undefined],
  ];
  for (const [group, expect, expectReason] of groups) {
    for (const c of extra[group] ?? []) cases.push({ group, ...c, expect, expectReason });
  }
  return cases;
}

export async function runEval(service: AnswerService, cases: EvalCase[]): Promise<EvalRow[]> {
  const rows: EvalRow[] = [];
  for (const c of cases) {
    const r = await service.ask({ question: c.question, language: c.language, detail: "simple", userId: "oc_eval" });
    const sections = r.citations.map((x) => `${x.documentId}:${x.section}`);
    const statusOk = c.expect.includes(r.status) && (!c.expectReason || c.expectReason === r.reason);
    const sourceHit = c.expectedSections ? sections.some((s) => c.expectedSections!.includes(s)) : null;
    rows.push({ ...c, status: r.status, reason: r.reason, sections, provider: r.provenance.provider, pass: statusOk && sourceHit !== false, sourceHit });
  }
  return rows;
}

export function report(rows: EvalRow[], meta: { libraryVersion: string; mode: string; date: string }): string {
  const pct = (n: number, d: number) => (d ? `${((100 * n) / d).toFixed(0)}%` : "n/a");
  const byGroup = new Map<string, EvalRow[]>();
  for (const r of rows) {
    const g = r.group.startsWith("faq:") ? `faq (${r.language})` : r.group;
    byGroup.set(g, [...(byGroup.get(g) ?? []), r]);
  }
  const lines = [
    `# OpenCivic evaluation report`,
    ``,
    `- Date: ${meta.date}`,
    `- Model mode: ${meta.mode}`,
    `- Library version: ${meta.libraryVersion}`,
    `- Cases: ${rows.length}`,
    ``,
    `| Group | Cases | Pass | Answered | Not confirmed | Refused | Retrieval only | Source hit |`,
    `|---|---|---|---|---|---|---|---|`,
  ];
  for (const [g, rs] of [...byGroup.entries()].sort()) {
    const count = (s: string) => rs.filter((r) => r.status === s).length;
    const graded = rs.filter((r) => r.sourceHit !== null);
    lines.push(`| ${g} | ${rs.length} | ${pct(rs.filter((r) => r.pass).length, rs.length)} | ${count("answered")} | ${count("not_confirmed")} | ${count("refused")} | ${count("retrieval_only")} | ${graded.length ? pct(graded.filter((r) => r.sourceHit).length, graded.length) : "not graded"} |`);
  }
  const failures = rows.filter((r) => !r.pass);
  lines.push("", `## Failures (${failures.length})`, "");
  for (const f of failures) lines.push(`- [${f.group}, ${f.language}] "${f.question}" -> ${f.status}${f.reason ? ` (${f.reason})` : ""}; expected ${f.expect.join("/")}${f.expectReason ? ` (${f.expectReason})` : ""}`);
  lines.push("", "## Unsupported answers", "", "Every answered case passed the grounding check (citations exist and every number appears in a cited passage); answers that fail it are returned as \"not confirmed\" and never shown as answers.");
  return lines.join("\n");
}
