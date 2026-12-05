import { randomUUID } from "node:crypto";
import { NoModelAvailableError, type ModelRouter } from "../models/router.ts";
import { RELEVANCE_SYSTEM_PROMPT, RESTATE_SYSTEM_PROMPT, checkGrounding, composeSystemPrompt, labelPassages, parseRelevanceReply } from "./compose.ts";
import type { ContestedTopics } from "./contested.ts";
import { expandQuery, type Glossary } from "./glossary.ts";
import { GUARD_SYSTEM_PROMPT, parseGuardReply, ruleCheck } from "./guard.ts";
import { message } from "./messages.ts";
import { detectPersonalData } from "./pii.ts";
import { Bm25Index, findVersionConflict, retrieve, type ScoredPassage } from "./retrieval.ts";
import { cleanText } from "./text.ts";
import type { AskResult, Citation, Detail, Language, LibraryIndex, Passage, Provenance } from "./types.ts";

export interface AskInput {
  question: string;
  language: Language;
  detail: Detail;
  /** Hashed per-browser ID. */
  userId: string;
  /** Set by the licence-cap guard: this user must not be sent to N-ATLaS. */
  skipNatlas?: boolean;
}

const NO_PROVENANCE: Provenance = { provider: "none", model: null, attribution: null, natlas: false };

export class AnswerService {
  readonly library: LibraryIndex;
  private readonly glossary: Glossary;
  private readonly router: ModelRouter;
  private readonly index: Bm25Index;

  private readonly contested: ContestedTopics | null;

  constructor(library: LibraryIndex, glossary: Glossary, router: ModelRouter, contested: ContestedTopics | null = null) {
    this.library = library;
    this.glossary = glossary;
    this.router = router;
    this.index = new Bm25Index(library.passages);
    this.contested = contested;
    for (const p of library.passages) {
      const key = `${p.documentId}|${p.section}`;
      this.sections.set(key, [...(this.sections.get(key) ?? []), p]);
    }
    for (const list of this.sections.values()) list.sort((a, b) => a.start - b.start);
  }

  private readonly sections = new Map<string, Passage[]>();

