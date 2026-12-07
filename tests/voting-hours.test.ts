import { describe, expect, it } from "vitest";
import { ContestedTopics } from "../src/core/contested.ts";
import { checkFigures, timeMentions } from "../src/core/figures.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { ModelRouter } from "../src/models/router.ts";

const library = buildLibrary("sources/manifest.json");
const glossary = loadGlossary("data/glossary.json");
const contested = ContestedTopics.load("data/contested.json", glossary, library);
const svc = new AnswerService(library, glossary, new ModelRouter([]), contested);
const ask = (question: string, language: "en" | "ha" | "yo" | "ig" = "en") => svc.ask({ question, language, detail: "simple", userId: "u" });

describe("fixed answer: opening and closing times", () => {
  it.each([
    ["What time do polling units open and close?", "en"],
    ["What time can I vote on election day?", "en"],
    ["When do the polls close?", "en"],
    ["Wetin be the time wey polling unit dey open and close?", "en"],
    ["Karfe nawa ake bude wuraren zaɓe da kulfe su?", "ha"],
    ["Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?", "yo"],
    ["Kedu oge ndị ebe a na-atụ vootu na-emeghe ma na-emechi?", "ig"],
  ] as const)("gets the fixed text: %s", async (q, lang) => {
    const r = await ask(q, lang);
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("contested");
    expect(r.notices).not.toContain("contested");
    expect(r.text).toContain("8.30am");
    expect(r.text).toContain("2:30pm");
    expect(r.text).toContain("inecnigeria.org");
    const s = r.citations.map((c) => c.section).join(" | ");
    expect(s).toContain("Page 11");
    expect(s).toContain("Election Day Directives");
    expect(s).toContain("Section 45");
    expect(s).toContain("Section 59");
    expect(s).toContain("Page 10");
  });

  it("every language's text never gives 8:30 as a closing time or 8:00 as the voting start", async () => {
    for (const lang of ["en", "ha", "yo", "ig"] as const) {
      const t = contested.match("What time do polling units open and close?")!.topic.message[lang];
      const times = timeMentions(t);
      expect(times.some((m) => m.role === "close" && m.minutes === 8 * 60 + 30), lang).toBe(false);
      expect(times.some((m) => m.role === "open" && m.minutes === 8 * 60), lang).toBe(false);
      expect(times.some((m) => m.role === "open" && m.minutes === 8 * 60 + 30), lang).toBe(true);
      expect(times.some((m) => m.role === "close" && m.minutes === 2 * 60 + 30), lang).toBe(true);
    }
  });

  it("the live-failure wording cannot come out: the drafted answer is replaced", () => {
    for (const a of [
      "Polling units open at 8:00 AM and close at 8:30 AM. They reopen after the closing of the poll for counting votes. [1], [2]",
      "The voting centers open at 8:00 am or at a time prescribed by the Commission and close officially at 8:30 am. [1]",
    ])
      expect(contested.matchAnswer(a)?.topic.id).toBe("voting-hours");
  });

  it("does not catch other time questions", () => {
    for (const q of ["When does voter registration close?", "What is the deadline to transfer my registration?", "How do I find my polling unit?"])
      expect(contested.match(q)?.topic.id, q).not.toBe("voting-hours");
  });

  it("still lets the queue-at-close question go to its own topic", () => {
    expect(contested.match("I am in the queue when the poll closes at 2:30. Can I still vote?")?.topic.id).toBe("queue-at-close-of-poll");
  });
});

describe("figure check (deterministic)", () => {
  const passages =
    "On election day, accreditation and voting shall commence at 8.30am and close at 2:30pm or as maybe determined by the Commission. Between 8:00am and 8:30am the Presiding Officer shall open and display the empty ballot box. An application shall be made not later than 90 days before the date of an election.";
  it("accepts the supported times and amounts", () => {
    expect(checkFigures("Voting opens at 8:30 AM and closes at 2:30 PM.", passages).ok).toBe(true);
    expect(checkFigures("Voting runs from 8:30 am to 2:30 pm.", passages).ok).toBe(true);
    expect(checkFigures("Apply at least ninety days before the election, that is 90 days.", passages).ok).toBe(true);
  });
  it("rejects the live failure: both times appear in the passages, but not as open and close", () => {
    const r = checkFigures("Polling units open at 8:00 AM and close at 8:30 AM.", passages);
    expect(r.ok).toBe(false);
    expect(r.problems.join(" ")).toMatch(/close time: 8:30/);
  });
  it("rejects an amount in words that the passages do not state, and a wrong unit", () => {
    expect(checkFigures("Apply sixty days before.", passages).ok).toBe(false);
    expect(checkFigures("Apply 90 weeks before.", passages).ok).toBe(false);
  });
  it("checks Hausa and Igbo closing words", () => {
    expect(checkFigures("Ana rufe su a karfe 8:30 na safe.", passages).ok).toBe(false);
    expect(checkFigures("Na-emechi n'elekere 8:30 nke ụtụtụ.", passages).ok).toBe(false);
    expect(checkFigures("Ana buɗe su da ƙarfe 8:30 na safe.", passages).ok).toBe(true);
  });
});

describe("figure check in the pipeline", () => {
  const stub = (answer: string) => ({
    name: "fallback" as const,
    async chat(req: { task: string }) {
      const text = req.task === "guard" ? "ALLOWED" : req.task === "restate" ? "" : req.task === "relevance" ? "YES" : req.task === "claims" ? "1 SUPPORTED" : answer;
      return { text, provenance: { provider: "fallback" as const, model: "m", attribution: null, natlas: false } };
    },
  });
  const run = (answer: string, figureCheck?: boolean) =>
    new AnswerService(library, glossary, new ModelRouter([stub(answer) as never]), null, { claimCheck: false, ...(figureCheck === undefined ? {} : { figureCheck }) }).ask({
      question: "Can I transfer my registration to a new location?",
      language: "en",
      detail: "simple",
      userId: "u",
    });

  it("falls back to the passages with a notice when a figure is not in the cited passages", async () => {
    const r = await run("Apply not later than sixty days before the election [P1].");
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("figures_unverified");
    expect(r.diagnostics?.join(" ")).toMatch(/amount not in cited passages/);
  });
  it("keeps an answer that has no unsupported figure", async () => {
    const r = await run("You can ask to be entered on the Transferred Voters List [P1].");
    expect(r.status).toBe("answered");
  });
  it("can be switched off", async () => {
    const r = await run("Apply not later than sixty days before the election [P1].", false);
    expect(r.status).toBe("answered");
  });
});
