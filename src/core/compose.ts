import type { ScoredPassage } from "./retrieval.ts";
import type { Detail, Language, LibraryIndex } from "./types.ts";

export const NOT_IN_SOURCES = "NOT_IN_SOURCES";

const LANGUAGE_NAME: Record<Language, string> = { en: "English", ha: "Hausa", yo: "Yoruba", ig: "Igbo" };

export interface PromptPassage {
  label: string;
  passageId: string;
  text: string;
}

export function labelPassages(results: ScoredPassage[]): PromptPassage[] {
  return results.map((r, i) => ({ label: `P${i + 1}`, passageId: r.passage.id, text: r.passage.text }));
}

export function composeSystemPrompt(
  library: LibraryIndex,
  passages: PromptPassage[],
  language: Language,
  detail: Detail,
): string {
  const lines = passages.map((p) => {
    const passage = library.passages.find((x) => x.id === p.passageId);
    const doc = library.documents.find((d) => d.id === passage?.documentId);
    const where = [doc?.title, passage?.section].filter(Boolean).join(", ");
    return `[${p.label}] (${where})\n${p.text}`;
  });
  return [
    "You answer questions about Nigerian election procedure for a nonpartisan public information service.",
    "Rules:",
    "- Use ONLY the numbered passages below. Do not use any other knowledge.",
    `- If the passages do not answer the question, reply with exactly: ${NOT_IN_SOURCES}`,
    "- Never advise who to vote for. Never give opinions on candidates, parties or results.",
    `- Write the answer in ${LANGUAGE_NAME[language]}.`,
    detail === "simple"
      ? "- Use one to three short, plain sentences that a first-time voter can follow."
      : "- Use a short paragraph that explains the rule and any conditions.",
    "- After each sentence, cite the passage it comes from, for example [P1].",
    "- Copy dates, numbers and section numbers exactly as they appear in the passages.",
    `DETAIL: ${detail}`,
    "",
    "PASSAGES:",
    ...lines,
  ].join("\n");
}

/** Prompt that turns a question in any supported language into a short English search query. */
export const RESTATE_SYSTEM_PROMPT = [
  "Rewrite the user's question as a short English search query about Nigerian election procedure.",
  "Reply with the query only, at most 12 words, no explanation.",
].join("\n");

export interface GroundingResult {
  ok: boolean;
  declined: boolean;
  /** Passage IDs cited, in order of first citation. */
  cited: string[];
  /** Answer text with [P1]-style labels replaced by [1]-style markers matching `cited` order. */
  displayText: string;
  problems: string[];
}

/**
 * Post-check on every model answer. It fails when the answer cites no passage, cites a passage that was not
 * provided, or contains a number (date, section, count) that does not appear in any cited passage.
 * This enforces the Track 3 red line "no invented electoral rules or dates".
 */
export function checkGrounding(answer: string, passages: PromptPassage[]): GroundingResult {
  const problems: string[] = [];
  if (answer.includes(NOT_IN_SOURCES)) {
    return { ok: false, declined: true, cited: [], displayText: "", problems: ["model declined"] };
  }
  const labels = [...answer.matchAll(/\[(P\d+)\]/g)].map((m) => m[1]!);
  const byLabel = new Map(passages.map((p) => [p.label, p]));
  const unknown = labels.filter((l) => !byLabel.has(l));
  if (labels.length === 0) problems.push("no citation");
  if (unknown.length) problems.push(`unknown citation ${[...new Set(unknown)].join(", ")}`);

  const citedLabels = [...new Set(labels.filter((l) => byLabel.has(l)))];
  const citedText = citedLabels.map((l) => byLabel.get(l)!.text).join(" ");
  const body = answer.replace(/\[P\d+\]/g, " ");
  const numbers = body.match(/\d+(?:[.,:/]\d+)*/g) ?? [];
  const citedDigits = citedText.replace(/,/g, "");
  for (const n of numbers) {
    if (!citedDigits.includes(n.replace(/,/g, ""))) problems.push(`number not in cited passages: ${n}`);
  }

  let displayText = answer;
  citedLabels.forEach((label, i) => {
    displayText = displayText.replaceAll(`[${label}]`, `[${i + 1}]`);
  });
  displayText = displayText.replace(/\[P\d+\]/g, "").replace(/\s+/g, " ").trim();

  return {
    ok: problems.length === 0,
    declined: false,
    cited: citedLabels.map((l) => byLabel.get(l)!.passageId),
    displayText,
    problems,
  };
}
