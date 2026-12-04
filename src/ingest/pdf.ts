import { readFileSync, writeFileSync } from "node:fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

/**
 * Extracts a PDF's text as lines, one form feed (\f) between pages, so passages keep their page numbers.
 * Text items are grouped into lines by their vertical position. Scanned (image-only) pages come out empty and
 * are reported, because they would need OCR.
 *
 * Usage: node src/ingest/pdf.ts <input.pdf> <output.txt>
 */
export async function pdfToText(path: string): Promise<{ text: string; pages: number; emptyPages: number[] }> {
  const data = new Uint8Array(readFileSync(path));
  const pdf = await getDocument({ data, useSystemFonts: false }).promise;
  const pages: string[] = [];
  const emptyPages: number[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const content = await page.getTextContent();
    const rows = new Map<number, Array<{ x: number; s: string }>>();
    for (const item of content.items) {
      if (!("str" in item) || !item.str) continue;
      const y = Math.round(item.transform[5] / 2) * 2;
      const x = item.transform[4];
      const row = rows.get(y) ?? [];
      row.push({ x, s: item.str });
      rows.set(y, row);
    }
    const lines = [...rows.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([, items]) => items.sort((a, b) => a.x - b.x).map((i) => i.s).join(" ").replace(/\s+/g, " ").trim())
      .filter(Boolean);
    if (lines.length === 0) emptyPages.push(n);
    pages.push(lines.join("\n"));
  }
  return { text: pages.join("\n\f"), pages: pdf.numPages, emptyPages };
}

if (process.argv[1]?.endsWith("pdf.ts")) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) {
    console.error("Usage: node src/ingest/pdf.ts <input.pdf> <output.txt>");
    process.exit(1);
  }
  const { text, pages, emptyPages } = await pdfToText(input);
  writeFileSync(output, text);
  console.log(`${input}: ${pages} pages, ${text.length} characters${emptyPages.length ? `, empty pages (need OCR): ${emptyPages.length}` : ""}`);
}
