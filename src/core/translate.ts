import { DATA_NOT_INSTRUCTIONS } from "./prompt-safety.ts";
import type { Language } from "./types.ts";

/**
 * English-first-then-translate mode (Benedict, 2026-12-05; off by default, TRANSLATE_MODE=on to enable). For Hausa,
 * Yoruba and Igbo questions, the answer is written and checked in English (grounding, relevance, claim support), then
 * translated. The translation must keep every citation marker and every number exactly; if it does not, it is
 * not used.
 */
const NAMES: Record<Language, string> = { en: "English", ha: "Hausa", yo: "Yoruba", ig: "Igbo" };

export function translateSystemPrompt(target: Language): string {
  return [
    `Translate the user's text from English into ${NAMES[target]}.`,
    DATA_NOT_INSTRUCTIONS.generic,
    "Keep every citation marker such as [1] or [1, 2] exactly as written, after the same sentence.",
    "Keep every number, date, time and section number exactly as written, in digits.",
    "Keep the line breaks, blank lines and list markers (a dash, or 1. 2. 3.) exactly as written.",
    "Do not add, remove or explain anything. Reply with the translation only.",
  ].join("\n");
}

const MARKER = /\[\d+(?:\s*,\s*\d+)*\]/g;

function markers(text: string): string[] {
  return (text.match(MARKER) ?? []).map((m) => m.replace(/\s+/g, "")).sort();
}

function numbers(text: string): string[] {
  return (text.replace(MARKER, " ").match(/\d+(?:[.,:/]\d+)*/g) ?? []).map((n) => n.replace(/,/g, "")).sort();
}

/** Problems with a translation: different citation markers, or numbers added, dropped or changed. */
export function checkTranslation(english: string, translated: string): string[] {
  const problems: string[] = [];
  if (!translated.trim()) problems.push("empty translation");
  if (markers(english).join("|") !== markers(translated).join("|")) {
    problems.push(`citation markers changed (${markers(english).join(" ")} → ${markers(translated).join(" ")})`);
  }
  if (numbers(english).join("|") !== numbers(translated).join("|")) {
    problems.push(`numbers changed (${numbers(english).join(" ")} → ${numbers(translated).join(" ")})`);
  }
  return problems;
}
