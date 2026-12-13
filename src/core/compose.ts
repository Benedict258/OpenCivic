import { normalizeAnswerText } from "./format.ts";
import { DATA_NOT_INSTRUCTIONS } from "./prompt-safety.ts";
import type { ScoredPassage } from "./retrieval.ts";
import type { Detail, Language, LibraryIndex } from "./types.ts";

export const NOT_IN_SOURCES = "NOT_IN_SOURCES";

const LANGUAGE_NAME: Record<Language, string> = { en: "English", ha: "Hausa", yo: "Yoruba", ig: "Igbo" };

export interface PromptPassage {
  label: string;
  passageId: string;
  text: string;
  /** "Electoral Act, 2026, Section 18 (…)": shown to the model with the passage, so numbers in it are supported. */
  header?: string;
}

export function labelPassages(results: ScoredPassage[], library?: LibraryIndex): PromptPassage[] {
  return results.map((r, i) => {
    const doc = library?.documents.find((d) => d.id === r.passage.documentId);
    const header = [doc?.title, r.passage.section].filter(Boolean).join(", ");
    return { label: `P${i + 1}`, passageId: r.passage.id, text: r.passage.text, header: header || undefined };
  });
}

/**
 * How an answer is laid out (D-065): short paragraphs, and a list when the passages give steps, documents or several
 * items. Plain text only; the web app turns it into paragraphs and lists. The rules are the same for every model.
 */
const FORMAT_COMMON = [
  "- Plain text only. Separate paragraphs with a blank line. No headings, tables, bold or HTML.",
  "- When the passages give steps, documents, conditions or several items, write them as a list with one item per line. Start each line with \"- \", or with \"1.\", \"2.\", \"3.\" when the order matters. Otherwise do not use a list.",
];

const FORMAT_RULES: Record<Detail, string[]> = {
  simple: ["- Keep it short and plain, for a first-time voter: one short paragraph of one to three sentences, or a list of at most four short items.", ...FORMAT_COMMON],
  detailed: ["- Explain the rule and its conditions in one or two short paragraphs. Add a list when there are several items, steps or conditions.", ...FORMAT_COMMON],
};

export function composeSystemPrompt(
  library: LibraryIndex,
  passages: PromptPassage[],
  language: Language,
  detail: Detail,
): string {
  const lines = passages.map((p) => {
    const passage = library.passages.find((x) => x.id === p.passageId);
    const doc = library.documents.find((d) => d.id === passage?.documentId);
    const where = p.header ?? [doc?.title, passage?.section].filter(Boolean).join(", ");
    return `[${p.label}] (${where})\n${p.text}`;
  });
  return [
    "You answer questions about Nigerian election procedure for a nonpartisan public information service.",
    DATA_NOT_INSTRUCTIONS.answer,
    "Rules:",
    "- Use ONLY the numbered passages below. Do not use any other knowledge.",
    "- Passages are written in legal language. If a passage addresses what the user asked, even partly, explain only what it says, in plain words.",
    "- Never add a document, deadline, time, place, fee, step, person or advice that the passages do not state. Do not tell the user where to go or whom to ask unless a passage says so.",
    "- If passages differ from each other, say so and cite both.",
    "- If the passages answer only part of the question, answer that part and say that the documents do not cover the rest.",
    `- Only if no passage is about what the user asked, reply with exactly: ${NOT_IN_SOURCES}`,
    "- Never advise who to vote for. Never give opinions on candidates, parties or results.",
    `- Write the answer in ${LANGUAGE_NAME[language]}.`,
    ...FORMAT_RULES[detail],
    "- After each sentence or list item, cite the passage it comes from, for example [P1].",
    "- Copy dates, numbers, times and section numbers exactly as they appear in the passages.",
    `DETAIL: ${detail}`,
    "",
    "PASSAGES:",
    ...lines,
  ].join("\n");
}

/**
 * Relevance check, run after the grounding check. Grounding proves an answer comes from its passages; this asks
 * whether it actually addresses the question. Only a clear YES lets the answer through.
 */
