import { createHash } from "node:crypto";
import type { ContestedTopics } from "../core/contested.ts";
import type { AskResult, Citation, Language } from "../core/types.ts";

/** Text-only replies for slow connections: no passage text, only where to look. */
const slim = (c: Citation) => ({ title: c.documentTitle, section: c.section, page: c.page, url: c.url });

export function liteResult(r: AskResult) {
  return { answerId: r.answerId, status: r.status, ...(r.reason ? { reason: r.reason } : {}), text: r.text, sources: r.citations.slice(0, 3).map(slim), notices: r.notices };
}

/** Every fixed answer in one language, for a client to cache and show offline. The version changes when the content does. */
export function fixedBundle(contested: ContestedTopics, cite: (ids: string[]) => Citation[], libraryVersion: string, language: Language) {
  const answers = contested.all().map((m) => ({ topic: m.topic.id, title: m.topic.title, text: m.topic.message[language], sources: cite(m.passages.map((p) => p.id)).map(slim) }));
  const version = createHash("sha256").update(JSON.stringify([libraryVersion, answers])).digest("hex").slice(0, 12);
  return { version, libraryVersion, language, answers };
}
