import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildLibrary } from "../src/ingest/build.ts";

/** Regression tests on the approved source library (real documents). */
const manifest = JSON.parse(readFileSync("sources/manifest.json", "utf8"));
const library = buildLibrary("sources/manifest.json");
const act = library.passages.filter((p) => p.documentId === "electoral-act-2026");

describe("approved source library", () => {
  it("has the three approved documents with full provenance", () => {
    expect(library.documents.map((d) => d.id)).toEqual(["electoral-act-2026", "inec-regulations-guidelines-2026", "inec-election-calendar"]);
    for (const d of library.documents) {
      expect(d.retrieval?.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(d.retrieval?.sourceUrl).toMatch(/^https:\/\/(nass\.gov\.ng|inecnigeria\.org)\//);
    }
  });

  it("labels every one of the Act's 156 sections, in order, with its official title", () => {
    const nums = act.filter((p) => /^Section \d+ \(/.test(p.section)).map((p) => Number(p.section.match(/^Section (\d+)/)![1]));
    expect(new Set(nums).size).toBe(156);
    for (let i = 1; i < nums.length; i++) expect(nums[i]!).toBeGreaterThanOrEqual(nums[i - 1]!);
    expect(act.find((p) => p.section.startsWith("Section 13 "))?.section).toBe("Section 13 (Transfer of registered voters)");
  });

  it("does not index the table of contents or running page headers", () => {
    expect(act.some((p) => /^Electoral Act, 2026\s+2026 No\. 1\s+A\s?\d+$/m.test(p.text))).toBe(false);
    expect(act[0]?.text.startsWith("ENACTED by the National Assembly")).toBe(true);
  });

  it("marks OCR passages and cites them by page", () => {
    const g = library.passages.filter((p) => p.documentId === "inec-regulations-guidelines-2026");
    expect(library.documents.find((d) => d.id === "inec-regulations-guidelines-2026")?.ocr).toBe(true);
    expect(g.every((p) => /^Page \d+$/.test(p.section) && p.page === Number(p.section.slice(5)))).toBe(true);
    expect(g.some((p) => p.text.includes("downIoadable"))).toBe(false);
  });

  it("gives the whole section when a later chunk of a long section is retrieved (s.13 transfer steps)", async () => {
    const { AnswerService } = await import("../src/core/pipeline.ts");
    const { loadGlossary } = await import("../src/core/glossary.ts");
    const { ModelRouter } = await import("../src/models/router.ts");
    const svc = new AnswerService(library, loadGlossary("data/glossary.json"), new ModelRouter([]));
    const r = await svc.ask({ question: "Can I transfer my registration to a new location?", language: "en", detail: "simple", userId: "u" });
    const s13 = r.citations.find((c) => c.section.startsWith("Section 13 "));
    expect(s13).toBeDefined();
    expect(s13!.text).toContain("may apply to the Resident");
    expect(s13!.text).toContain("not later than 90 days");
    expect(r.citations.filter((c) => c.section.startsWith("Section 13 ")).length).toBe(1);
  });

  it.runIf(existsSync("sources/raw/electoral-act-2026.nass.pdf"))("raw files still match their recorded SHA-256", () => {
    for (const d of manifest.documents) {
      const hash = createHash("sha256").update(readFileSync(`sources/${d.retrieval.rawFile}`)).digest("hex");
      expect(hash).toBe(d.retrieval.sha256);
    }
  });
});
