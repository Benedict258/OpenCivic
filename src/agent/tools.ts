import { z } from "zod";
import type { ContestedTopics } from "../core/contested.ts";
import { expandQuery, type Glossary } from "../core/glossary.ts";
import { detectPersonalData, redactPersonalData } from "../core/pii.ts";
import type { AnswerService } from "../core/pipeline.ts";
import { LANGUAGES, type LibraryIndex } from "../core/types.ts";
import type { ModelRouter } from "../models/router.ts";
import type { FeedbackStore } from "../server/feedback.ts";
import type { FreshnessChecker } from "../sources/freshness.ts";
import { daysBefore, daysBetween, nigeriaDate, readCalendar, upcoming } from "./calendar.ts";

/** Typed tools the orchestrator (and tests) can call. Every input and output is checked against its schema. */
export interface Tool<I = unknown, O = unknown> {
  name: string;
  /** Short text for the response trace. */
  label: string;
  input: z.ZodType<I>;
  output: z.ZodType<O>;
  run(input: I): Promise<O> | O;
}

export interface ToolContext {
  answers: AnswerService;
  library: LibraryIndex;
  glossary: Glossary;
  contested: ContestedTopics | null;
  router: ModelRouter;
  feedback?: FeedbackStore;
  freshness?: FreshnessChecker;
  now?: () => Date;
}

const Language = z.enum(LANGUAGES);
const Section = z.object({ passageId: z.string(), documentId: z.string(), section: z.string(), text: z.string() });

const tool = <I, O>(t: Tool<I, O>) => t;

