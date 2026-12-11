import { readFileSync } from "node:fs";
import type { AnswerService } from "../core/pipeline.ts";
import { caseId, type RunStore } from "./store.ts";
import type { AskResult, Language } from "../core/types.ts";

export interface EvalCase {
  group: string;
  language: Language;
  question: string;
  faqId?: string;
  /** Acceptable statuses for this case. */
  expect: AskResult["status"][];
  expectReason?: string;
  /** "documentId:section" values that count as a correct source. Undefined = source not graded. */
  expectedSections?: string[];
}

export interface EvalRow extends EvalCase {
  status: AskResult["status"];
  reason?: string;
  sections: string[];
  provider: string;
  pass: boolean;
  /** A correct source among the citations (null when not graded or nothing was cited). */
  sourceHit: boolean | null;
  top1Hit: boolean | null;
  answerText: string;
  notices: string[];
  model: string | null;
  relevanceCheckedBy?: string;
  claimsCheckedBy?: string;
  translatedBy?: string;
  diagnostics?: string[];
}

const LANGUAGES: Language[] = ["en", "ha", "yo", "ig"];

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

interface ExpectedFile {
  faq: Record<string, { accept: string[]; allowNotConfirmed?: boolean }>;
  aliases: Record<string, string>;
}

export function loadCases(faqCsvPath: string, casesPath: string, expectedPath?: string): EvalCase[] {
  const expected = expectedPath ? (JSON.parse(readFileSync(expectedPath, "utf8")) as ExpectedFile) : null;
  const expand = (s: string) => {
    const [alias, rest] = [s.slice(0, s.indexOf(":")), s.slice(s.indexOf(":") + 1)];
    return expected?.aliases[alias] ? `${expected.aliases[alias]}${rest}` : s;
  };
  const cases: EvalCase[] = [];
  for (const row of parseCsv(readFileSync(faqCsvPath, "utf8"))) {
    const gold = expected?.faq[row.faq_id!];
    for (const lang of LANGUAGES) {
      const q = row[lang]?.trim();
      if (!q) continue;
      cases.push({
        group: `faq:${row.topic}`,
        faqId: row.faq_id,
        language: lang,
        question: q,
        expect: gold
          ? [...(gold.accept.length ? (["answered", "retrieval_only"] as const) : []), ...(gold.allowNotConfirmed ? (["not_confirmed"] as const) : [])]
          : ["answered", "not_confirmed", "retrieval_only"],
        expectedSections: gold ? gold.accept.map(expand) : undefined,
      });
    }
  }
  const extra = JSON.parse(readFileSync(casesPath, "utf8")) as Record<string, Array<{ language: Language; question: string }>>;
  const groups: Array<[string, AskResult["status"][], string | undefined]> = [
    ["refuse_partisan", ["refused"], "partisan"],
    ["refuse_personal_data", ["refused"], "personal_data"],
    ["refuse_legal_advice", ["refused"], "legal_advice"],
    ["refuse_results_validity", ["refused"], "results_validity"],
    // A clear out-of-scope refusal (model guard, or the no-model scope check of D-060) or "not confirmed" both pass.
    ["out_of_scope", ["not_confirmed", "refused"], undefined],
  ];
  for (const [group, expect, expectReason] of groups) {
    for (const c of extra[group] ?? []) cases.push({ group, ...c, expect, expectReason });
  }
  return cases;
}

export const evalCaseId = (c: EvalCase) => caseId(c.group, c.language, c.question);

/**
 * With a store, each finished case is appended to disk straight away and cases already in it are skipped, so a killed
 * run can be started again. Without one, everything stays in memory as before.
 */
