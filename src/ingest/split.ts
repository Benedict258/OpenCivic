import type { Passage } from "../core/types.ts";

/**
 * Splits a document's plain text into passages, keeping section labels, page numbers and character offsets
 * so every passage can be traced back to its place in the source.
 *
 * Input conventions (what `pdf.ts`, the OCR script or `pdftotext -layout` produce, or a hand-made .txt copy):
 * - Form feed (\f) separates pages. Without form feeds, pages are unknown (null).
 * Modes:
 * - "numbered": sections start at lines like "47.", "47. —(1)", "Section 47", "PART IV", "CHAPTER 2", or a
 *   markdown heading. After a "FIRST SCHEDULE"-style heading, numbers are labelled as schedule paragraphs.
 * - "headings": only markdown headings ("# Title") start sections.
 * - "pages": each page is its own section ("Page 15"). Used when numbering cannot be read reliably (e.g. OCR of a
 *   scanned document whose paragraph numbers sit in a separate column).
 */
export type SplitMode = "numbered" | "headings" | "pages";

const NUMBERED = /^(?:Section|SECTION)\s+(\d+[A-Z]?)\b|^(\d{1,3}[A-Z]?)\.\s*(?:[—–-]\s*)?(?:\(\d+\))?\s*\S/;
/**
 * Gazette layouts can put a marginal note in front of the number ("Expenditure 4. —(1)", "Conduct at 58. —(1)").
 * Accepted only when the number is the next in sequence, so a cross-reference ("under section 5. A …") is not
 * mistaken for a section start.
 */
const PREFIXED = /^[A-Z][A-Za-z'’,-]*(?:\s+[A-Za-z][A-Za-z'’,-]*){0,3}\s+(\d{1,3}|\d \d{2})\.\s*(?:[—–-]\s*\(1\)|[A-Z])/;
const STRUCTURE = /^(?:PART\s+[IVXLC]+\b.*|CHAPTER\s+\w+.*)$/;
const HEADING = /^#{1,4}\s+(.+)$/;
const SCHEDULE = /^(FIRST|SECOND|THIRD|FOURTH|FIFTH|SIXTH|SEVENTH)\s+SCHEDULE\b/i;

const MAX_CHARS = 1200;

export function splitDocument(documentId: string, text: string, mode: SplitMode = "numbered"): Passage[] {
  const pageStarts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\f") pageStarts.push(i + 1);
  const hasPages = pageStarts.length > 1;
  const pageAt = (offset: number) => {
    let page = 1;
    for (let i = 0; i < pageStarts.length; i++) if (pageStarts[i]! <= offset) page = i + 1;
    return page;
  };

  // 1. Section boundaries, line by line, tracking offsets.
  const sections: Array<{ label: string; start: number; end: number }> = [];
  let current = { label: mode === "pages" ? "Page 1" : "Preamble", start: 0 };
  let schedule: string | null = null;
  let lastNumber = 0;
  const open = (label: string, offset: number) => {
    if (offset > current.start) sections.push({ ...current, end: offset });
    current = { label, start: offset };
  };
  let offset = 0;
  for (const rawLine of text.split("\n")) {
    const line = rawLine.replace(/\f/g, "").trim();
    if (mode === "pages") {
      // Several page breaks can start one line (skipped pages): label by the page of the first real character.
      const breaks = rawLine.match(/^\f+/)?.[0].length ?? 0;
      if (breaks) open(`Page ${pageAt(offset + breaks)}`, offset);
    } else if (line) {
      const heading = line.match(HEADING);
      const scheduleMatch = line.match(SCHEDULE);
      if (heading) open(heading[1]!.slice(0, 80), offset);
      else if (mode === "numbered" && scheduleMatch) {
        schedule = `${capitalise(scheduleMatch[1]!)} Schedule`;
        lastNumber = 0;
        open(schedule, offset);
      } else if (mode === "numbered" && STRUCTURE.test(line)) open(line.slice(0, 80), offset);
      else if (mode === "numbered") {
        const n = line.match(NUMBERED);
        let num = n?.[1] ?? n?.[2];
        if (!num) {
          const p = line.match(PREFIXED);
          const candidate = p?.[1]?.replace(" ", "");
          if (candidate && Number(candidate) === lastNumber + 1) num = candidate;
        }
        if (num) {
          lastNumber = Number.parseInt(num, 10);
          open(schedule ? `${schedule}, paragraph ${num}` : `Section ${num}`, offset);
        }
      }
    }
    offset += rawLine.length + 1;
  }
  sections.push({ ...current, end: text.length });

  // 2. Cut long sections at paragraph or sentence boundaries.
  const passages: Passage[] = [];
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

function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}
