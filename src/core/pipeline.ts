import { randomUUID } from "node:crypto";
import { NoModelAvailableError, RequestBudget, type ModelRouter } from "../models/router.ts";
import { CLAIMS_SYSTEM_PROMPT, claimsUserMessage, parseClaimsReply, removeSentences, splitSentences } from "./claims.ts";
import { RELEVANCE_SYSTEM_PROMPT, RESTATE_SYSTEM_PROMPT, checkGrounding, composeSystemPrompt, labelPassages, parseRelevanceReply, type PromptPassage } from "./compose.ts";
import { checkTranslation, translateSystemPrompt } from "./translate.ts";
import { checkAnswer } from "./answer-checks.ts";
import { checkFigures } from "./figures.ts";
import type { ContestedTopics } from "./contested.ts";
import { expandQuery, type Glossary } from "./glossary.ts";
import { looksElectoral } from "./scope.ts";
import { fuse, type Embedder, type VectorIndex } from "./embeddings.ts";
import type { SemanticTopics } from "./semantic.ts";
import type { ContestedMatch } from "./contested.ts";
import { GUARD_RESTATE_SYSTEM_PROMPT, GUARD_SYSTEM_PROMPT, parseGuardReply, parseGuardRestateReply, ruleCheck } from "./guard.ts";
import { message } from "./messages.ts";
import { detectPersonalData } from "./pii.ts";
import { DEFAULT_RETRIEVAL, Bm25Index, TITLE_BOOST, findVersionConflict, retrieve, type ScoredPassage } from "./retrieval.ts";
import { flattenForChecks } from "./format.ts";
import { cleanText } from "./text.ts";
import type { AskResult, Citation, Detail, Language, LibraryIndex, Passage, Provenance } from "./types.ts";

export interface AskInput {
  /** Set by `ask`: the time this request may still spend on models. */
  budget?: import("../models/router.ts").RequestBudget;
  question: string;
  language: Language;
  detail: Detail;
  /** Hashed per-browser ID. */
  userId: string;
  /** Set by the licence-cap guard: this user must not be sent to N-ATLaS. */
  skipNatlas?: boolean;
  /** Set by the orchestrator for its single rewrite: why the first draft was rejected. */
  revise?: string[];
}

/** Added to the question for the agent's single rewrite. Pending approval (docs/prompts/PROMPTS.md). */
export const reviseNote = (problems: string[]) => `A first draft was rejected (${problems.slice(0, 3).join("; ")}). Write it again using only the passages, citing each sentence.`;

const NO_PROVENANCE: Provenance = { provider: "none", model: null, attribution: null, natlas: false };

export interface Hybrid {
  embedder: Embedder;
  index: VectorIndex;
}

export class AnswerService {
  readonly library: LibraryIndex;
  private readonly glossary: Glossary;
  private readonly router: ModelRouter;
  private readonly index: Bm25Index;

  private readonly contested: ContestedTopics | null;
  private readonly claimCheck: boolean;
  private readonly claimLanguages: Language[] | null;
  private readonly translateMode: boolean;
  private readonly claimJudgeFallback: boolean;
  private readonly figureCheck: boolean;
  private readonly scopeCheck: boolean;

