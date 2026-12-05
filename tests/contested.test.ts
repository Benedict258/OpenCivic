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
    expect(contested.match("What should I do if my PVC is lost or damaged?")).toBeNull();
    expect(contested.match("How do I collect my PVC?")).toBeNull();
  });
});
