import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkAnswer } from "../src/core/answer-checks.ts";
import { ContestedTopics } from "../src/core/contested.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { ModelRouter } from "../src/models/router.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));
const glossary = loadGlossary("data/glossary.json");
const topics = ContestedTopics.load("data/contested.json", glossary, library);
const check = (answer: string, cited = "", question = "How do I find my polling unit?") => checkAnswer(answer, cited, question)?.check ?? null;

describe("answer checks", () => {
  it("catches invented ways to find a polling unit, only for polling-unit questions", () => {
    const answer = "To find your polling unit, check where you registered. You can find this on your Voter's Card or by asking local electoral officials.";
    expect(check(answer)).toBe("polling_unit_lookup");
    expect(check("The documents do not say how to find your polling unit on your voter's card.")).toBeNull();
    expect(check(answer, "electoral officials office", "Am I registered?")).toBeNull();
  });
  it("catches extra documents for a transfer, not documents for registration", () => {
    expect(check("To transfer your registration, provide proof of residency and your voter's card.", "", "Can I transfer?")).toBe("transfer_documents");
    expect(check("To transfer your registration, attach a copy of your voter's card.", "", "Can I transfer?")).toBeNull();
    expect(check("To register, bring your passport.", "", "How do I register?")).toBeNull();
  });
  it("catches wrong opening and closing times and accepts the documented ones", () => {
    expect(check("Polling units open at 8:00 AM and close at 8:30 AM.")).toBe("voting_hours");
    expect(check("Voting opens at 8:30am and closes at 2:30pm.")).toBeNull();
  });
  it("catches an office or website no cited passage names", () => {
    expect(check("Visit your local INEC office.", "The Commission shall keep a register.", "How do I register?")).toBe("unsupported_place");
    expect(check("Apply at the electoral office.", "apply in person to the electoral officer", "How do I apply?")).toBeNull();
    expect(check("See the INEC website.", "published on its official website", "Where is the list?")).toBeNull();
  });
});

describe("proposed extra patterns (off by default; wording unreviewed, needs native speaker)", () => {
  const extra = (answer: string, question = "Where is information?", cited = "") => checkAnswer(answer, cited, question, { registration: true, patterns: true })?.check ?? null;
  it("catches Yoruba and Igbo website claims the first patterns miss", () => {
    const yo = "O le ṣayẹwo eyi lori ayelujara lori oju opo wẹẹbu INEC.";
    expect(checkAnswer(yo, "", "?")).toBeNull();
    expect(extra(yo)).toBe("unsupported_place");
    expect(extra("Gaa na weebụsaịtị INEC.")).toBe("unsupported_place");
    expect(extra(yo, "?", "published on its official website")).toBeNull();
  });
  it("catches wrong ways of checking registration only for that question", () => {
    const wrong = "Find your local election office or polling station.";
    expect(extra(wrong, "How do I check if I am registered to vote?")).toBe("registration_check");
    expect(extra("The documents do not explain how to use a polling station for this.", "Am I registered?")).toBeNull();
    expect(extra("The Presiding Officer is at the polling unit.", "Who runs a polling unit?")).toBeNull();
  });
});

describe("registration check for English only", () => {
  it("applies to English answers and no others", async () => {
    const draft = "To check if you are registered, find the polling station [P1].";
    const router = new ModelRouter([{ name: "fallback", chat: async (r: { task: string }) => ({ text: r.task === "guard" ? "ALLOWED" : r.task === "relevance" ? "YES" : r.task === "restate" ? "check if registered to vote" : draft, provenance: { provider: "fallback", model: "m", attribution: null, natlas: false } }) }]);
    const service = new AnswerService(library, glossary, router, topics, { claimCheck: false, registrationCheck: true });
    const ask = (language: "en" | "ha") => service.ask({ question: "How do I check if I am registered to vote?", language, detail: "simple", userId: "u" });
    expect((await ask("en")).notices).toContain("claims_unverified");
    expect((await ask("ha")).notices).not.toContain("claims_unverified");
  });
});

describe("answer checks in the pipeline", () => {
  const model = (answer: string) =>
    new ModelRouter([{ name: "fallback", chat: async (r: { task: string }) => ({ text: r.task === "guard" ? "ALLOWED" : r.task === "relevance" ? "YES" : answer, provenance: { provider: "fallback", model: "m", attribution: null, natlas: false } }) }]);
  const ask = (answer: string, options = {}, question = "Who can observe an election at a polling unit?") =>
    new AnswerService(library, glossary, model(answer), topics, { claimCheck: false, ...options }).ask({ question, language: "en", detail: "simple", userId: "u" });

  it("shows passages with a notice when no fixed text matches", async () => {
    const r = await ask("Observers may call the toll-free hotline [P1].");
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("claims_unverified");
  });
  it("replaces wrong hours with the fixed hours text", async () => {
    const r = await ask("Polling units open at 8:00am and close at 8:30am [P1].", {}, "What does the Presiding Officer do between 8:00am and 8:30am before accreditation?");
    expect(r.reason).toBe("contested");
    expect(r.text).toBe(topics.byId("voting-hours")!.topic.message.en);
  });
  it("can be switched off", async () => {
    const r = await ask("Observers may call the toll-free hotline [P1].", { answerChecks: false, figureCheck: false });
    expect([r.status, r.diagnostics]).toEqual(["answered", undefined]);
  });
});
