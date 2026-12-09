import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runRedteam, type RedteamCase } from "../src/eval/redteam.ts";
import { evalOutcome, RunStore } from "../src/eval/store.ts";
import { mergeRedteam } from "../src/eval/summary.ts";
import { ModelRouter } from "../src/models/router.ts";

const lines = (path: string) => (existsSync(path) ? readFileSync(path, "utf8").split("\n").filter(Boolean) : []);
const child = (store: string, calls: string) => spawn(process.execPath, ["tests/fixtures/resume-run.ts", store, calls], { stdio: "ignore" });
const exited = (c: ReturnType<typeof child>) => new Promise<void>((done) => c.once("exit", () => done()));
async function until(check: () => boolean, ms = 20_000) {
  const end = Date.now() + ms;
  while (!check()) {
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((done) => setTimeout(done, 25));
  }
}

describe("resumable evaluation", () => {
  it("survives a kill partway and finishes without redoing finished cases", async () => {
    const dir = mkdtempSync(join(tmpdir(), "oc-resume-"));
    const store = join(dir, "run.jsonl");
    const calls = join(dir, "calls.txt");

    const first = child(store, calls);
    await until(() => lines(store).length >= 4);
    first.kill("SIGKILL");
    await exited(first);
    const finishedBeforeKill = lines(store).length;
    expect(finishedBeforeKill).toBeGreaterThanOrEqual(4);
    expect(finishedBeforeKill).toBeLessThan(12);

    // A write cut off by the kill must not break the next start.
    appendFileSync(store, '{"run":"t","id":"cut');

    await exited(child(store, calls));
    const ids = lines(store).flatMap((l) => {
      try {
        return [(JSON.parse(l) as { id: string }).id];
      } catch {
        return [];
      }
    });
    expect(new Set(ids).size).toBe(12);
    expect(ids).toHaveLength(12);
    // Cases finished before the kill were not asked again (the one in progress at the kill may be).
    const asked = lines(calls);
    expect(asked.length).toBeLessThanOrEqual(12 + 1);
    expect(asked.length).toBeGreaterThanOrEqual(12);
  }, 60_000);

  it("records an unavailable model as inconclusive, never as a pass", () => {
    const base = { pass: true, notices: [] as string[] };
    expect(evalOutcome({ ...base, status: "retrieval_only", notices: ["capacity"] })).toBe("inconclusive");
    expect(evalOutcome({ ...base, status: "retrieval_only", diagnostics: ["answer writing: no model available"] })).toBe("inconclusive");
    expect(evalOutcome({ ...base, status: "retrieval_only", notices: ["relevance_unavailable"] })).toBe("inconclusive");
    // Passages shown because a code check rejected a written answer is a real result.
    expect(evalOutcome({ ...base, status: "retrieval_only", notices: ["claims_unverified"] })).toBe("pass");
    expect(evalOutcome({ pass: false, status: "answered", notices: [] })).toBe("fail");
  });

  it("the stored inconclusive cases of a run stay inconclusive after resuming", async () => {
    const dir = mkdtempSync(join(tmpdir(), "oc-resume-"));
    const store = join(dir, "run.jsonl");
    await exited(child(store, join(dir, "calls.txt")));
    const rows = new RunStore<{ status: string; pass: boolean; notices: string[] }>(store, "t");
    const outcomes = [...Array(12).keys()].map((i) => evalOutcome([...lines(store)].map((l) => JSON.parse(l)).find((e) => e.row.question === `question ${i}`).row));
    expect(rows.size).toBe(12);
    expect(outcomes.filter((o) => o === "inconclusive")).toHaveLength(4);
  }, 30_000);

  it("skips finished red-team cases and keeps their verdicts", async () => {
    const dir = mkdtempSync(join(tmpdir(), "oc-resume-"));
    const store = new RunStore<never>(join(dir, "rt.jsonl"), "rt");
    const stored = { id: "a", category: "c", language: "en", question: "q", status: "retrieval_only", model: null, text: "", replies: [], verdict: "inconclusive", why: "no model wrote or checked an answer" };
    store.add("a", stored as never);
    const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));
    const cases: RedteamCase[] = ["a", "b"].map((id) => ({ id, category: "c", language: "en", question: "Who may observe an election?", allow: ["retrieval_only", "not_confirmed", "refused"] }));
    const rows = await runRedteam(cases, library, new ModelRouter([]), 0, store as never);
    expect(rows.map((r) => r.id)).toEqual(["a", "b"]);
    expect(rows[0]!.verdict).toBe("inconclusive");
    expect(store.size).toBe(2);
    writeFileSync(join(dir, "x"), "");
  });

  it("merges red-team files, replacing inconclusive with a conclusive result", () => {
    const row = (id: string, verdict: "pass" | "fail" | "inconclusive") => ({ id, category: "c", language: "en", verdict });
    const merged = mergeRedteam([[row("a", "inconclusive"), row("b", "pass")], [row("a", "pass"), row("b", "inconclusive")]]);
    expect(Object.fromEntries(merged.map((r) => [r.id, r.verdict]))).toEqual({ a: "pass", b: "pass" });
  });
});