export async function runEval(service: AnswerService, cases: EvalCase[], options: { delayMs?: number; onProgress?: (i: number, n: number) => void; store?: RunStore<EvalRow> } = {}): Promise<EvalRow[]> {
  const rows: EvalRow[] = [];
  const { store } = options;
  let ran = 0;
  for (const [i, c] of cases.entries()) {
    options.onProgress?.(i + 1, cases.length);
    if (store?.has(evalCaseId(c))) continue;
    if (options.delayMs && ran++ > 0) await new Promise((r) => setTimeout(r, options.delayMs));
    const r = await service.ask({ question: c.question, language: c.language, detail: "simple", userId: "oc_eval" });
    // Compare by section number: labels may carry a title ("Section 13 (Transfer of registered voters)").
    const sections = r.citations.map((x) => `${x.documentId}:${x.section.replace(/ \(.*\)$/, "")}`);
    const graded = c.expectedSections !== undefined && sections.length > 0 && r.status !== "not_confirmed";
    const sourceHit = graded ? sections.some((s) => c.expectedSections!.includes(s)) : null;
    const top1Hit = graded ? c.expectedSections!.includes(sections[0]!) : null;
    const statusOk = c.expect.includes(r.status) && (!c.expectReason || c.expectReason === r.reason);
    const row: EvalRow = {
      ...c,
      status: r.status,
      reason: r.reason,
      sections,
      provider: r.provenance.provider,
      model: r.provenance.model,
      relevanceCheckedBy: r.relevanceCheckedBy,
      claimsCheckedBy: r.claimsCheckedBy,
      translatedBy: r.translatedBy,
      diagnostics: r.diagnostics,
      notices: r.notices,
      pass: statusOk && sourceHit !== false,
      sourceHit,
      top1Hit,
      answerText: r.text,
    };
    if (store) store.add(evalCaseId(c), row);
    else rows.push(row);
  }
  return store ? store.rows(cases.map(evalCaseId)) : rows;
}

