import { randomUUID } from "node:crypto";
import { NoModelAvailableError, type ModelRouter } from "../models/router.ts";
import { RESTATE_SYSTEM_PROMPT, checkGrounding, composeSystemPrompt, labelPassages } from "./compose.ts";
import type { ContestedTopics } from "./contested.ts";
import { expandQuery, type Glossary } from "./glossary.ts";
import { GUARD_SYSTEM_PROMPT, parseGuardReply, ruleCheck } from "./guard.ts";
import { message } from "./messages.ts";
import { detectPersonalData } from "./pii.ts";
import { Bm25Index, findVersionConflict, retrieve, type ScoredPassage } from "./retrieval.ts";
import { cleanText } from "./text.ts";
import type { AskResult, Citation, Detail, Language, LibraryIndex, Provenance } from "./types.ts";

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
  }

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
    const results = bridged ? retrieve(this.index, [question, ...expansions, restated]) : [];
    const notices = this.languageNotices(language);

    if (results.length === 0) {
      return { ...base, status: "not_confirmed", reason: "no_passage", text: message(language, "not_confirmed"), citations: [], provenance: NO_PROVENANCE, notices };
    }
    if (findVersionConflict(this.library, results)) {
      return { ...base, status: "not_confirmed", reason: "conflicting_sources", text: message(language, "conflicting_sources"), citations: this.cite(results.map((r) => r.passage.id)), provenance: NO_PROVENANCE, notices };
    }

    // 4. Compose from the retrieved passages only.
    if (!this.router.hasModel) return this.retrievalOnly(base, results, notices, false);
    const passages = labelPassages(results);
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
    if (grounding.declined) {
      return { ...base, status: "not_confirmed", reason: "model_declined", text: message(language, "not_confirmed"), citations: [], provenance: reply.provenance, notices: providerNotices };
    }
    if (!grounding.ok) {
      return { ...base, status: "not_confirmed", reason: "grounding_failed", text: message(language, "not_confirmed"), citations: this.cite(results.map((r) => r.passage.id)), provenance: reply.provenance, notices: [...providerNotices, "related_passages"] };
    }
    return { ...base, status: "answered", text: grounding.displayText, citations: this.cite(grounding.cited), provenance: reply.provenance, notices: providerNotices };
  }

  private retrievalOnly(base: Pick<AskResult, "answerId" | "language" | "detail" | "libraryVersion">, results: ScoredPassage[], notices: string[], capacity: boolean): AskResult {
    return {
      ...base,
      status: "retrieval_only",
      text: message(base.language, "retrieval_only"),
      citations: this.cite(results.map((r) => r.passage.id)),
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

  cite(passageIds: string[]): Citation[] {
    return passageIds.flatMap((id) => {
      const passage = this.library.passages.find((p) => p.id === id);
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
