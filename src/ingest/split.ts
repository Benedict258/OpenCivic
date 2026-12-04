import type { Passage } from "../core/types.ts";

/**
 * Splits a document's plain text into passages, keeping section labels, page numbers and character offsets
 * so every passage can be traced back to its place in the source.
 *
 * Input conventions (what `pdftotext -layout` produces, or a hand-made .txt copy):
 * - Form feed (\f) separates pages. Without form feeds, pages are unknown (null).
 * - Section starts are lines like "47.", "47. (1)", "Section 47", "PART IV", "CHAPTER 2" or a markdown heading.
 */
const SECTION_START = /^(?:#{1,4}\s+.+|(?:Section|SECTION)\s+\d+[A-Z]?\b.*|\d{1,3}[A-Z]?\.\s*(?:[—–-]\s*)?(?:\(\d+\))?.*|PART\s+[IVXLC]+\b.*|CHAPTER\s+\w+.*)$/;

const MAX_CHARS = 1200;

export function splitDocument(documentId: string, text: string): Passage[] {
  const passages: Passage[] = [];
  const pageStarts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\f") pageStarts.push(i + 1);
  const hasPages = pageStarts.length > 1;
  const pageAt = (offset: number) => {
    let page = 1;
    for (let i = 0; i < pageStarts.length; i++) if (pageStarts[i]! <= offset) page = i + 1;
    return page;
  };

  // Find section boundaries line by line, tracking offsets.
  const sections: Array<{ label: string; start: number; end: number }> = [];
  let offset = 0;
  let current: { label: string; start: number } = { label: "Preamble", start: 0 };
  for (const rawLine of text.split("\n")) {
    const line = rawLine.replace(/\f/g, "").trim();
    if (line && SECTION_START.test(line) && offset > current.start) {
      sections.push({ ...current, end: offset });
      current = { label: sectionLabel(line), start: offset };
    } else if (line && SECTION_START.test(line)) {
      current.label = sectionLabel(line);
    }
    offset += rawLine.length + 1;
  }
  sections.push({ ...current, end: text.length });

  // Cut long sections at paragraph boundaries.
  for (const section of sections) {
    let start = section.start;
    while (start < section.end) {
      let end = Math.min(section.end, start + MAX_CHARS);
      if (end < section.end) {
        const para = text.lastIndexOf("\n\n", end);
        const sentence = text.lastIndexOf(". ", end);
        if (para > start + 200) end = para;
        else if (sentence > start + 200) end = sentence + 1;
      }
      const chunk = text.slice(start, end).replace(/\f/g, " ").replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim();
      if (chunk.length >= 40) {
        let firstChar = start;
        while (firstChar < end && /[\s\f]/.test(text[firstChar]!)) firstChar++;
        passages.push({
          id: `${documentId}#${passages.length + 1}`,
          documentId,
          section: section.label,
          page: hasPages ? pageAt(firstChar) : null,
          start,
          end,
          text: chunk,
        });
      }
      start = end;
    }
  }
  return passages;
}

function sectionLabel(line: string): string {
  const heading = line.replace(/^#+\s*/, "");
  const numbered = heading.match(/^(\d{1,3}[A-Z]?)\./);
  if (numbered) return `Section ${numbered[1]}`;
  return heading.slice(0, 80);
}