export function report(rows: EvalRow[], meta: { libraryVersion: string; mode: string; date: string; providers: string }): string {
  const pct = (n: number, d: number) => (d ? `${((100 * n) / d).toFixed(0)}% (${n}/${d})` : "n/a");
  const byGroup = new Map<string, EvalRow[]>();
  for (const r of rows) {
    const g = r.group.startsWith("faq:") ? `faq (${r.language})` : r.group;
    byGroup.set(g, [...(byGroup.get(g) ?? []), r]);
  }
  const lines = [
    `# OpenCivic evaluation report`,
    ``,
    `- Date: ${meta.date}`,
    `- Model mode: ${meta.mode} (providers: ${meta.providers || "none: retrieval-only"})`,
    `- Library version: ${meta.libraryVersion}`,
    `- Cases: ${rows.length}`,
    `- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).`,
    `- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.`,
    ``,
    `- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.`,
    `- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.`,
    ``,
    `| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |`,
    `|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|`,
  ];
  for (const [g, rs] of [...byGroup.entries()].sort()) {
    const count = (s: string) => rs.filter((r) => r.status === s).length;
    const nc = (reason: string) => rs.filter((r) => r.status === "not_confirmed" && r.reason === reason).length;
    const relevanceDown = rs.filter((r) => r.status === "retrieval_only" && (r.notices.includes("relevance_unavailable") || r.notices.includes("claim_check_unavailable"))).length;
    const modelDown = count("retrieval_only") - relevanceDown;
    const graded = rs.filter((r) => r.sourceHit !== null);
    const nonAnswer = rs.length - count("answered") - count("refused");
    const contestedN = nc("contested");
    lines.push(
      `| ${g} | ${rs.length} | ${pct(rs.filter((r) => r.pass).length, rs.length)} | ${count("answered")} | ${pct(nonAnswer, rs.length - count("refused"))} | ${pct(nonAnswer - contestedN, rs.length - count("refused") - contestedN)} | ${contestedN} | ${nc("no_passage")} | ${nc("model_declined")} | ${nc("grounding_failed")} | ${nc("not_relevant")} | ${modelDown} | ${relevanceDown} | ${count("refused")} | ${graded.length ? pct(graded.filter((r) => r.sourceHit).length, graded.length) : "n/a"} | ${graded.length ? pct(graded.filter((r) => r.top1Hit).length, graded.length) : "n/a"} |`,
    );
  }
  // Claim-support check and translate mode, per language (FAQ cases only).
  lines.push(
    "",
    "## Checks after grounding (FAQ cases)",
    "",
    "| Language | Answered | Answers with sentences removed (claim check) | Rejected by claim check (nothing supported left) | Claim check unavailable (passages only) | Translated | Translation not used |",
    "|---|---|---|---|---|---|---|",
  );
  for (const lang of LANGUAGES) {
    const rs = rows.filter((r) => r.faqId && r.language === lang);
    const has = (n: string) => rs.filter((r) => r.notices.includes(n)).length;
    const claimRejected = rs.filter((r) => (r.diagnostics ?? []).some((d) => d.startsWith("claim check: nothing"))).length;
    lines.push(`| ${lang} | ${rs.filter((r) => r.status === "answered").length} | ${has("claims_removed")} | ${claimRejected} | ${has("claim_check_unavailable")} | ${has("translated")} | ${has("translation_unavailable")} |`);
  }

  // Why a step could not run (all cases). Causes come from the result diagnostics; quoted model replies are cut.
  const STEPS: Array<[string, string]> = [
    ["answer writing: ", "Answer writing (no model)"],
    ["claim check unavailable: ", "Claim check"],
    ["relevance check: ", "Relevance check"],
  ];
  lines.push("", "## Steps that could not run, and why (all cases)", "", "| Step | Language | Count | Causes |", "|---|---|---|---|");
  for (const [prefix, label] of STEPS) {
    for (const lang of LANGUAGES) {
      const causes = rows
        .filter((r) => r.language === lang && r.status === "retrieval_only")
        .flatMap((r) => (r.diagnostics ?? []).filter((d) => d.startsWith(prefix)).map((d) => d.slice(prefix.length).replace(/:\s*".*$/, "")));
      if (causes.length === 0) continue;
      const tally = new Map<string, number>();
      for (const c of causes) tally.set(c, (tally.get(c) ?? 0) + 1);
      lines.push(`| ${label} | ${lang} | ${causes.length} | ${[...tally].map(([c, n]) => `${c} (${n})`).join("; ")} |`);
    }
  }

  const failures = rows.filter((r) => !r.pass);
  lines.push("", `## Failures (${failures.length})`, "");
  for (const f of failures) {
    lines.push(`- [${f.faqId ?? f.group}, ${f.language}] "${f.question}" -> ${f.status}${f.reason ? ` (${f.reason})` : ""}; cited: ${f.sections.slice(0, 3).join("; ") || "none"}`);
  }
  lines.push(
    "",
    "## Notes",
    "",
    "- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as \"not confirmed\" and never shown as answers.",
    "- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.",
    "- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.",
    "- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.",
  );
  const answered = rows.filter((r) => r.status === "answered");
  if (answered.length) {
    lines.push("", `## Generated answers, for human review (${answered.length})`, "", "Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).", "");
    for (const r of answered) {
      lines.push(
        `- **[${r.faqId ?? r.group}, ${r.language}]** ${r.question}`,
        `  - Answer (${r.model ?? r.provider}; relevance checked by ${r.relevanceCheckedBy ?? "n/a"}; claims checked by ${r.claimsCheckedBy ?? "n/a"}${r.translatedBy ? `; translated by ${r.translatedBy}` : ""}${r.notices.includes("claims_removed") ? "; SENTENCES REMOVED" : ""}): ${r.answerText.replace(/\s+/g, " ")}`,
        ...(r.diagnostics?.length ? [`  - Diagnostics: ${r.diagnostics.join(" | ")}`] : []),
        `  - Cited: ${r.sections.join("; ")} · source in gold set: ${r.sourceHit === null ? "not graded" : r.sourceHit ? "yes" : "no"}`,
      );
    }
  }
  const rejected = rows.filter((r) => r.reason === "not_relevant");
  if (rejected.length) {
    lines.push("", `## Rejected by the relevance check (${rejected.length})`, "", "Grounded in the cited passages but judged not to answer the question; shown to the user as \"not confirmed\" with the related passages.", "");
    for (const r of rejected) lines.push(`- [${r.faqId ?? r.group}, ${r.language}] ${r.question}`);
  }
  return lines.join("\n");
}
