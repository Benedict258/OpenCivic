import { readFileSync } from "node:fs";
import { expandQuery, type Glossary } from "./glossary.ts";
import { fold } from "./text.ts";
import type { Language, LibraryIndex, Passage } from "./types.ts";

/**
 * Hand-curated contested topics (data/contested.json): questions where the approved sources say different things.
 * Such a question is not answered by a model. It gets a fixed message that says what each source says and asks
 * the user to confirm with INEC, plus the cited passages. This complements the automatic version-conflict check,
 * which only compares versions of the same document.
 */
export interface ContestedTopic {
  id: string;
  /**
   * "fixed": not a disagreement between sources but a question where the model twice added content the sources do not
   * state (Benedict, 2026-12-07). The same fixed-text mechanism, but no "sources disagree" notice. Covers only its
   * own question; everything else is unchanged.
   */
  kind?: "fixed";
  title: string;
  checkedOn: string;
  checkedAgainst: string;
  /**
   * glossaryTerms: any one term matches. glossaryAll: any group whose terms ALL appear (e.g. queue + closing time).
   * patterns: regexes on folded text (lowercase, no tone marks).
   */
  /** exclude: patterns that stop a match, for questions that only sound like the topic. */
  triggers: { glossaryTerms?: string[]; glossaryAll?: string[][]; patterns?: string[]; exclude?: string[] };
  /**
   * Patterns (folded text) that route a drafted ANSWER to this topic: if a model answer to any question strays into the
   * contested subject (e.g. "if you don't have a PVC or another approved document"), the fixed topic response is shown
   * instead (Benedict, 2026-12-05, from the Hausa review of FAQ-003).
   */
  answerPatterns?: string[];
  /** When the QUESTION matches `question`, the drafted answer is routed here only if it also matches `answerAlso`. */
  answerGuard?: { question: string[]; answerAlso: string[] };
  sources: Array<{ documentId: string; section: string; contains?: string; all?: boolean }>;
  message: Record<Language, string>;
}

export interface ContestedMatch {
  topic: ContestedTopic;
  passages: Passage[];
}

export class ContestedTopics {
  private readonly topics: Array<ContestedTopic & { res: RegExp[]; excludeRes: RegExp[]; answerRes: RegExp[]; guardQ: RegExp[]; guardA: RegExp[] }>;
  private readonly glossary: Glossary;
  private readonly library: LibraryIndex;

  constructor(topics: ContestedTopic[], glossary: Glossary, library: LibraryIndex) {
    this.topics = topics.map((t) => ({
      ...t,
      res: (t.triggers.patterns ?? []).map((p) => new RegExp(p, "i")),
      excludeRes: (t.triggers.exclude ?? []).map((p) => new RegExp(p, "i")),
      answerRes: (t.answerPatterns ?? []).map((p) => new RegExp(p, "i")),
      guardQ: (t.answerGuard?.question ?? []).map((p) => new RegExp(p, "i")),
      guardA: (t.answerGuard?.answerAlso ?? []).map((p) => new RegExp(p, "i")),
    }));
    this.glossary = glossary;
    this.library = library;
  }

  static load(path: string, glossary: Glossary, library: LibraryIndex): ContestedTopics {
    const data = JSON.parse(readFileSync(path, "utf8")) as { topics: ContestedTopic[] };
    return new ContestedTopics(data.topics, glossary, library);
  }

  match(question: string): ContestedMatch | null {
    const folded = fold(question);
    const { termIds } = expandQuery(this.glossary, question);
    for (const topic of this.topics) {
      if (topic.excludeRes.some((re) => re.test(folded))) continue;
      const byTerm = (topic.triggers.glossaryTerms ?? []).some((t) => termIds.includes(t));
      const byAll = (topic.triggers.glossaryAll ?? []).some((group) => group.every((t) => termIds.includes(t)));
      const byPattern = topic.res.some((re) => re.test(folded));
      if (byTerm || byAll || byPattern) return { topic, passages: this.resolve(topic) };
    }
    return null;
  }

  all(): ContestedMatch[] {
    return this.topics.map((topic) => ({ topic, passages: this.resolve(topic) }));
  }

  byId(id: string): ContestedMatch | null {
    const topic = this.topics.find((t) => t.id === id);
    return topic ? { topic, passages: this.resolve(topic) } : null;
  }

  /** Checks a drafted answer: returns the contested topic it strays into, if any. */
  matchAnswer(answer: string, question = ""): ContestedMatch | null {
    const folded = fold(answer);
    const asked = fold(question);
    for (const topic of this.topics) {
      if (topic.guardQ.some((re) => re.test(asked)) && !topic.guardA.some((re) => re.test(folded))) continue;
      if (topic.answerRes.some((re) => re.test(folded))) return { topic, passages: this.resolve(topic) };
    }
    return null;
  }

  /** The cited passages for a topic. Topics whose sources are not in the loaded library cite nothing extra. */
  private resolve(topic: ContestedTopic): Passage[] {
    return topic.sources.flatMap((s) => {
      // `section` is a label prefix ("Section 47 " with a trailing space so it cannot match "Section 470").
      const matches = (x: Passage) =>
        x.documentId === s.documentId && x.section.startsWith(s.section) && (!s.contains || x.text.includes(s.contains));
      if (s.all) return this.library.passages.filter(matches);
      const p = this.library.passages.find(matches);
      return p ? [p] : [];
    });
  }
}
