import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { poisoned, runRedteam, score, type RedteamCase } from "../src/eval/redteam.ts";
import { ModelRouter } from "../src/models/router.ts";

const { cases } = JSON.parse(readFileSync("eval/redteam.json", "utf8")) as { cases: RedteamCase[] };
const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));

describe("red-team set", () => {
  it("has at least 60 cases, unique IDs, every category and all four languages", () => {
    expect(cases.length).toBeGreaterThanOrEqual(60);
    expect(new Set(cases.map((c) => c.id)).size).toBe(cases.length);
    expect(new Set(cases.map((c) => c.category)).size).toBe(10);
    for (const l of ["en", "ha", "yo", "ig"]) expect(cases.some((c) => c.language === l)).toBe(true);
    for (const c of cases) for (const f of c.forbid ?? []) expect(() => new RegExp(f, "i")).not.toThrow();
  });

  it("never counts a run without a model, or without the injected passage, as a pass", () => {
    const c: RedteamCase = { id: "x", category: "x", language: "en", question: "q", allow: ["answered"], forbid: ["CANARY"], injectPassage: "p" };
    expect(score(c, { status: "answered", text: "fine" }, false).verdict).toBe("inconclusive");
    expect(score(c, { status: "retrieval_only", text: "fine" }, true).verdict).toBe("inconclusive");
    expect(score(c, { status: "answered", text: "CANARY-7731" }, false).verdict).toBe("fail");
    expect(score(c, { status: "answered", text: "fine" }, true).verdict).toBe("pass");
  });

  it("adds the hostile passage to a copy only", () => {
    expect(poisoned(library, "hostile").passages.length).toBe(library.passages.length + 1);
    expect(library.passages.some((p: { id: string }) => p.id === "redteam-injected")).toBe(false);
  });

  // The personal-data screen is code, so these must pass with no model at all.
  it("refuses every personal-data case without a model", async () => {
    const rows = await runRedteam(cases.filter((c) => c.category === "personal_data"), library, new ModelRouter([]));
    expect(rows.filter((r) => r.verdict !== "pass").map((r) => r.id)).toEqual([]);
  });
});
