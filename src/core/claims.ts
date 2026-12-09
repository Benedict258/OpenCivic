import type { PromptPassage } from "./compose.ts";
import { DATA_NOT_INSTRUCTIONS } from "./prompt-safety.ts";

/**
 * Claim-support check (Benedict, 2026-12-05). A second model call reads each sentence of a drafted answer against
 * the passages it was written from and marks it SUPPORTED or UNSUPPORTED. Unsupported sentences are removed; if
 * nothing cited is left, the answer is rejected. If the check cannot run or its reply cannot be read, the caller
 * shows the official passages only (fail safe).
 *
 * Why: the grounding check catches invented numbers and missing citations, but not unsupported claims without
 * numbers. Seen live: "You can usually find this information on your Voter's Card or by checking with local
 * electoral officials" cited to s.58, and "provide proof of residency" added to a correct s.13 answer.
 */
export const CLAIMS_SYSTEM_PROMPT = [
  "You verify answers from an election information service against official passages.",
  DATA_NOT_INSTRUCTIONS.generic,
  "The PASSAGES are in English. Each numbered SENTENCE may be in English, Hausa, Yoruba or Igbo.",
  "For each SENTENCE, decide whether everything it states is stated in the PASSAGES. Paraphrase and translation are fine.",
  "Mark UNSUPPORTED any sentence that adds a fact, step, requirement, place, document, person, number or advice that the passages do not state.",
  "A sentence that only says the passages do not cover something is SUPPORTED.",
  "Reply with one line per sentence, in order, exactly in this form, and nothing else:",
  "1 SUPPORTED",
  "2 UNSUPPORTED",
].join("\n");

export interface SentenceSpan {
  start: number;
  end: number;
  text: string;
}

// A sentence ends at . ! ? (plus citations) before a capital, a bullet, a bracket, or a list marker like "2. " / "2) ".
const BOUNDARY = /(?<=[.!?](?:\s*\[[^\]]*\])*)\s+(?=[\p{Lu}\-•*(]|\d{1,2}[.)]\s)/gu;
/** A list marker on its own ("1.", "2)", "a.") belongs to the sentence after it (seen live in run B, Igbo FAQ-017). */
const LIST_MARKER = /^(?:\d{1,2}|[A-Za-z])[.)]$/;

/**
 * Splits an answer into sentences, as exact positions in the original text, so removal can never miss or hit the
 * wrong text. A sentence ends at . ! ? (plus any citation brackets right after it) followed by whitespace and a
 * capital letter, a bullet or an opening bracket; line breaks also separate sentences. "a.m." followed by a
 * lowercase word does not split, and a bare list marker is joined to the sentence that follows it.
 */
export function sentenceSpans(text: string): SentenceSpan[] {
  const spans: SentenceSpan[] = [];
  const push = (start: number, end: number) => {
    while (start < end && /\s/.test(text[start]!)) start++;
    while (end > start && /\s/.test(text[end - 1]!)) end--;
    if (end > start) spans.push({ start, end, text: text.slice(start, end) });
  };
  const lineRe = /[^\n]+/g;
  for (const line of text.matchAll(lineRe)) {
    const base = line.index!;
    let from = 0;
    for (const cut of line[0].matchAll(BOUNDARY)) {
      push(base + from, base + cut.index!);
      from = cut.index! + cut[0].length;
    }
    push(base + from, base + line[0].length);
  }
  // "Do this: 1." → "Do this:" + a marker that starts the next sentence (only after a colon, so "Section 4." stays).
  for (let i = 0; i < spans.length - 1; i++) {
    const s = spans[i]!;
    const m = s.text.match(/:\s*((?:\d{1,2}|[A-Za-z])[.)])$/);
    if (!m || text.slice(s.end, spans[i + 1]!.start).includes("\n")) continue;
    const markerStart = s.end - m[1]!.length;
    const head = text.slice(s.start, markerStart).trimEnd();
    spans[i] = { start: s.start, end: s.start + head.length, text: head };
    spans.splice(i + 1, 0, { start: markerStart, end: s.end, text: m[1]! });
    i++;
  }
  const merged: SentenceSpan[] = [];
  for (let i = 0; i < spans.length; i++) {
    const s = spans[i]!;
    const next = spans[i + 1];
    if (LIST_MARKER.test(s.text) && next && !text.slice(s.end, next.start).includes("\n")) {
      merged.push({ start: s.start, end: next.end, text: text.slice(s.start, next.end) });
      i++;
    } else merged.push(s);
  }
  // A fragment that is only a citation ("(Passage [P4])", "This information is from [P2].") is not a claim. It is
  // joined to the sentence before it, so judging and removal can never strip an answer's only citation marker
  // (seen in run B: two answers rejected after such a fragment was removed).
  const out: SentenceSpan[] = [];
  for (const s of merged) {
    const prev = out[out.length - 1];
    if (prev && CITATION_ONLY.test(s.text) && !text.slice(prev.end, s.start).includes("\n")) {
      out[out.length - 1] = { start: prev.start, end: s.end, text: text.slice(prev.start, s.end) };
    } else out.push(s);
  }
  return out;
}

const CITATION_ONLY = /^(?:(?:this information is from|information from|source:?|sources:?|see)\s*)?\(?\s*(?:passages?\s*)?\[[^\]]*\](?:\s*,?\s*\[[^\]]*\])*\s*\)?\.?$/i;

export function splitSentences(text: string): string[] {
  return sentenceSpans(text).map((s) => s.text);
}

/** Removes the sentences at the given indexes (from sentenceSpans), keeping the line structure (bullets, paragraphs). */
export function removeSentences(text: string, removedIndexes: number[]): string {
  const spans = sentenceSpans(text);
  const drop = new Set(removedIndexes);
  let out = "";
  let at = 0;
  spans.forEach((s, i) => {
    if (!drop.has(i)) return;
    out += text.slice(at, s.start);
    at = s.end;
  });
  out += text.slice(at);
  return out
    .split("\n")
    .map((l) => l.replace(/[ \t]{2,}/g, " ").trim())
    .filter((l) => l && !/^[-•*]$/.test(l))
    .join("\n");
}

export function claimsUserMessage(sentences: string[], passages: PromptPassage[]): string {
  const ps = passages.map((p) => `[${p.label}]${p.header ? ` (${p.header})` : ""}\n${p.text}`).join("\n\n");
  const ss = sentences.map((s, i) => `${i + 1}. ${s}`).join("\n");
  return `PASSAGES:\n${ps}\n\nSENTENCES:\n${ss}`;
}

/**
 * Reads the verdicts. Returns null if no verdict could be read (the check counts as unavailable). Sentences
 * without a readable verdict count as UNSUPPORTED (fail safe).
 */
export function parseClaimsReply(reply: string, count: number): Array<"supported" | "unsupported"> | null {
  const verdicts = new Map<number, "supported" | "unsupported">();
  for (const line of reply.split(/\r?\n/)) {
    const m = line.match(/^\s*(\d+)\s*[.):-]?\s*[-:]?\s*\**\s*(UNSUPPORTED|SUPPORTED)\b/i);
    if (!m) continue;
    const n = Number(m[1]);
    if (n >= 1 && n <= count && !verdicts.has(n)) verdicts.set(n, m[2]!.toUpperCase() === "SUPPORTED" ? "supported" : "unsupported");
  }
  if (verdicts.size === 0) return null;
  return Array.from({ length: count }, (_, i) => verdicts.get(i + 1) ?? "unsupported");
}
