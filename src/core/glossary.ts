import { readFileSync } from "node:fs";
import { fold } from "./text.ts";
import type { Language } from "./types.ts";

export interface GlossaryTerm {
  id: string;
  en: string;
  explain_en: string;
  local: Partial<Record<Exclude<Language, "en">, string[]>>;
  /**
   * Local-language phrases added for search only, not yet reviewed by a native speaker (see
   * docs/reviews/glossary-additions-2026-12-06.md). They match questions like `local` does, but must not be shown to
   * users. A phrase moves into `local` once a reviewer approves it.
   */
  local_draft?: Partial<Record<Exclude<Language, "en">, string[]>>;
  /** Everyday English words that should also trigger this term ("blind" for visually impaired voters). */
  match_en?: string[];
  expand: string[];
  /** Too common to identify a topic on its own (e.g. the word for "vote"). */
  generic?: boolean;
  /**
   * Search-only term (D-060): helps a question find its section, but is never shown on the glossary page. Its
   * local-language phrases are drafts in `local_draft`, not reviewed by native speakers.
   */
  search_only?: boolean;
}

export interface Glossary {
  status: string;
  note: string;
  terms: GlossaryTerm[];
}

export function loadGlossary(path: string): Glossary {
  return JSON.parse(readFileSync(path, "utf8")) as Glossary;
}

/**
 * Finds glossary terms mentioned in a question (in any supported language) and returns their English
 * search expansions. This is what lets a Hausa, Yoruba or Igbo question match English source text
 * without a model, and adds precision when a model restatement is also available.
 */
export function expandQuery(
  glossary: Glossary,
  question: string,
): { termIds: string[]; specificTermIds: string[]; expansions: string[] } {
  const folded = ` ${fold(question)} `;
  const termIds: string[] = [];
  const specificTermIds: string[] = [];
  const expansions: string[] = [];
  for (const term of glossary.terms) {
    const candidates = [term.en, ...(term.match_en ?? []), ...Object.values(term.local).flat(), ...Object.values(term.local_draft ?? {}).flat()].map((t) => fold(t)).filter((t) => t.length > 1);
    const hit = candidates.some((c) => (c.length <= 4 ? new RegExp(`[^\\p{L}]${escape(c)}[^\\p{L}]`, "u").test(folded) : folded.includes(c)));
    if (hit) {
      termIds.push(term.id);
      if (!term.generic) specificTermIds.push(term.id);
      expansions.push(...term.expand);
    }
  }
  return { termIds, specificTermIds, expansions };
}

function escape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
