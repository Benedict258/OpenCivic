import { normalizeText } from "@openatlas/sdk";
import type { Language } from "./types.ts";

/** Repairs broken Nigerian-language characters (OpenAtlas SDK, local, no request) and tidies whitespace. */
export function cleanText(text: string, language: Language): string {
  const repaired = language === "en" ? text : normalizeText(text, { language });
  return repaired.replace(/\s+/g, " ").trim();
}

/** Lowercase and strip diacritics/tone marks so rules and keyword search match regardless of spelling. */
export function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[ɓ]/g, "b")
    .replace(/[ɗ]/g, "d")
    .replace(/[ƙ]/g, "k")
    .replace(/[ƴ]/g, "y")
    .replace(/[’‘`]/g, "'");
}

const STOPWORDS = new Set(
  (
    "a an the and or of to in on for is are was were be been do does did can could i my me we you your it its this that " +
    "with by at as from how what when where which who whom why will would should shall may if not no yes there their " +
    "they them have has had am so than then also any all about into over under"
  ).split(" "),
);

export function tokenize(text: string): string[] {
  return fold(text)
    .split(/[^\p{L}\p{N}']+/u)
    .map((t) => t.replace(/^'+|'+$/g, ""))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}