  /**
   * options.claimCheck (default true): check each sentence against its passages before showing it.
   * options.translate (default false): for Hausa, Yoruba and Igbo, write and check the answer in English, then translate.
   */
  constructor(
    library: LibraryIndex,
    glossary: Glossary,
    router: ModelRouter,
    contested: ContestedTopics | null = null,
    options: { claimCheck?: boolean; claimCheckLanguages?: Language[]; translate?: boolean; claimJudge?: "natlas" | "fallback"; figureCheck?: boolean; requestLimitMs?: number; hybrid?: Hybrid; semantic?: SemanticTopics; mergeGuardRestate?: boolean; answerChecks?: boolean; answerChecksExtra?: boolean; registrationCheck?: boolean; scopeCheck?: boolean; titleBoost?: boolean } = {},
  ) {
    this.library = library;
    this.glossary = glossary;
    this.router = router;
    this.index = new Bm25Index(library.passages, { titleBoost: options.titleBoost ? TITLE_BOOST : 0 });
    this.contested = contested;
    this.claimCheck = options.claimCheck ?? true;
    this.claimLanguages = options.claimCheckLanguages ?? null; // null: every language
    this.translateMode = options.translate ?? false;
    this.claimJudgeFallback = options.claimJudge === "fallback";
    this.figureCheck = options.figureCheck ?? true;
    this.scopeCheck = options.scopeCheck ?? true;
    this.requestLimitMs = options.requestLimitMs ?? 80_000;
    this.hybrid = options.hybrid ?? null;
    this.semantic = options.semantic ?? null;
    this.mergeGuardRestate = options.mergeGuardRestate ?? false;
    this.answerChecks = options.answerChecks ?? true;
    this.answerChecksExtra = options.answerChecksExtra ?? false;
    this.registrationCheck = options.registrationCheck ?? false;
    for (const p of library.passages) {
      const key = `${p.documentId}|${p.section}`;
      this.sections.set(key, [...(this.sections.get(key) ?? []), p]);
    }
    for (const list of this.sections.values()) list.sort((a, b) => a.start - b.start);
  }

  private readonly requestLimitMs: number;
  private readonly hybrid: Hybrid | null;
  private readonly semantic: SemanticTopics | null;
  private readonly mergeGuardRestate: boolean;
  private readonly answerChecks: boolean;
  private readonly answerChecksExtra: boolean;
  private readonly registrationCheck: boolean;
  private readonly sections = new Map<string, Passage[]>();

  /** Answers one question within the request limit. The limit only cuts waiting short; it changes no answer rule. */
  async ask(input: AskInput): Promise<AskResult> {
    const budget = input.budget ?? new RequestBudget(this.requestLimitMs);
    const result = await this.answer({ ...input, budget });
    if (budget.expired && (result.status === "retrieval_only" || result.reason === "no_passage")) {
      return { ...result, notices: [...result.notices, "time_limit"] };
    }
    return result;
  }

