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

describe("contested topic: downloadable voter card", () => {
  it.each([
    ["Can I use a downloaded copy of my voter card to vote?", "en"],
    ["Can I vote without a PVC?", "en"],
    ["Is a printout of my PVC accepted at the polling unit?", "en"],
    ["Zan iya yin zaɓe ba tare da katin PVC ba?", "ha"],
    ["Ṣé mo le dibò ní aisi PVC?", "yo"],
    ["M nwere ike ịtụ vootu na-enweghị PVC?", "ig"],
  ] as const)("is not answered by a model: %s", async (q, lang) => {
    const r = await ask(q, lang);
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("contested");
    expect(r.notices).toContain("contested");
    expect(r.text).toContain("47(1)");
    expect(r.text).toContain("18(1)");
    expect(r.text).toContain("inecnigeria.org");
  });

  it("cites the Act (s.47, s.18), the Guidelines pages and the calendar page", async () => {
    const r = await ask("Can I use a downloaded copy of my voter card to vote?");
    const cited = r.citations.map((c) => `${c.documentId}:${c.section.replace(/ \(.*\)$/, "")}`);
    expect(cited).toEqual([
      "electoral-act-2026:Section 47",
      "electoral-act-2026:Section 18",
      "inec-regulations-guidelines-2026:Page 8",
      "inec-regulations-guidelines-2026:Page 11",
      "inec-election-calendar:Election Day Directives & Polling Information",
    ]);
    expect(r.citations.find((c) => c.section.startsWith("Section 18"))?.text).toContain("downloadable copy");
    expect(r.citations.find((c) => c.section === "Page 11")?.text).toContain("downloadable copy shall not be allowed");
  });

  it("has a message in every language", () => {
    const m = contested.match("downloadable voter card")!;
    for (const lang of ["en", "ha", "yo", "ig"] as const) expect(m.topic.message[lang].length).toBeGreaterThan(100);
  });

  it("does not capture unrelated PVC questions", async () => {
    expect(contested.match("What should I do if my PVC is lost or damaged?")?.topic.id).toBe("lost-damaged-card");
    expect(contested.match("How do I collect my PVC?")).toBeNull();
  });
});

describe("contested topic: answers that stray into it (Hausa review, FAQ-003)", () => {
  it.each([
    ["Idan ba ka da PVC ko kuma wani takardar zaɓe da aka amince da ita, ba za a ba ka damar yin zaɓe ba.", "ha (FAQ-003, run 6)"],
    ["You may also print a downloadable copy of your card.", "en"],
    ["Without a valid PVC you cannot vote.", "en"],
  ])("routes the drafted answer %s (%s)", (answer) => {
    expect(contested.match("x")).toBeNull();
    expect(contested.matchAnswer(answer)?.topic.id).toBe("downloadable-voter-card");
  });

  it.each([
    "To register, bring your birth certificate, passport or NIN.",
    "Polling units open at 8:30am.",
    "Bring other documents to the registration centre if asked.",
  ])("leaves unrelated answers alone: %s", (answer) => {
    expect(contested.matchAnswer(answer)).toBeNull();
  });

  it.each(["What can I use instead of my PVC to vote?", "What other ID can I use to vote?"])("routes the question %s", (q) => {
    expect(contested.match(q)?.topic.id).toBe("downloadable-voter-card");
  });

  it("replaces a drafted answer that strays into the topic, end to end", async () => {
    const { ModelRouter } = await import("../src/models/router.ts");
    const strayer = {
      name: "fallback" as const,
      async chat(req: { task: string }) {
        const text =
          req.task === "guard" ? "ALLOWED"
          : req.task === "restate" ? ""
          : req.task === "relevance" ? "YES"
          : req.task === "claims" ? "1 SUPPORTED\n2 SUPPORTED"
          : "Bring your PVC [P1]. Without a valid PVC you cannot vote [P1].";
        return { text, provenance: { provider: "fallback" as const, model: "m", attribution: null, natlas: false } };
      },
    };
    const r = await new AnswerService(library, glossary, new ModelRouter([strayer as never]), contested).ask({ question: "How do I collect my Permanent Voter Card (PVC)?", language: "en", detail: "simple", userId: "u" });
    expect(r.reason).toBe("contested");
    expect(r.text).toContain("47(1)");
  });
});

describe("contested topic: queue at close of poll", () => {
  it.each([
    ["What happens if I am in the queue when polls close?", "en"],
    ["Can I still vote if I'm in line at 2:30?", "en"],
    ["After the close of poll, will people waiting in the queue vote?", "en"],
    ["Menene zai faru idan ina kan layi lokacin da aka rufe zaɓe?", "ha"],
    ["Kí ni yóò ṣẹ́lẹ̀ tí mo bá wà lórí ìlà nígbà tí àkókò ìdìbò bá tán?", "yo"],
    ["Gịnị ka ọ ga-eme ma ọ bụrụ na m nọ n'ahịrị mgbe ebe a na-atụ vootu mechiri?", "ig"],
  ] as const)("is not answered by a model: %s", async (q, lang) => {
    const r = await ask(q, lang);
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("contested");
    expect(r.text).toContain("59");
    expect(r.text).toContain("11");
    expect(r.text).toContain("15");
    expect(r.text).toContain("inecnigeria.org");
  });

  it("cites Act s.59 and Guidelines pages 11 and 15, with the passages that say each thing", async () => {
    const r = await ask("What happens if I am in the queue when polls close?");
    expect(r.citations.map((c) => `${c.documentId}:${c.section.replace(/ \(.*\)$/, "")}`)).toEqual([
      "electoral-act-2026:Section 59",
      "inec-regulations-guidelines-2026:Page 11",
      "inec-regulations-guidelines-2026:Page 15",
    ]);
    const flat = (s: string) => s.replace(/\s+/g, " ");
    expect(flat(r.citations[0]!.text)).toContain("only those already inside the polling unit shall be allowed to vote");
    expect(flat(r.citations[1]!.text)).toContain("all voters already on the queue by 2:30pm shall be allowed to accredit and vote");
    expect(flat(r.citations[2]!.text)).toContain("stand behind the last voter on the queue");
  });

  it.each(["Are there separate queues for men and women?", "What time do polling units open and close?", "Is there a priority queue for persons with disabilities?"])(
    "does not capture other queue or hours questions: %s",
    (q) => {
      expect(contested.match(q)?.topic.id).not.toBe("queue-at-close-of-poll");
    },
  );
});