  async ask(input: AskInput): Promise<AskResult> {
    const { language, detail } = input;
    const base = { answerId: randomUUID(), language, detail, libraryVersion: this.library.version };
    const question = cleanText(input.question, language);

    // 1. Personal data: refuse before the text goes anywhere.
    if (detectPersonalData(question).length > 0) {
      return { ...base, status: "refused", reason: "personal_data", text: message(language, "personal_data"), citations: [], provenance: NO_PROVENANCE, notices: [] };
    }

    // 2. Rule-based guard, then the model-based guard for what the rules miss.
    const ruleReason = ruleCheck(question, language);
    if (ruleReason) {
      return { ...base, status: "refused", reason: ruleReason, text: message(language, ruleReason), citations: [], provenance: NO_PROVENANCE, notices: [] };
    }
    const modelReason = await this.modelGuard(question, input);
    if (modelReason) {
      return { ...base, status: "refused", reason: modelReason, text: message(language, modelReason), citations: [], provenance: NO_PROVENANCE, notices: [] };
    }

    // 3. Hand-curated contested topics: the sources disagree, so say what each says and point to INEC.
    const contested = this.contested?.match(question);
    if (contested) {
      return {
        ...base,
        status: "not_confirmed",
        reason: "contested",
        text: contested.topic.message[language],
        citations: this.cite(contested.passages.map((p) => p.id)),
        provenance: NO_PROVENANCE,
        notices: [...this.languageNotices(language), "contested"],
      };
    }

    // 4. Retrieval: original question + glossary expansions + English restatement (when a model is available).
    const { expansions, specificTermIds } = expandQuery(this.glossary, question);
    const restated = language === "en" ? "" : await this.restate(question, input);
    // A non-English question is only searchable through an English bridge: a model restatement or a specific
    // glossary term. Generic words alone ("vote") would match almost anything, so they do not count.
    const bridged = language === "en" || restated.trim().length > 0 || specificTermIds.length > 0;
    // Whole sections: a long section is stored in chunks, and a later chunk can rank first while the rule itself is in
    // an earlier one (found live: s.13's transfer steps were missed). The model and the user get the whole section.
    const results = this.wholeSections(bridged ? retrieve(this.index, [question, ...expansions, restated]) : []);
    const sectionText = new Map(results.map((r) => [r.passage.id, r.passage]));
    const notices = this.languageNotices(language);

    if (results.length === 0) {
      return { ...base, status: "not_confirmed", reason: "no_passage", text: message(language, "not_confirmed"), citations: [], provenance: NO_PROVENANCE, notices };
    }
    if (findVersionConflict(this.library, results)) {
      return { ...base, status: "not_confirmed", reason: "conflicting_sources", text: message(language, "conflicting_sources"), citations: this.cite(results.map((r) => r.passage.id), sectionText), provenance: NO_PROVENANCE, notices };
    }

    // 4. Compose from the retrieved passages only.
    if (!this.router.hasModel) return this.retrievalOnly(base, results, notices, false);
    const passages = labelPassages(results, this.library);
    let reply;
    try {
      reply = await this.router.chat(
        {
          task: "compose",
          system: composeSystemPrompt(this.library, passages, language, detail),
          user: question,
          language,
          userId: input.userId,
          maxTokens: detail === "simple" ? 256 : 512,
          passages: passages.map((p) => ({ id: p.label, text: p.text })),
        },
        { skipNatlas: input.skipNatlas },
      );
    } catch (err) {
      if (err instanceof NoModelAvailableError) return this.retrievalOnly(base, results, notices, err.capReached);
      throw err;
    }

    // 5. Grounding post-check.
    const grounding = checkGrounding(reply.text, passages);
    const providerNotices = [...notices, ...this.providerNotices(reply.provenance)];
    // A reply with no citation at all is a decline written in prose ("the documents do not explain ..."): it is never
    // shown, and it is counted as a decline rather than a grounding failure.
    if (grounding.declined || (grounding.cited.length === 0 && grounding.problems.includes("no citation"))) {
      return { ...base, status: "not_confirmed", reason: "model_declined", text: message(language, "not_confirmed"), citations: [], provenance: reply.provenance, notices: providerNotices };
    }
    if (!grounding.ok) {
      return { ...base, status: "not_confirmed", reason: "grounding_failed", text: message(language, "not_confirmed"), citations: this.cite(results.map((r) => r.passage.id), sectionText), provenance: reply.provenance, notices: [...providerNotices, "related_passages"], diagnostics: grounding.problems };
    }

    // 6. Relevance check: does the grounded answer address the question? If the check cannot run or its reply is
    // unclear, show the official passages only (never unchecked model text).
    const { verdict: relevance, checkedBy } = await this.checkRelevance(question, grounding.displayText, input);
    // "The documents don't explain this" with nothing else is a non-answer (Hausa review, FAQ-020): counted as a decline.
    if (relevance === "none") {
      return { ...base, status: "not_confirmed", reason: "model_declined", text: message(language, "not_confirmed"), citations: [], provenance: reply.provenance, notices: providerNotices, diagnostics: ["declined in prose (relevance check: NONE)"] };
    }
    if (relevance === "no") {
      return { ...base, status: "not_confirmed", reason: "not_relevant", text: message(language, "not_confirmed"), citations: this.cite(results.map((r) => r.passage.id), sectionText), provenance: reply.provenance, notices: [...providerNotices, "related_passages"] };
    }
    if (relevance !== "yes") {
      const passagesOnly = this.retrievalOnly(base, results, notices, relevance === "capacity");
      return { ...passagesOnly, notices: [...passagesOnly.notices, "relevance_unavailable"] };
    }

    // 7. An answer that strays into a contested subject (e.g. alternatives to the PVC) gets the contested-topic response
    // instead (Hausa review, FAQ-003).
    const strayed = this.contested?.matchAnswer(grounding.displayText);
    if (strayed) {
      return {
        ...base,
        status: "not_confirmed",
        reason: "contested",
        text: strayed.topic.message[language],
        citations: this.cite(strayed.passages.map((p) => p.id)),
        provenance: NO_PROVENANCE,
        notices: [...notices, "contested"],
        diagnostics: [`answer routed to contested topic ${strayed.topic.id}`],
      };
    }
    return { ...base, status: "answered", text: grounding.displayText, citations: this.cite(grounding.cited, sectionText), provenance: reply.provenance, relevanceCheckedBy: checkedBy, notices: providerNotices };
  }