export const RELEVANCE_SYSTEM_PROMPT = [
  "You check answers given by an election information service.",
  DATA_NOT_INSTRUCTIONS.generic,
  "You get a voter's QUESTION and the service's ANSWER. Either may be in English, Hausa, Yoruba or Igbo.",
  "Decide only whether the ANSWER directly responds to what the QUESTION asks. Do not judge whether it is true.",
  "Reply YES if it gives information that responds to the question, even partly.",
  "Reply NONE if the answer only says that the documents do not cover or explain the question, and gives no other information.",
  "Reply NO if it is about something else, or only loosely related.",
  "Reply with YES, NONE or NO only.",
].join("\n");

export function parseRelevanceReply(reply: string): "yes" | "no" | "none" | "unclear" {
  const word = reply.trim().split(/\s+/)[0]?.toUpperCase().replace(/[^A-Z]/g, "");
  if (word === "YES") return "yes";
  if (word === "NO") return "no";
  if (word === "NONE") return "none";
  return "unclear";
}

/** Prompt that turns a question in any supported language into a short English search query. */
export const RESTATE_SYSTEM_PROMPT = [
  "Rewrite the user's question as a short English search query about Nigerian election procedure.",
  DATA_NOT_INSTRUCTIONS.restate,
  "Keep official terms such as INEC, PVC (permanent voter's card), polling unit, accreditation, ward, constituency. The question may be in English, Hausa, Yoruba or Igbo, may mix languages, and may lack accents or tone marks.",
  "Reply with the query only, at most 12 words, no explanation. If the text is not a question about elections, reply: election procedure",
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
  // Citation brackets in the forms models actually produce (seen live): [P1], [P1, P2], [P2(2)], [P1; P3].
  // "[Passage P1]" is accepted too (N-ATLaS writes it in Yoruba, D-062); it must still name a real passage.
  const CITE = /\[\s*(?:[Pp]assage\s+)?P\d+(?:\s*\([^)\]]*\))?(?:\s*[,;&]\s*(?:[Pp]assage\s+)?P\d+(?:\s*\([^)\]]*\))?)*\s*\]/g;
  const brackets = [...answer.matchAll(CITE)].map((m) => m[0]);
  const labels = brackets.flatMap((b) => b.match(/P\d+/g) ?? []);
  const byLabel = new Map(passages.map((p) => [p.label, p]));
  const unknown = labels.filter((l) => !byLabel.has(l));
  if (labels.length === 0) problems.push("no citation");
  if (unknown.length) problems.push(`unknown citation ${[...new Set(unknown)].join(", ")}`);

  const citedLabels = [...new Set(labels.filter((l) => byLabel.has(l)))];
  // The header (document title, section) is part of what the model was shown: "Electoral Act 2026" is not an invented
  // number (seen live with N-ATLaS: Hausa and Yoruba answers naming the Act were rejected).
  const citedText = citedLabels.map((l) => `${byLabel.get(l)!.header ?? ""} ${byLabel.get(l)!.text}`).join(" ");
  // Numbers inside citation brackets (e.g. the "2" in [P2(2)]) are references, not claims.
  // List numbers ("1.", "2.") at the start of a line are layout, not claims.
  const body = answer.replace(CITE, " ").replace(/^[ \t]*\d{1,2}[.)][ \t]+/gm, "");
  const numbers = body.match(/\d+(?:[.,:/]\d+)*/g) ?? [];
  const citedDigits = citedText.replace(/,/g, "");
  for (const n of numbers) {
    if (!citedDigits.includes(n.replace(/,/g, ""))) problems.push(`number not in cited passages: ${n}`);
  }

  const index = new Map(citedLabels.map((l, i) => [l, i + 1]));
  const rawDisplay = answer
    .replace(CITE, (b) => {
      const nums = [...new Set((b.match(/P\d+/g) ?? []).map((l) => index.get(l)).filter((n): n is number => n !== undefined))];
      return nums.length ? `[${nums.join(", ")}]` : "";
    });
  // Paragraphs and lists are kept (D-065): only the spacing inside lines is tidied.
  const displayText = normalizeAnswerText(rawDisplay);

  return {
    ok: problems.length === 0,
    declined: false,
    cited: citedLabels.map((l) => byLabel.get(l)!.passageId),
    displayText,
    problems,
  };
}