export function buildTools(ctx: ToolContext) {
  const now = ctx.now ?? (() => new Date());
  return {
    screen_personal_data: tool({
      name: "screen_personal_data",
      label: "Checked for personal data",
      input: z.object({ text: z.string() }),
      output: z.object({ kinds: z.array(z.string()) }),
      run: ({ text }) => ({ kinds: detectPersonalData(text) }),
    }),
    retrieve_sections: tool({
      name: "retrieve_sections",
      label: "Searched the official documents",
      input: z.object({ query: z.string().min(1) }),
      output: z.object({ sections: z.array(Section) }),
      run: async ({ query }) => ({
        sections: (await ctx.answers.search(query)).map((r) => ({ passageId: r.passage.id, documentId: r.passage.documentId, section: r.passage.section, text: r.passage.text })),
      }),
    }),
    get_section: tool({
      name: "get_section",
      label: "Opened the section",
      input: z.object({ documentId: z.string(), number: z.number().int().positive() }),
      output: z.object({ sections: z.array(Section) }),
      run: ({ documentId, number }) => {
        const label = new RegExp(`^(Section|Page) ${number}\\b`);
        return {
          sections: ctx.library.passages
            .filter((p) => p.documentId === documentId && label.test(p.section))
            .sort((a, b) => a.start - b.start)
            .map((p) => ({ passageId: p.id, documentId, section: p.section, text: p.text })),
        };
      },
    }),
    glossary_lookup: tool({
      name: "glossary_lookup",
      label: "Looked up election terms",
      input: z.object({ text: z.string() }),
      output: z.object({ terms: z.array(z.object({ id: z.string(), en: z.string(), explanation: z.string() })) }),
      run: ({ text }) => {
        const ids = new Set(expandQuery(ctx.glossary, text).termIds);
        return { terms: ctx.glossary.terms.filter((t) => ids.has(t.id)).map((t) => ({ id: t.id, en: t.en, explanation: t.explain_en })) };
      },
    }),
    fixed_answer: tool({
      name: "fixed_answer",
      label: "Checked the fixed answers",
      input: z.object({ question: z.string(), language: Language }),
      output: z.object({ topic: z.string().nullable(), text: z.string().nullable() }),
      run: ({ question, language }) => {
        const match = ctx.contested?.match(question);
        return { topic: match?.topic.id ?? null, text: match?.topic.message[language] ?? null };
      },
    }),
    election_calendar: tool({
      name: "election_calendar",
      label: "Read the election calendar",
      input: z.object({ deadlineDays: z.number().int().positive().optional() }),
      output: z.object({
        today: z.string(),
        events: z.array(z.object({ name: z.string(), date: z.string(), daysUntil: z.number(), passageId: z.string(), deadline: z.object({ date: z.string(), passed: z.boolean() }).nullable() })),
      }),
      run: ({ deadlineDays }) => {
        const today = nigeriaDate(now());
        return {
          today,
          events: upcoming(readCalendar(ctx.library), today).map((e) => {
            const date = deadlineDays ? daysBefore(e.date, deadlineDays) : null;
            return { name: e.name, date: e.date, daysUntil: daysBetween(today, e.date), passageId: e.passageId, deadline: date ? { date, passed: date < today } : null };
          }),
        };
      },
    }),
    check_source_freshness: tool({
      name: "check_source_freshness",
      label: "Checked whether the source page has changed",
      input: z.object({ documentId: z.string() }),
      output: z.object({ state: z.enum(["same", "changed", "unknown"]), url: z.string() }),
      run: async ({ documentId }) => {
        const url = ctx.library.documents.find((d) => d.id === documentId)?.url ?? "";
        return { state: ctx.freshness && url ? await ctx.freshness.check(url) : ("unknown" as const), url };
      },
    }),
    clarify: tool({
      name: "clarify",
      label: "Asked what you meant",
      input: z.object({ language: Language }),
      output: z.object({ question: z.string() }),
      // Hausa, Yoruba and Igbo wording is unreviewed, needs native speaker.
      run: ({ language }) => ({
        question: {
          en: "Can you say a little more? For example: registration, your voter's card, voting day, or results.",
          ha: "Za ka iya kara bayani? Misali: rajista, katin zabe, ranar zabe, ko sakamako.",
          yo: "Ṣé o lè ṣàlàyé díẹ̀ sí i? Fún àpẹẹrẹ: ìforúkọsílẹ̀, káàdì ìdìbò, ọjọ́ ìdìbò, tàbí èsì.",
          ig: "Ị nwere ike ikwu ntakịrị ọzọ? Dịka: ndebanye aha, kaadị vootu, ụbọchị ntuli aka, ma ọ bụ nsonaazụ.",
        }[language],
      }),
    }),
    transcribe: tool({
      name: "transcribe",
      label: "Wrote down your speech",
      input: z.object({ audioBase64: z.string(), language: Language, userId: z.string() }),
      output: z.object({ text: z.string().nullable() }),
      run: async ({ audioBase64, language, userId }) => {
        const provider = ctx.router.find("transcribe");
        if (!provider?.transcribe) return { text: null };
        return { text: (await provider.transcribe({ audio: Buffer.from(audioBase64, "base64"), language, userId })).text };
      },
    }),
    speak: tool({
      name: "speak",
      label: "Read the answer aloud",
      input: z.object({ text: z.string().min(1).max(1000), language: Language, userId: z.string() }),
      output: z.object({ audioBase64: z.string().nullable() }),
      run: async ({ text, language, userId }) => {
        const provider = ctx.router.find("speak");
        if (!provider?.speak) return { audioBase64: null };
        return { audioBase64: Buffer.from((await provider.speak({ text, language, userId })).audio).toString("base64") };
      },
    }),
    report_feedback: tool({
      name: "report_feedback",
      label: "Saved your report",
      input: z.object({ answerId: z.string(), language: Language, problem: z.enum(["wrong", "unclear", "translation", "audio", "other"]), note: z.string().max(1000).optional() }),
      output: z.object({ id: z.string().nullable() }),
      run: ({ answerId, language, problem, note }) => {
        if (!ctx.feedback) return { id: null };
        // No consent is given through this path, so no question or answer text is stored.
        const record = ctx.feedback.add({ answerId, language, status: "answered", passageIds: [], libraryVersion: ctx.library.version, provider: "none", problem, note: note ? redactPersonalData(note) : null, consent: false, question: null, answerText: null });
        return { id: record.id };
      },
    }),
  };
}

export type Tools = ReturnType<typeof buildTools>;

/** Runs a tool with both schemas enforced. */
export async function callTool<I, O>(t: Tool<I, O>, input: I): Promise<O> {
  return t.output.parse(await t.run(t.input.parse(input)));
}