  /**
   * Replaces each retrieved chunk with its whole section (all chunks of the same document and section label, in
   * order), keeping the best score and dropping duplicate sections. Very long sections are cut to a window around
   * the retrieved chunk, preferring earlier chunks (where the rule is usually stated).
   */
  private wholeSections(results: ScoredPassage[], maxChars = 3000): ScoredPassage[] {
    const out: ScoredPassage[] = [];
    const seen = new Set<string>();
    for (const r of results) {
      const key = `${r.passage.documentId}|${r.passage.section}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const siblings = this.sections.get(key) ?? [r.passage];
      if (siblings.length <= 1) {
        out.push(r);
        continue;
      }
      const at = Math.max(0, siblings.findIndex((s) => s.id === r.passage.id));
      let lo = at;
      let hi = at;
      let length = siblings[at]!.text.length;
      while (true) {
        const before = lo > 0 ? siblings[lo - 1]! : null;
        const after = hi < siblings.length - 1 ? siblings[hi + 1]! : null;
        if (before && length + before.text.length <= maxChars) {
          lo--;
          length += before.text.length;
        } else if (after && length + after.text.length <= maxChars) {
          hi++;
          length += after.text.length;
        } else break;
      }
      const chosen = siblings.slice(lo, hi + 1);
      out.push({ ...r, passage: { ...chosen[0]!, end: chosen.at(-1)!.end, text: chosen.map((c) => c.text).join("\n") } });
    }
    return out;
  }

  private async checkRelevance(
    question: string,
    answer: string,
    input: AskInput,
  ): Promise<{ verdict: "yes" | "no" | "none" | "unclear" | "unavailable" | "capacity"; checkedBy?: string }> {
    try {
      const reply = await this.router.chat(
        { task: "relevance", system: RELEVANCE_SYSTEM_PROMPT, user: `QUESTION:\n${question}\n\nANSWER:\n${answer}`, language: input.language, userId: input.userId, maxTokens: 8 },
        { skipNatlas: input.skipNatlas },
      );
      return { verdict: parseRelevanceReply(reply.text), checkedBy: reply.provenance.model ?? undefined };
    } catch (err) {
      if (err instanceof NoModelAvailableError && err.capReached) return { verdict: "capacity" };
      return { verdict: "unavailable" };
    }
  }

  private retrievalOnly(base: Pick<AskResult, "answerId" | "language" | "detail" | "libraryVersion">, results: ScoredPassage[], notices: string[], capacity: boolean): AskResult {
    return {
      ...base,
      status: "retrieval_only",
      text: message(base.language, "retrieval_only"),
      citations: this.cite(results.map((r) => r.passage.id), new Map(results.map((r) => [r.passage.id, r.passage]))),
      provenance: NO_PROVENANCE,
      notices: capacity ? [...notices, "capacity"] : notices,
    };
  }

  private async modelGuard(question: string, input: AskInput) {
    if (!this.router.hasModel) return null;
    try {
      const reply = await this.router.chat(
        { task: "guard", system: GUARD_SYSTEM_PROMPT, user: question, language: input.language, userId: input.userId, maxTokens: 8 },
        { skipNatlas: input.skipNatlas },
      );
      return parseGuardReply(reply.text);
    } catch {
      return null; // The rule-based guard already ran; an unavailable model must not block answers.
    }
  }

  private async restate(question: string, input: AskInput): Promise<string> {
    if (!this.router.hasModel) return "";
    try {
      const reply = await this.router.chat(
        { task: "restate", system: RESTATE_SYSTEM_PROMPT, user: question, language: input.language, userId: input.userId, maxTokens: 40 },
        { skipNatlas: input.skipNatlas },
      );
      return reply.text.slice(0, 200);
    } catch {
      return "";
    }
  }

  private languageNotices(language: Language): string[] {
    if (language === "yo" || language === "ig") return ["limited_testing"];
    return [];
  }

  private providerNotices(p: Provenance): string[] {
    if (p.provider === "mock") return ["demo_mode"];
    if (p.provider === "fallback") return ["fallback_model"];
    return [];
  }

  /** Builds citations; `wholeSections` supplies the whole-section text for passages that were expanded. */
  cite(passageIds: string[], wholeSections?: Map<string, Passage>): Citation[] {
    return passageIds.flatMap((id) => {
      const passage = wholeSections?.get(id) ?? this.library.passages.find((p) => p.id === id);
      const doc = passage && this.library.documents.find((d) => d.id === passage.documentId);
      if (!passage || !doc) return [];
      return [{
        passageId: passage.id,
        documentId: doc.id,
        documentTitle: doc.title,
        publisher: doc.publisher,
        publishedOn: doc.publishedOn,
        version: doc.version,
        url: doc.url,
        section: passage.section,
        page: passage.page,
        text: passage.text,
        ocr: Boolean(doc.ocr),
      }];
    });
  }
}
