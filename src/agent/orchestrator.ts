import { randomUUID } from "node:crypto";
import { ruleCheck } from "../core/guard.ts";
import { message } from "../core/messages.ts";
import type { AskInput } from "../core/pipeline.ts";
import { DATA_NOT_INSTRUCTIONS } from "../core/prompt-safety.ts";
import { cleanText, fold } from "../core/text.ts";
import type { AskResult, Citation, Provenance } from "../core/types.ts";
import { RequestBudget } from "../models/router.ts";
import { calendarText, missingDateText, readCalendar, nigeriaDate } from "./calendar.ts";
import { buildTools, callTool, type Tool, type ToolContext } from "./tools.ts";

/**
 * One orchestrator, a bounded loop (docs/DECISIONS.md D-046): intent, tools, a draft from tool output only, code checks,
 * at most one rewrite, respond. Models never decide facts: dates and sections come from tools, answers from the pipeline.
 */
export interface FollowUpContext {
  /** The user's previous question, sent back by the client. Nothing is stored on the server. */
  previousQuestion?: string;
  /** True when the previous reply asked what the user meant: no second clarifying question. */
  clarified?: boolean;
}

export type Intent = "calendar" | "missing_date" | "section" | "vague" | "ambiguous" | "general";

const WHEN = /\b(when|what date|which date|how many days|how long (until|before)|yaushe|wace rana|kwanaki nawa|nigba wo|ojo wo|olee mgbe|kedu mgbe|ubochi ole)\b/;
const ELECTION = /\b(elections?|presidential|governorship|national assembly|house of assembly|zaben|zabe|idibo|ntuli aka)\b/;
/** Dates people ask for that the calendar does not hold. */
const NOT_IN_CALENDAR = /\b(registration|register\w*|pvc|card|collect\w*|campaign\w*|primar\w+|rajista|kaadi|katin|ndebanye|iforuko\w*)\b/;
/** "when" about something that happens at an election, not the election date itself. */
const OTHER_WHEN = /\b(results?|announce\w*|declare\w*|count\w*|vot(e|ing) (start|open|end|close)\w*|accredit\w*|petition|sakamako|esi idibo|nsonaazu)\b/;
const SECTION = /\b(?:section|sashe|abala|nkebi)\s+(\d{1,3})\b/;
const FOLLOW_UP = /^\s*(and|also|what about|how about|what if|then|so|that|it|fa\b|to fa|nko|kini nipa|gini banyere)\b/;
const FILLER = new Set(["the", "a", "an", "my", "i", "is", "it", "me", "please", "help", "about", "what", "how"]);

export function classifyByRules(question: string): Intent {
  const q = fold(question);
  if (SECTION.test(q)) return "section";
  if (WHEN.test(q) && !OTHER_WHEN.test(q)) {
    if (NOT_IN_CALENDAR.test(q)) return ELECTION.test(q) ? "ambiguous" : "missing_date";
    if (ELECTION.test(q)) return "calendar";
  }
  if (q.split(/[^\p{L}\p{N}]+/u).filter((w) => w && !FILLER.has(w)).length <= 1) return "vague";
  return "general";
}

export const INTENT_SYSTEM_PROMPT = [
  "Sort a Nigerian voter's question about dates. It may be in English, Hausa, Yoruba or Igbo.",
  DATA_NOT_INSTRUCTIONS.generic,
  "Reply with exactly one word:",
  "ELECTION_DATE - it asks when an election takes place.",
  "OTHER - anything else.",
].join("\n");

const NO_PROVENANCE: Provenance = { provider: "none", model: null, attribution: null, natlas: false };
const MAX_STEPS = 8;

export type TracedResult = AskResult & { trace: Array<{ step: string; label: string }> };

export class Orchestrator {
  private readonly ctx: ToolContext;
  private readonly limitMs: number;

  constructor(ctx: ToolContext, limitMs = 45_000) {
    this.ctx = ctx;
    this.limitMs = limitMs;
  }

