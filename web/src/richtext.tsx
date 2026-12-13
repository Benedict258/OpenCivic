import type { ComponentChildren } from "preact";
import { parseBlocks, type Inline } from "../../src/core/format.ts";

/**
 * Renders an answer: paragraphs, bullet lists, numbered lists, bold and citation markers (D-065).
 * Only these elements are ever created, from parsed blocks; the text goes in as text nodes (escaped by the renderer),
 * never as HTML.
 */
function inline(parts: Inline[]): ComponentChildren {
  return parts.map((p, i) => {
    if (p.kind === "bold") return <strong key={i}>{p.text}</strong>;
    if (p.kind === "cite") return <sup key={i} class="cite">{p.text}</sup>;
    return p.text;
  });
}

export function RichText({ text, lang, class: className }: { text: string; lang?: string; class?: string }) {
  return (
    <div class={className} lang={lang}>
      {parseBlocks(text).map((b, i) => {
        if (b.type === "p") return <p key={i}>{inline(b.inline)}</p>;
        const items = b.items.map((it, j) => <li key={j}>{inline(it)}</li>);
        return b.type === "ul" ? <ul key={i}>{items}</ul> : <ol key={i} start={b.start && b.start > 1 ? b.start : undefined}>{items}</ol>;
      })}
    </div>
  );
}
