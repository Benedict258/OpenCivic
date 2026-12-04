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
    const raw = readFileSync(join(root, doc.file), "utf8");
    // Clean per line so form feeds (page breaks) survive.
    const text = raw
      .split("\f")
      .map((page) => page.split("\n").map((l) => cleanText(l, doc.language)).join("\n"))
      .join("\f");
    passages.push(...splitDocument(doc.id, text));
  }
  const version = createHash("sha256")
    .update(JSON.stringify({ documents, passages: passages.map((p) => [p.id, p.text]) }))
    .digest("hex")
    .slice(0, 12);
  return { version, builtAt: new Date().toISOString(), documents, passages };
}
