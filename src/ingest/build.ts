import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { z } from "zod";
import { cleanText } from "../core/text.ts";
import { LANGUAGES, type LibraryIndex, type Passage, type SourceDocument } from "../core/types.ts";
import { splitDocument } from "./split.ts";

const ManifestSchema = z.object({
  documents: z.array(
    z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      title: z.string().min(1),
      publisher: z.string().min(1),
      url: z.string().url(),
      version: z.string().min(1),
      family: z.string().min(1),
      publishedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      language: z.enum(LANGUAGES),
      file: z.string().min(1),
      ocr: z.boolean().optional(),
      sections: z.enum(["numbered", "headings", "pages"]).optional(),
      startAt: z.string().optional(),
      dropLines: z.array(z.string()).optional(),
      fixSmallCaps: z.boolean().optional(),
      sectionTitlesFromContents: z.boolean().optional(),
      weights: z.array(z.object({ section: z.string(), weight: z.number().min(0).max(2) })).optional(),
      retrieval: z
        .object({
          sourceUrl: z.string().url(),
          retrievedAt: z.string(),
          sha256: z.string().regex(/^[0-9a-f]{64}$/),
          rawFile: z.string(),
          extraction: z.string(),
        })
        .optional(),
    }),
  ),
});

/**
 * Builds the passage index from a manifest. Only documents listed in the manifest are read: the pipeline
 * never crawls or fetches from INEC or any institution's systems. Documents are downloaded once, by hand.
 */
export function buildLibrary(manifestPath: string): LibraryIndex {
  const manifest = ManifestSchema.parse(JSON.parse(readFileSync(manifestPath, "utf8")));
  const root = dirname(resolve(manifestPath));
  const passages: Passage[] = [];
  const documents: SourceDocument[] = manifest.documents;
  for (const doc of documents) {
    const raw = readFileSync(join(root, doc.file), "utf8").replace(/\r\n/g, "\n");
    const titles = doc.sectionTitlesFromContents ? readContents(raw, doc) : new Map<string, string>();
    const weights = (doc.weights ?? []).map((w) => ({ re: new RegExp(w.section), weight: w.weight }));
    for (const p of splitDocument(doc.id, prepareText(raw, doc), doc.sections ?? "numbered")) {
      const num = p.section.match(/^Section (\d+[A-Z]?)$/)?.[1];
      if (num && titles.has(num)) p.section = `Section ${num} (${titles.get(num)})`;
      const w = weights.find((x) => x.re.test(p.section));
      if (w) p.weight = w.weight;
      passages.push(p);
    }
  }
  const version = createHash("sha256")
    .update(JSON.stringify({ documents, passages: passages.map((p) => [p.id, p.section, p.page, p.weight ?? 1, p.text]) }))
    .digest("hex")
    .slice(0, 12);
  return { version, builtAt: new Date().toISOString(), documents, passages };
}

/** Reads "N. Title" lines from the part of the text before `startAt` (an arrangement of sections). */
export function readContents(raw: string, doc: Pick<SourceDocument, "startAt" | "fixSmallCaps">): Map<string, string> {
  const titles = new Map<string, string>();
  const m = doc.startAt ? new RegExp(doc.startAt, "m").exec(raw) : null;
  if (!m) return titles;
  for (const line of raw.slice(0, m.index).split("\n")) {
    const t = line.replace(/\f/g, "").trim().match(/^(\d{1,3}[A-Z]?)\.\s+([A-Za-z].{2,})$/);
    if (!t || titles.has(t[1]!)) continue;
    let title = t[2]!.trim();
    if (doc.fixSmallCaps) title = title.replace(/\b([A-Z]) (?=[A-Z]{2,}\b)/g, "$1");
    titles.set(t[1]!, title.replace(/\s+/g, " ").slice(0, 90));
  }
  return titles;
}

/** Applies a document's cleaning options. Form feeds (page breaks) are preserved throughout. */
export function prepareText(raw: string, doc: Pick<SourceDocument, "language" | "startAt" | "dropLines" | "fixSmallCaps" | "ocr">): string {
  let text = raw;
  if (doc.startAt) {
    const m = new RegExp(doc.startAt, "m").exec(text);
    if (m) {
      // Keep the form feeds that precede the start, so page numbers stay correct.
      const skipped = text.slice(0, m.index);
      text = "\f".repeat((skipped.match(/\f/g) ?? []).length) + text.slice(m.index);
    }
  }
  const drops = (doc.dropLines ?? []).map((d) => new RegExp(d));
  return text
    .split("\f")
    .map((page) =>
      page
        .split("\n")
        .filter((line) => !drops.some((re) => re.test(line.trim())))
        .map((line) => {
          let l = cleanText(line, doc.language);
          // OCR reads "l" as "I" inside words ("downIoadable"); a capital I between lowercase letters is never right.
          if (doc.ocr) l = l.replace(/(?<=[a-z])I(?=[a-z])/g, "l");
          if (doc.fixSmallCaps) l = l.replace(/\b([A-Z]) (?=[A-Z]{2,}\b)/g, "$1").replace(/\( ([a-z0-9]{1,4}) \)/g, "($1)");
          return l;
        })
        .join("\n"),
    )
    .join("\f");
}
