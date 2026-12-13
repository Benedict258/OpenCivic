/**
 * Structured answer text (D-065). Answers are plain text in a tiny markdown subset:
 *   - paragraphs separated by a blank line;
 *   - bullet lines starting with "- " (the fixed topics use "• ");
 *   - numbered lines starting with "1.", "2.";
 *   - **bold**;
 *   - citation markers such as [1] or [1, 2] (written by the grounding check from the model's [P1]).
 * Nothing else is interpreted. Raw HTML is never rendered: the web app builds elements from the blocks below and
 * text nodes are escaped by the renderer. The same helpers clean text for speech and for the code checks.
 */

export type Inline = { kind: "text" | "bold" | "cite"; text: string };
export type Block = { type: "p"; inline: Inline[] } | { type: "ul" | "ol"; start?: number; items: Inline[][] };

const BULLET = /^[ \t]*[-*•][ \t]+(\S.*)$/;
const ORDERED = /^[ \t]*(\d{1,2})[.)][ \t]+(\S.*)$/;
const CITE_MARK = /\[\d+(?:[ \t]*,[ \t]*\d+)*\]/g;

/**
 * Cleans a model answer into the subset: line endings, stray markdown (headings, "*" and "•" bullets, "1)" numbering,
 * backticks, underscores), HTML tags, spacing. Keeps line breaks, lists and citation markers. Idempotent.
 */
export function normalizeAnswerText(raw: string): string {
  const lines = raw
    .replace(/\r\n?/g, "\n")
    .replace(/<\/?[a-zA-Z][^>]*>/g, "")
    .replace(/[\u200b\u2028\u2029]/g, "")
    .split("\n")
    .map((line) => {
      let l = line.replace(/\t/g, " ").replace(/^[ ]*#{1,6}[ ]+/, "").replace(/\u0060/g, "").replace(/__(.+?)__/g, "$1");
      const bullet = BULLET.exec(l);
      if (bullet) l = "- " + bullet[1]!;
      const ordered = ORDERED.exec(l);
      if (ordered) l = ordered[1] + ". " + ordered[2]!;
      return l.replace(/[ ]{2,}/g, " ").trim();
    });
  const out: string[] = [];
  for (const l of lines) {
    if (l === "" && (out.length === 0 || out[out.length - 1] === "")) continue;
    out.push(l);
  }
  while (out.at(-1) === "") out.pop();
  return out.join("\n");
}

/** **bold** and [n] markers inside one line. Unpaired ** are dropped. */
export function parseInline(line: string): Inline[] {
  const parts: Inline[] = [];
  const re = /\*\*([^*]+?)\*\*|(\[\d+(?:[ \t]*,[ \t]*\d+)*\])/g;
  let at = 0;
  for (const m of line.matchAll(re)) {
    if (m.index > at) parts.push({ kind: "text", text: line.slice(at, m.index) });
    parts.push(m[1] !== undefined ? { kind: "bold", text: m[1] } : { kind: "cite", text: m[2]! });
    at = m.index + m[0].length;
  }
  if (at < line.length) parts.push({ kind: "text", text: line.slice(at) });
  return parts.map((p) => (p.kind === "text" ? { ...p, text: p.text.replace(/\*\*/g, "") } : p)).filter((p) => p.text !== "");
}

/** The blocks of an answer: paragraphs, bullet lists and numbered lists, in order. */
export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: "p", inline: parseInline(paragraph.join(" ")) });
    paragraph = [];
  };
  for (const line of normalizeAnswerText(text).split("\n")) {
    if (line === "") {
      flushParagraph();
      continue;
    }
    const bullet = BULLET.exec(line);
    const ordered = bullet ? null : ORDERED.exec(line);
    if (!bullet && !ordered) {
      paragraph.push(line);
      continue;
    }
    flushParagraph();
    const type = bullet ? "ul" : "ol";
    const item = parseInline((bullet ? bullet[1] : ordered![2])!);
    const last = blocks.at(-1);
    if (last && last.type === type) last.items.push(item);
    else blocks.push(type === "ol" ? { type, start: Number(ordered![1]), items: [item] } : { type, items: [item] });
  }
  flushParagraph();
  return blocks;
}

/** Paragraphs and list items as separate units (a line wrapped by the model stays inside its unit). */
function units(text: string): Array<{ marker: string; text: string }> {
  const out: Array<{ marker: string; text: string }> = [];
  let plain: string[] = [];
  const flush = () => {
    if (plain.length) out.push({ marker: "", text: plain.join(" ") });
    plain = [];
  };
  for (const line of normalizeAnswerText(text).split("\n")) {
    const bullet = BULLET.exec(line);
    const ordered = bullet ? null : ORDERED.exec(line);
    if (line === "") flush();
    else if (bullet || ordered) {
      flush();
      out.push(bullet ? { marker: "", text: bullet[1]! } : { marker: ordered![1] + ".", text: ordered![2]! });
    } else plain.push(line);
  }
  flush();
  return out;
}

const endsLikeSentence = (t: string) => /[.!?:;…]$/.test(t);

/**
 * Text for text-to-speech: no citation markers, no bullets or bold marks; every paragraph and list item ends like a
 * sentence so the voice pauses between items. Numbered items keep their number ("1."). Cut at a sentence end below max.
 */
export function speechText(text: string, max = 1000): string {
  const whole = units(text.replace(CITE_MARK, "").replace(/\*\*/g, ""))
    .map((u) => ({ ...u, text: u.text.replace(/[ ]{2,}/g, " ").replace(/[ ]+([.,;:!?])/g, "$1").trim() }))
    .filter((u) => u.text)
    .map((u) => (u.marker ? u.marker + " " : "") + (endsLikeSentence(u.text) ? u.text : u.text + "."))
    .join(" ");
  if (whole.length <= max) return whole;
  const cut = whole.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return end > max / 2 ? cut.slice(0, end + 1) : cut;
}

/**
 * One line of plain sentences for the code checks (figures, wrong-claim patterns, contested-topic strays, relevance).
 * List markers go; each list item or paragraph ends like a sentence, so the checks see the same sentences a reader does.
 */
export function flattenForChecks(text: string): string {
  return units(text)
    .map((u) => (endsLikeSentence(u.text) ? u.text : u.text + "."))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
