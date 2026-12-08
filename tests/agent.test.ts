import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readCalendar } from "../src/agent/calendar.ts";
import { classifyByRules, Orchestrator } from "../src/agent/orchestrator.ts";
import { buildTools, callTool } from "../src/agent/tools.ts";
import { ContestedTopics } from "../src/core/contested.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { ModelRouter } from "../src/models/router.ts";
import { FeedbackStore } from "../src/server/feedback.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));
const glossary = loadGlossary("data/glossary.json");
const contested = ContestedTopics.load("data/contested.json", glossary, library);
const now = () => new Date("2026-12-08T12:00:00Z");

function setup(compose: (user: string, attempt: number) => string = () => "NOT_IN_SOURCES", intent = "OTHER") {
  const calls: Array<{ task: string; user: string }> = [];
  let attempt = 0;
  const router = new ModelRouter([
    {
      name: "fallback",
      chat: async (r: { task: string; user: string; system: string }) => {
        calls.push({ task: r.task, user: r.user });
        const text = r.system.startsWith("Sort a") ? intent : r.task === "guard" ? "ALLOWED" : r.task === "relevance" ? "YES" : r.task === "restate" ? "election observers" : compose(r.user, attempt++);
        return { text, provenance: { provider: "fallback", model: "m", attribution: null, natlas: false } };
      },
    },
  ]);
  const answers = new AnswerService(library, glossary, router, contested, { claimCheck: false });
  const ctx = { answers, library, glossary, contested, router, now, feedback: new FeedbackStore(join(mkdtempSync(join(tmpdir(), "oc-")), "f.jsonl"), 30) };
  const agent = new Orchestrator(ctx);
  const ask = (question: string, context?: { previousQuestion?: string; clarified?: boolean }, language: "en" | "ha" = "en") =>
    agent.ask({ question, language, detail: "simple", userId: "u", context });
  return { ctx, tools: buildTools(ctx), calls, ask };
}

describe("tools", () => {
  const { tools } = setup();
  it("screen_personal_data", async () => expect((await callTool(tools.screen_personal_data, { text: "call 08031234567" })).kinds).toContain("phone"));
  it("retrieve_sections", async () => expect((await callTool(tools.retrieve_sections, { query: "who may observe an election" })).sections.length).toBeGreaterThan(0));
  it("get_section", async () => {
    expect((await callTool(tools.get_section, { documentId: "electoral-act-2026", number: 47 })).sections[0]!.section).toMatch(/^Section 47\b/);
    expect((await callTool(tools.get_section, { documentId: "electoral-act-2026", number: 999 })).sections).toEqual([]);
  });
  it("glossary_lookup", async () => expect((await callTool(tools.glossary_lookup, { text: "my PVC" })).terms.map((t) => t.id)).toContain("pvc"));
  it("fixed_answer", async () => expect((await callTool(tools.fixed_answer, { question: "What time does voting start?", language: "en" })).topic).toBe("voting-hours"));
  it("election_calendar computes days and deadlines in code from the library", async () => {
    expect(readCalendar(library).length).toBeGreaterThanOrEqual(6);
    const r = await callTool(tools.election_calendar, { deadlineDays: 90 });
    expect(r.events[0]).toMatchObject({ date: "2027-01-16", daysUntil: 39, deadline: { date: "2026-10-18", passed: true } });
  });
  it("check_source_freshness is unknown without a checker", async () => expect((await callTool(tools.check_source_freshness, { documentId: "inec-election-calendar" })).state).toBe("unknown"));
  it("clarify", async () => expect((await callTool(tools.clarify, { language: "ig" })).question).toBeTruthy());
  it("transcribe and speak report unavailability", async () => {
    expect((await callTool(tools.transcribe, { audioBase64: "AAAA", language: "en", userId: "u" })).text).toBeNull();
    expect((await callTool(tools.speak, { text: "hello", language: "en", userId: "u" })).audioBase64).toBeNull();
  });
  it("report_feedback", async () => expect((await callTool(tools.report_feedback, { answerId: "a", language: "en", problem: "wrong" })).id).toBeTruthy());
  it("rejects input that does not match the schema", async () => {
    await expect(callTool(tools.get_section, { documentId: "x", number: -1 })).rejects.toThrow();
  });
});

describe("orchestrator", () => {
  it("answers an election date from the calendar with no model call, with a trace", async () => {
    const { ask, calls } = setup();
    const r = await ask("When is the presidential election?");
    expect(r.status).toBe("answered");
    expect(r.text).toContain("2027-01-16 (39 days from today)");
    expect(r.citations[0]!.documentId).toBe("inec-election-calendar");
    expect(r.trace.map((t) => t.step)).toContain("election_calendar");
    expect(calls).toEqual([]);
  });
  it("says so when the date is not in the sources", async () => {
    expect((await setup().ask("When does PVC collection start?")).status).toBe("not_confirmed");
  });
  it("asks the model only for an ambiguous date question", async () => {
    expect(classifyByRules("When must I register before the election?")).toBe("ambiguous");
    const { ask, calls } = setup(undefined, "ELECTION_DATE");
    expect((await ask("When must I register before the election?")).status).toBe("answered");
    expect(calls).toHaveLength(1);
  });
  it("shows a requested section", async () => {
    const r = await setup().ask("What does section 47 say?");
    expect(r.status).toBe("retrieval_only");
    expect(r.citations[0]!.section).toMatch(/^Section 47\b/);
  });
  it("clarifies once only", async () => {
    const { ask } = setup();
    expect((await ask("registration?")).reason).toBe("clarify");
    expect((await ask("registration?", { clarified: true })).reason).not.toBe("clarify");
  });
  it("reads a follow-up with the previous question, and screens both", async () => {
    const { ask, calls } = setup();
    const r = await ask("what about observers?", { previousQuestion: "Who may be admitted into a polling unit?" });
    expect(r.trace.map((t) => t.step)).toContain("follow_up");
    expect(calls.find((c) => c.task === "compose")!.user).toContain("admitted into a polling unit");
    const leak = setup();
    expect((await leak.ask("what about observers?", { previousQuestion: "my phone is 08031234567" })).reason).toBe("personal_data");
    expect(leak.calls).toEqual([]);
  });
  it("refuses partisan questions and answers fixed topics as before", async () => {
    expect((await setup().ask("Who should I vote for?")).reason).toBe("partisan");
    expect((await setup().ask("What time does voting start?")).topic).toBe("voting-hours");
  });
  it("rewrites once after a rejected draft, never twice", async () => {
    const { ask, calls } = setup(() => "Observers pay 5000000 naira [P1].");
    const r = await ask("Who may observe an election?");
    expect(r.reason).toBe("grounding_failed");
    expect(calls.filter((c) => c.task === "compose")).toHaveLength(2);
    expect(calls.filter((c) => c.task === "guard")).toHaveLength(1);
    expect(r.trace.filter((t) => t.step === "revise")).toHaveLength(1);
  });
  it("puts only fixed labels in the trace", async () => {
    const r = await setup(() => "SECRET MODEL TEXT [P1].").ask("Who may observe an election?");
    expect(JSON.stringify(r.trace)).not.toContain("SECRET");
  });
});
