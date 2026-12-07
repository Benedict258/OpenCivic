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
    expect(r.citations.length).toBe(2);
    expect(sectionsCited(r)).toContain("Section 13");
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