  async ask(input: AskInput & { context?: FollowUpContext }): Promise<TracedResult> {
    const tools = buildTools(this.ctx);
    const budget = new RequestBudget(this.limitMs);
    const trace: TracedResult["trace"] = [];
    const run = async <I, O>(t: Tool<I, O>, value: I): Promise<O> => {
      if (trace.length >= MAX_STEPS) throw new Error("agent step limit reached");
      trace.push({ step: t.name, label: t.label });
      return callTool(t, value);
    };
    const { language, detail, context } = input;
    const base = { answerId: randomUUID(), language, detail, libraryVersion: this.ctx.library.version };
    const reply = (rest: Pick<AskResult, "status" | "text" | "citations" | "notices"> & Partial<AskResult>): TracedResult => ({ ...base, provenance: NO_PROVENANCE, ...rest, trace });
    const delegate = async (question: string, revise?: string[]) => this.ctx.answers.ask({ ...input, question, budget, revise });

    let question = cleanText(input.question, language);
    const previous = context?.previousQuestion ? cleanText(context.previousQuestion, language) : "";
    // Personal data and the rules come first, on everything the client sent. The pipeline writes the refusal.
    const screened = await run(tools.screen_personal_data, { text: `${question}\n${previous}` });
    if (screened.kinds.length > 0) return reply({ status: "refused", reason: "personal_data", text: message(language, "personal_data"), citations: [], notices: [] });
    if (ruleCheck(question, language)) return { ...(await delegate(question)), trace };

    if (previous && (FOLLOW_UP.test(fold(question)) || context?.clarified)) {
      question = `${previous} ${question}`.slice(0, 500);
      trace.push({ step: "follow_up", label: "Read it together with your previous question" });
    }
    if ((await run(tools.fixed_answer, { question, language })).topic) return { ...(await delegate(question)), trace };

    let intent = classifyByRules(question);
    if (intent === "ambiguous") intent = await this.classifyByModel(question, input, budget);

    if (intent === "calendar" || intent === "missing_date") {
      const calendar = await run(tools.election_calendar, {});
      const events = readCalendar(this.ctx.library);
      const citations: Citation[] = this.ctx.answers.cite([...new Set(events.map((e) => e.passageId))]);
      const text = intent === "calendar" ? calendarText(language, events, nigeriaDate(this.ctx.now?.() ?? new Date())) : missingDateText(language);
      const notices = language === "en" ? [] : ["limited_testing"];
      const fresh = await run(tools.check_source_freshness, { documentId: "inec-election-calendar" });
      if (fresh.state === "changed") notices.push("source_changed");
      const answered = intent === "calendar" && calendar.events.length > 0;
      return reply({ status: answered ? "answered" : "not_confirmed", ...(answered ? {} : { reason: "no_passage" as const }), text, citations, notices });
    }

    if (intent === "section") {
      const number = Number(SECTION.exec(fold(question))![1]);
      const found = await run(tools.get_section, { documentId: "electoral-act-2026", number });
      if (found.sections.length > 0) {
        return reply({ status: "retrieval_only", text: message(language, "retrieval_only"), citations: this.ctx.answers.cite(found.sections.map((s) => s.passageId)), notices: [] });
      }
    }

    if (intent === "vague" && !context?.clarified) {
      const { question: ask } = await run(tools.clarify, { language });
      return reply({ status: "not_confirmed", reason: "clarify", text: ask, citations: [], notices: [] });
    }

    trace.push({ step: "answer", label: "Wrote an answer from the documents and checked it" });
    let result = await delegate(question);
    // One rewrite, only when the code checks rejected the draft and time is left.
    if (result.reason === "grounding_failed" && !budget.expired && budget.deadline - Date.now() > 5_000) {
      trace.push({ step: "revise", label: "Rewrote the answer once" });
      result = await delegate(question, result.diagnostics ?? []);
    }
    return { ...result, trace };
  }

  private async classifyByModel(question: string, input: AskInput, budget: RequestBudget): Promise<Intent> {
    try {
      const r = await this.ctx.router.chat(
        { task: "guard", system: INTENT_SYSTEM_PROMPT, user: question, language: input.language, userId: input.userId, maxTokens: 6 },
        { skipNatlas: input.skipNatlas, budget },
      );
      return /ELECTION_DATE/i.test(r.text) ? "calendar" : "general";
    } catch {
      return "general";
    }
  }
}
