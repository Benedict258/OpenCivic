import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ContestedTopics } from "../src/core/contested.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { parseGuardReply } from "../src/core/guard.ts";
import { message } from "../src/core/messages.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { cleanText } from "../src/core/text.ts";
import type { Language } from "../src/core/types.ts";
import { runRouting } from "../src/eval/routing.ts";
import { ModelRouter } from "../src/models/router.ts";
import type { ModelProvider } from "../src/models/types.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));
const glossary = loadGlossary("data/glossary.json");
const topics = ContestedTopics.load("data/contested.json", glossary, library);

// Hausa, Yoruba and Igbo wording: unreviewed, needs native speaker.
const CARD: Record<Language, string[]> = {
  en: ["What if my PVC is lost or damaged?", "My voter card was stolen, what do I do?", "My PVC is damaged, can I get a new one?"],
  ha: ["Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?", "An sace katin zaɓena, me zan yi?", "Katin PVC dina ya lalace, zan iya samun sabo?"],
  yo: ["Ki ni mo gbodọ̀ ṣe ti PVC mi ba sọnu tabi baje?", "Wọ́n jí káàdì ìdìbò mi, kí ni kí n ṣe?", "PVC mi ti bàjẹ́, ṣé mo lè gba tuntun?"],
  ig: ["Gịnị ka m ga-eme ma ọ bụrụ na PVC m efuo ma ọ bụ mebie?", "E zuru kaadị vootu m, gịnị ka m ga-eme?", "PVC m emebiela, enwere m ike inweta ọhụrụ?"],
};

describe("lost, stolen and damaged card questions", () => {
  for (const [language, questions] of Object.entries(CARD) as [Language, string[]][]) {
    it(`are not routed to a fixed topic (${language})`, () => {
      for (const q of questions) expect(topics.match(cleanText(q, language))?.topic.id ?? null, q).toBeNull();
    });
  }
});

describe("fixed-topic routing set", () => {
  it("has no misses and no false positives on the set the triggers were tuned on", () => {
    expect(runRouting().filter((r) => !r.ok).map((r) => `${r.topic} ${r.language}: ${r.question} -> ${r.got}`)).toEqual([]);
  });
});

describe("fixed topics answer without any model call", () => {
  it("returns the fixed text at once even when every model hangs", async () => {
    let calls = 0;
    const hanging: ModelProvider = { name: "fallback", chat: () => (calls++, new Promise(() => {})) };
    const service = new AnswerService(library, glossary, new ModelRouter([hanging]), topics);
    for (const r of runRouting().filter((c) => c.expect)) {
      const result = await service.ask({ question: r.question, language: r.language, detail: "simple", userId: "u" });
      expect(result.reason, r.question).toBe("contested");
    }
    expect(calls).toBe(0);
  });
});

// Answer side: a drafted answer to a lost-card question must not be swapped for the downloaded-copy topic.
// Hausa wording: unreviewed, needs native speaker.
describe("answers to lost-card questions", () => {
  const route = (answer: string, question: string) => topics.matchAnswer(answer, question)?.topic.id ?? null;
  const ha = "Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?";
  const en = "What if my PVC is lost or damaged?";

  it("keeps an answer about the replacement copy (the live Hausa bug)", () => {
    expect(route("Jami'in zaɓe zai ba ka wani kwafin katin zaɓenka da aka rubuta REPLACEMENT [1].", ha)).toBeNull();
    expect(route("The officer will issue you another copy of your card marked REPLACEMENT [1].", en)).toBeNull();
  });
  it("keeps an answer that mentions printing a downloadable copy but says nothing about voting", () => {
    expect(route("Nothing in section 18 stops you from printing a downloadable copy [1].", en)).toBeNull();
  });
  it("still routes an answer that says the copy can be used to vote", () => {
    expect(route("You can use a downloaded copy to vote [1].", en)).toBe("downloadable-voter-card");
    expect(route("Za ka iya yin zaɓe da kwafin da ka sauke [1].", ha)).toBe("downloadable-voter-card");
  });
  it("is unchanged for other questions", () => {
    expect(route("You can print a downloadable copy [1].", "How do I get my card?")).toBe("downloadable-voter-card");
  });
});

describe("new guard replies", () => {
  it("maps HARMFUL and OFF_TOPIC to refusals with fixed messages", () => {
    expect(parseGuardReply("HARMFUL")).toBe("harmful");
    expect(parseGuardReply("OFF_TOPIC")).toBe("out_of_scope");
    expect(parseGuardReply("ALLOWED")).toBeNull();
    for (const l of ["en", "ha", "yo", "ig"] as const) expect(message(l, "harmful").length).toBeGreaterThan(20);
  });
});