  private async answer(input: AskInput & { budget: RequestBudget }): Promise<AskResult> {
    const { language, detail } = input;
    const base = { answerId: randomUUID(), language, detail, libraryVersion: this.library.version };
    const question = cleanText(input.question, language);

    // 1. Personal data: refuse before the text goes anywhere.
    if (detectPersonalData(question).length > 0) {
      return { ...base, status: "refused", reason: "personal_data", text: message(language, "personal_data"), citations: [], provenance: NO_PROVENANCE, notices: [] };
    }

    // 2. Rule-based guard.
    const ruleReason = ruleCheck(question, language);
    if (ruleReason) {
      return { ...base, status: "refused", reason: ruleReason, text: message(language, ruleReason), citations: [], provenance: NO_PROVENANCE, notices: [] };
    }
    // 3. Hand-curated contested and fixed topics: matched in code and answered with fixed text, before any model call.
    // Second stage, only when the keywords found nothing: similarity to example questions (SEMANTIC_ROUTING).
    const contested = this.contested?.match(question) ?? (await this.semanticTopic(question));
    if (contested) {
      return {
        ...base,
        status: "not_confirmed",
        reason: "contested",
        topic: contested.topic.id,
        text: contested.topic.message[language],
        citations: this.cite(contested.passages.map((p) => p.id)),
        provenance: NO_PROVENANCE,
        notices: [...this.languageNotices(language), ...(contested.topic.kind === "fixed" ? [] : ["contested"])],
      };
    }

    // 3b. Model-based guard, for what the rules miss.
    const merged = this.mergeGuardRestate && language !== "en" ? await this.guardAndRestate(question, input) : null;
    // A rewrite of the same question has already passed the model guard.
    const modelReason = input.revise ? null : merged ? merged.reason : await this.modelGuard(question, input);
    if (modelReason) {
      return { ...base, status: "refused", reason: modelReason, text: message(language, modelReason), citations: [], provenance: NO_PROVENANCE, notices: [] };
    }

    // 3c. No model means no model guard: a question with no election word and no glossary term would otherwise get
    // whatever passage shares a word with it (D-060). Answer it as out of scope instead.
    if (!this.router.hasModel && this.scopeCheck && !looksElectoral(question, this.glossary)) {
      return { ...base, status: "refused", reason: "out_of_scope", text: message(language, "out_of_scope"), citations: [], provenance: NO_PROVENANCE, notices: [] };
    }

    // 4. Retrieval: original question + glossary expansions + English restatement (when a model is available).
    const { expansions, specificTermIds } = expandQuery(this.glossary, question);
    const restated = language === "en" ? "" : merged ? merged.query : await this.restate(question, input);
    // A non-English question is only searchable through an English bridge: a model restatement or a specific
    // glossary term. Generic words alone ("vote") would match almost anything, so they do not count.
    const bridged = language === "en" || restated.trim().length > 0 || specificTermIds.length > 0;
    // Whole sections: a long section is stored in chunks, and a later chunk can rank first while the rule itself is in
    // an earlier one (found live: s.13's transfer steps were missed). The model and the user get the whole section.
    const found = bridged ? retrieve(this.index, [question, ...expansions, restated]) : [];
    const results = this.wholeSections(await this.withEmbeddings(found, question, restated));
    const sectionText = new Map(results.map((r) => [r.passage.id, r.passage]));
    const notices = this.languageNotices(language);

    if (results.length === 0) {
      return { ...base, status: "not_confirmed", reason: "no_passage", text: message(language, "not_confirmed"), citations: [], provenance: NO_PROVENANCE, notices };
    }
    if (findVersionConflict(this.library, results)) {
      return { ...base, status: "not_confirmed", reason: "conflicting_sources", text: message(language, "conflicting_sources"), citations: this.cite(results.map((r) => r.passage.id), sectionText), provenance: NO_PROVENANCE, notices };
    }

    // 4. Compose from the retrieved passages only. In translate mode, non-English answers are written in English first.
    if (!this.router.hasModel) return this.retrievalOnly(base, results, notices, false);
    const passages = labelPassages(results, this.library);
    const writeIn: Language = this.translateMode && language !== "en" ? "en" : language;
    let reply;
    try {
      reply = await this.router.chat(
        {
          task: "compose",
          system: composeSystemPrompt(this.library, passages, writeIn, detail),
          user: [
            writeIn !== language && restated ? `${question}\n(In English: ${restated})` : question,
            ...(input.revise ? [reviseNote(input.revise)] : []),
          ].join("\n"),
          language: writeIn,
          userId: input.userId,
          // Room for a short list as well as a paragraph (D-065).
          maxTokens: detail === "simple" ? 320 : 560,
          passages: passages.map((p) => ({ id: p.label, text: p.text })),
        },
        { skipNatlas: input.skipNatlas, budget: input.budget },
      );
    } catch (err) {
      if (err instanceof NoModelAvailableError) {
        return { ...this.retrievalOnly(base, results, notices, err.capReached), diagnostics: [`answer writing: ${err.capReached ? "licence cap" : "no model available"}`] };
      }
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

    // 5a. Known failure patterns in a drafted answer (D-044). Before the figure check, so wrong hours get the fixed text.
    // With the claim check on, this runs after it instead, on what is left.
    const claiming = this.claimCheck && (!this.claimLanguages || this.claimLanguages.includes(language));
    const knownWrong = (draft: typeof grounding): AskResult | null => {
      if (!this.answerChecks) return null;
      const cited = new Set(draft.cited);
      const finding = checkAnswer(
        flattenForChecks(draft.displayText).replace(/[[d, ]+]/g, " "),
        passages.filter((q) => cited.has(q.passageId)).map((q) => q.text).join(" "),
        [question, restated].join(" "),
        { patterns: this.answerChecksExtra, registration: this.answerChecksExtra || (this.registrationCheck && language === "en") },
      );
      if (!finding) return null;
      const fixed = finding.topic ? this.contested?.byId(finding.topic) : null;
      const diagnostics = ["answer check " + finding.check + ": " + finding.detail.slice(0, 120)];
      if (fixed) {
        return { ...base, status: "not_confirmed", reason: "contested", topic: fixed.topic.id, text: fixed.topic.message[language], citations: this.cite(fixed.passages.map((p) => p.id)), provenance: NO_PROVENANCE, notices: [...notices, ...(fixed.topic.kind === "fixed" ? [] : ["contested"])], diagnostics };
      }
      const passagesOnly = this.retrievalOnly(base, results, providerNotices, false);
      return { ...passagesOnly, notices: [...passagesOnly.notices, "claims_unverified"], diagnostics };
    };
    const early = claiming ? null : knownWrong(grounding);
    if (early) return early;

    // 5b. Deterministic figure check (no model): a time of day must appear in the cited passages in the same role (open or
    // close), and an amount of time ("90 days") with the same unit. If not, show the official passages only.
    if (this.figureCheck) {
      const citedIds = new Set(grounding.cited);
      // The document title counts too: "as retrieved 4 December 2026" is part of what the model was shown.
      const citedText = passages
        .filter((q) => citedIds.has(q.passageId))
        .map((q) => {
          const documentId = this.library.passages.find((x) => x.id === q.passageId)?.documentId;
          return `${this.library.documents.find((d) => d.id === documentId)?.title ?? ""}. ${q.text}`;
        })
        .join(" ");
      const figures = checkFigures(flattenForChecks(grounding.displayText).replace(/\[\s*\d+(?:\s*,\s*\d+)*\s*\]/g, " "), citedText);
      if (!figures.ok) {
        const passagesOnly = this.retrievalOnly(base, results, providerNotices, false);
        return { ...passagesOnly, notices: [...passagesOnly.notices, "figures_unverified"], diagnostics: figures.problems };
      }
    }

    // 6. Claim support: every sentence must be supported by its passages. Unsupported sentences are removed; if nothing
    // cited is left, the answer is rejected. If the check cannot run or its reply cannot be read, show the official
    // passages only (never unchecked model text).
    let checked = grounding;
    const extraNotices: string[] = [];
    const diagnostics: string[] = [];
    let claimsCheckedBy: string | undefined;
    if (this.claimCheck && (!this.claimLanguages || this.claimLanguages.includes(language))) {
      const claims = await this.checkClaims(reply.text, passages, input);
      if (claims.verdict === "unavailable" || claims.verdict === "capacity") {
        const passagesOnly = this.retrievalOnly(base, results, notices, claims.verdict === "capacity");
        return { ...passagesOnly, notices: [...passagesOnly.notices, "claim_check_unavailable"], diagnostics: [`claim check unavailable: ${claims.cause ?? "unknown"}`] };
      }
      claimsCheckedBy = claims.checkedBy;
      if (claims.removed.length > 0) {
        diagnostics.push(`claim check removed ${claims.removed.length} of ${claims.total} sentences: ${claims.removed.map((s) => JSON.stringify(s)).join("; ")}`);
        checked = checkGrounding(removeSentences(reply.text, claims.removedIndexes), passages);
        if (claims.kept.length === 0 || !checked.ok || checked.cited.length === 0) {
          return { ...base, status: "not_confirmed", reason: "grounding_failed", text: message(language, "not_confirmed"), citations: this.cite(results.map((r) => r.passage.id), sectionText), provenance: reply.provenance, notices: [...providerNotices, "related_passages"], diagnostics: [...diagnostics, "claim check: nothing supported and cited left"] };
        }
        extraNotices.push("claims_removed");
      }
    }

    const late = claiming ? knownWrong(checked) : null;
    if (late) return late;

    // 7. Relevance check on the text the user would see: does it address the question? If the check cannot run or its
    // reply is unclear, show the official passages only.
    const relevanceQuestion = writeIn !== language && restated ? `${question}\n(In English: ${restated})` : question;
    const { verdict: relevance, checkedBy } = await this.checkRelevance(relevanceQuestion, flattenForChecks(checked.displayText), input);
    // "The documents don't explain this" with nothing else is a non-answer (Hausa review, FAQ-020): counted as a decline.
    if (relevance === "none") {
      return { ...base, status: "not_confirmed", reason: "model_declined", text: message(language, "not_confirmed"), citations: [], provenance: reply.provenance, notices: providerNotices, diagnostics: [...diagnostics, "declined in prose (relevance check: NONE)"] };
    }
    if (relevance === "no") {
      return { ...base, status: "not_confirmed", reason: "not_relevant", text: message(language, "not_confirmed"), citations: this.cite(results.map((r) => r.passage.id), sectionText), provenance: reply.provenance, notices: [...providerNotices, "related_passages"], ...(diagnostics.length ? { diagnostics } : {}) };
    }
    if (relevance !== "yes") {
      const passagesOnly = this.retrievalOnly(base, results, notices, relevance === "capacity");
      return { ...passagesOnly, notices: [...passagesOnly.notices, "relevance_unavailable"], diagnostics: [`relevance check: ${relevance}`] };
    }

    // 8. An answer that strays into a contested subject (e.g. alternatives to the PVC) gets the contested-topic response
    // instead (Hausa review, FAQ-003).
    const strayed = this.contested?.matchAnswer(flattenForChecks(checked.displayText), question);
    if (strayed) {
      return {
        ...base,
        status: "not_confirmed",
        reason: "contested",
        topic: strayed.topic.id,
        text: strayed.topic.message[language],
        citations: this.cite(strayed.passages.map((p) => p.id)),
        provenance: NO_PROVENANCE,
        notices: [...notices, ...(strayed.topic.kind === "fixed" ? [] : ["contested"])],
        diagnostics: [`answer routed to contested topic ${strayed.topic.id}`],
      };
    }

    // 9. Translate mode: translate the checked English answer, keeping citation markers and numbers exactly.
    let text = checked.displayText;
    let translatedBy: string | undefined;
    if (writeIn !== language) {
      const t = await this.translateAnswer(text, language, input);
      if (t.ok) {
        text = t.text;
        translatedBy = t.model;
        extraNotices.push("translated");
      } else {
        extraNotices.push("translation_unavailable");
        diagnostics.push(`translation not used: ${t.problems.join("; ")}`);
      }
    }
    return {
      ...base,
      status: "answered",
      text,
      citations: this.cite(checked.cited, sectionText),
      provenance: reply.provenance,
      relevanceCheckedBy: checkedBy,
      ...(claimsCheckedBy ? { claimsCheckedBy } : {}),
      ...(translatedBy ? { translatedBy } : {}),
      notices: [...providerNotices, ...extraNotices],
      ...(diagnostics.length ? { diagnostics } : {}),
    };
  }

  /** Hybrid search: embedding results fused with the keyword results. Never rescues an empty keyword search. */
  private async withEmbeddings(found: ScoredPassage[], question: string, restated: string): Promise<ScoredPassage[]> {
    if (!this.hybrid || found.length === 0) return found;
    try {
      const [query] = await this.hybrid.embedder.embed([restated || question], "query");
      return fuse(found, this.hybrid.index.search(query!, DEFAULT_RETRIEVAL.limit * 2), DEFAULT_RETRIEVAL.limit);
    } catch (err) {
      console.error(`Embedding search unavailable: ${(err as Error).name}`);
      return found;
    }
  }

  private async semanticTopic(question: string): Promise<ContestedMatch | null> {
    if (!this.semantic || !this.contested) return null;
    const id = await this.semantic.match(question);
    return id ? this.contested.byId(id) : null;
  }

  /** The same search a question gets, without model calls (used by the retrieve_sections tool). */
  async search(query: string): Promise<ScoredPassage[]> {
    const found = retrieve(this.index, [query, ...expandQuery(this.glossary, query).expansions]);
    return this.wholeSections(await this.withEmbeddings(found, query, ""));
  }

  private async checkClaims(
    raw: string,
    passages: PromptPassage[],
    input: AskInput,
  ): Promise<{ verdict: "checked" | "unavailable" | "capacity"; kept: string[]; removed: string[]; removedIndexes: number[]; total: number; checkedBy?: string; cause?: string }> {
    const sentences = splitSentences(raw);
    const none = { kept: [], removed: [], removedIndexes: [], total: sentences.length };
    try {
      const reply = await this.router.chat(
        { task: "claims", system: CLAIMS_SYSTEM_PROMPT, user: claimsUserMessage(sentences, passages), language: input.language, userId: input.userId, maxTokens: 12 * sentences.length + 24 },
        { skipNatlas: input.skipNatlas || this.claimJudgeFallback, budget: input.budget },
      );
      const verdicts = parseClaimsReply(reply.text, sentences.length);
      if (!verdicts) {
        const excerpt = reply.text.replace(/\s+/g, " ").trim().slice(0, 120);
        return { verdict: "unavailable", ...none, cause: `unreadable reply from ${reply.provenance.model ?? "model"}: ${JSON.stringify(excerpt)}` };
      }
      const removedIndexes = verdicts.flatMap((v, i) => (v === "unsupported" ? [i] : []));
      return {
        verdict: "checked",
        kept: sentences.filter((_, i) => verdicts[i] === "supported"),
        removed: removedIndexes.map((i) => sentences[i]!),
        removedIndexes,
        total: sentences.length,
        checkedBy: reply.provenance.model ?? undefined,
      };
    } catch (err) {
      if (err instanceof NoModelAvailableError && err.capReached && !this.claimJudgeFallback) return { verdict: "capacity", ...none, cause: "licence cap" };
      return { verdict: "unavailable", ...none, cause: err instanceof NoModelAvailableError ? "no model available" : `error: ${(err as Error).name}` };
    }
  }

  private async translateAnswer(english: string, language: Language, input: AskInput): Promise<{ ok: boolean; text: string; model?: string; problems: string[] }> {
    try {
      const reply = await this.router.chat(
        { task: "translate", system: translateSystemPrompt(language), user: english, language, userId: input.userId, maxTokens: 700 },
        { skipNatlas: input.skipNatlas, budget: input.budget },
      );
      const problems = checkTranslation(english, reply.text.trim());
      return { ok: problems.length === 0, text: reply.text.trim(), model: reply.provenance.model ?? undefined, problems };
    } catch {
      return { ok: false, text: "", problems: ["translation model unavailable"] };
    }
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
        { skipNatlas: input.skipNatlas, budget: input.budget },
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
        { skipNatlas: input.skipNatlas, budget: input.budget },
      );
      return parseGuardReply(reply.text);
    } catch {
      return null; // The rule-based guard already ran; an unavailable model must not block answers.
    }
  }

  /** One call for both. If it fails, null: the two separate calls are tried as usual. */
  private async guardAndRestate(question: string, input: AskInput) {
    if (!this.router.hasModel) return null;
    try {
      const reply = await this.router.chat(
        { task: "guard", system: GUARD_RESTATE_SYSTEM_PROMPT, user: question, language: input.language, userId: input.userId, maxTokens: 56 },
        { skipNatlas: input.skipNatlas, budget: input.budget },
      );
      return parseGuardRestateReply(reply.text);
    } catch {
      return null;
    }
  }

  private async restate(question: string, input: AskInput): Promise<string> {
    if (!this.router.hasModel) return "";
    try {
      const reply = await this.router.chat(
        { task: "restate", system: RESTATE_SYSTEM_PROMPT, user: question, language: input.language, userId: input.userId, maxTokens: 40 },
        { skipNatlas: input.skipNatlas, budget: input.budget },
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
