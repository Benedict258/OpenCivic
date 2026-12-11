import { describe, expect, it } from "vitest";
import { ContestedTopics } from "../src/core/contested.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { ModelRouter } from "../src/models/router.ts";

const library = buildLibrary("sources/manifest.json");
const glossary = loadGlossary("data/glossary.json");
const contested = ContestedTopics.load("data/contested.json", glossary, library);
const svc = new AnswerService(library, glossary, new ModelRouter([]), contested);
const ask = (question: string, language: "en" | "ha" | "yo" | "ig" = "en") => svc.ask({ question, language, detail: "simple", userId: "u" });
const sectionsCited = (r: Awaited<ReturnType<typeof ask>>) => r.citations.map((c) => c.section).join(" | ");

describe("fixed answer: finding your polling unit", () => {
  it.each([
    ["How do I find my polling unit?", "en"],
    ["How I go find my polling unit?", "en"],
    ["Ta ya zan gano wajen da zan yi zaɓe (polling unit)?", "ha"],
    ["Bawo ni ṣe le mọ ibùdó ìdibò tèmí?", "yo"],
    ["Kedu ka m ga-esi chọta ebe m ga-atụ vootu?", "ig"],
  ] as const)("gets the fixed text, not a model answer: %s", async (q, lang) => {
    const r = await ask(q, lang);
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("contested");
    expect(r.notices).not.toContain("contested");
    expect(r.text).toContain("inecnigeria.org");
    expect(r.text).toMatch(/40\(2\)/);
    const s = sectionsCited(r);
    expect(s).toContain("Section 40");
    expect(s).toContain("Section 56");
    expect(s).toContain("Section 44");
    expect(s).toContain("Page 10");
    if (lang === "en") expect(r.text).toContain("do not say how a voter can look up");
  });

  it("does not catch other polling-unit questions", () => {
    for (const q of ["What time do polling units open and close?", "What are the rules on conduct at polling units?", "Who can enter a polling unit?"])
      expect(contested.match(q)?.topic.id, q).not.toBe("find-polling-unit");
  });

  it("replaces a drafted answer that says to look it up on the voter's card or with local officials", () => {
    const a = "You can usually find your polling unit on your Voter's Card or by checking with local electoral officials [P1].";
    expect(contested.matchAnswer(a)?.topic.id).toBe("find-polling-unit");
    expect(contested.matchAnswer("Bring your PVC to your polling unit [P1].")).toBeNull();
  });
});

describe("fixed answer: transferring registration (s.13)", () => {
  it.each([
    ["Can I transfer my registration to a new location?", "en"],
    ["I fit move my registration go new place?", "en"],
    ["Zan iya mayar da rajistata zuwa sabon wuri?", "ha"],
    ["Ṣé mo le yi fukọsilẹ mi pọ̀ sí ibi tuntun?", "yo"],
    ["M nwere ike ịgarfere ndebanye aha m gaa na ebe ọhụrụ?", "ig"],
  ] as const)("gets the fixed text with s.13 cited: %s", async (q, lang) => {
    const r = await ask(q, lang);
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("contested");
    expect(r.notices).not.toContain("contested");
    expect(r.text).toContain("13(2)");
    expect(r.text).toContain("90");
    expect(r.text).not.toMatch(/proof of residency/i);
    // Two s.13 passages plus the calendar page that dates the 90-day cutoff.
    expect(r.citations.length).toBe(3);
    expect(sectionsCited(r)).toContain("Section 13");
    expect(sectionsCited(r)).toContain("Election calendar");
  });

  it("leaves an unrelated question that mentions residency unchanged", () => {
    for (const q of [
      "Do I need to be resident in Nigeria to register to vote?",
      "What counts as proof of residency for voting?",
      "I am a resident of Lagos. How do I register?",
    ])
      expect(contested.match(q), q).toBeNull();
  });

  it("does not replace a drafted answer just because it says proof of residency", () => {
    expect(contested.matchAnswer("You may be asked for proof of residency when you register [P1].")).toBeNull();
  });
});

describe("fixed answers that quote a 90-day cutoff say it has passed for the scheduled elections", () => {
  // The cutoff dates in the text must be exactly 90 days before the dates on the cited calendar page.
  const calendar = library.passages.find((p) => p.documentId === "inec-election-calendar" && p.section === "Election calendar")!;
  const scheduled = ["Presidential / National Assembly Election", "Governorship / State House Of Assembly Election"].map((name) => {
    const m = new RegExp(`${name.replace(/[/]/g, "\\/")}[^]*?Scheduled date: (\\w+ \\d{1,2}, \\d{4})`).exec(calendar.text);
    return new Date(`${m![1]} UTC`);
  });
  const minus90 = (d: Date) => new Date(d.getTime() - 90 * 86_400_000);
  const cutoffs = scheduled.map(minus90).map((d) => `${d.getUTCDate()} ${d.toLocaleString("en", { month: "long", timeZone: "UTC" })} ${d.getUTCFullYear()}`);

  it("the stated cutoffs match the calendar page", () => {
    expect(cutoffs).toEqual(["18 October 2026", "8 November 2026"]);
  });

  it.each([
    ["I lost my voter card, what can I do?", "lost-damaged-card", "section 18 deadline"],
    ["How do I transfer my registration to another state?", "transfer-registration", "section 13(2) deadline"],
  ] as const)("%s", async (q, topic, deadline) => {
    const r = await ask(q);
    expect(r.topic).toBe(topic);
    for (const c of cutoffs) expect(r.text).toContain(c);
    expect(r.text).toContain("16 January 2027");
    expect(r.text).toContain("6 February 2027");
    expect(r.text).toContain(`${deadline} for those two elections has passed`);
    expect(sectionsCited(r)).toContain("Election calendar");
  });

  it.each(["ha", "yo", "ig"] as const)("the %s draft carries the same dates (unreviewed, needs native speaker)", (lang) => {
    for (const id of ["lost-damaged-card", "transfer-registration"]) {
      const text = contested.byId(id)!.topic.message[lang];
      for (const n of ["16", "2027", "18", "2026", "8", "6"]) expect(text).toContain(n);
      expect(text).toContain("(Presidential / National Assembly)");
    }
  });
});
