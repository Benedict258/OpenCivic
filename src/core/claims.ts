import type { PromptPassage } from "./compose.ts";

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
  "The PASSAGES are in English. Each numbered SENTENCE may be in English, Hausa, Yoruba or Igbo.",
  "For each SENTENCE, decide whether everything it states is stated in the PASSAGES. Paraphrase and translation are fine.",
  "Mark UNSUPPORTED any sentence that adds a fact, step, requirement, place, document, person, number or advice that the passages do not state.",
  "A sentence that only says the passages do not cover something is SUPPORTED.",
  "Reply with one line per sentence, in order, exactly in this form, and nothing else:",
  "1 SUPPORTED",
  "2 UNSUPPORTED",
].join("\n");

/**
 * Splits an answer into sentences. A sentence ends at . ! ? (plus any citation brackets right after it) followed by
 * whitespace and a capital letter, a bullet or an opening bracket; line breaks also separate sentences.
 * Abbreviations like "a.m." followed by a lowercase word do not split.
 */
export function splitSentences(text: string): string[] {
  return text
    .replace(/\r/g, "")
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.!?](?:\s*\[[^\]]*\])*)\s+(?=[\p{Lu}\-•*(])/u))
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Removes the given sentences from the original text, keeping its line structure (bullets, paragraphs). */
export function removeSentences(text: string, removed: string[]): string {
  let out = text.replace(/\r/g, "");
  for (const s of removed) out = out.replace(s, "");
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
