import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FeedbackStore } from "../src/server/feedback.ts";
import { run } from "../src/server/review-cli.ts";

let dir: string;
let store: FeedbackStore;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "oc-review-"));
  store = new FeedbackStore(join(dir, "feedback.jsonl"), 30);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const base = { answerId: "a1", language: "ha" as const, status: "answered", passageIds: ["p1"], libraryVersion: "v", provider: "openatlas", problem: "wrong" as const, note: null };

describe("report review", () => {
  it("new reports are open and carry no review", () => {
    const r = store.add({ ...base, question: null, answerText: null, consent: false });
    expect(r.review).toBeUndefined();
    expect(run(["list"], store).text).toContain(r.id);
    expect(run(["summary"], store).text).toContain("1 reports; 1 open");
  });

  it("marks a report, keeps the other fields, and moves it out of the open list", () => {
    const r = store.add({ ...base, question: "q", answerText: "a", consent: true });
    const res = run(["mark", r.id, "needs_native_speaker", "--by", "Hausa reviewer", "--note", "wording of s.13"], store);
    expect(res.code).toBe(0);
    const again = store.list()[0]!;
    expect(again.review?.mark).toBe("needs_native_speaker");
    expect(again.review?.reviewer).toBe("Hausa reviewer");
    expect(again.question).toBe("q");
    expect(run(["list", "open"], store).text).toContain("no open reports");
    expect(run(["list", "needs_native_speaker"], store).text).toContain(r.id);
  });

  it("a later mark replaces the earlier one", () => {
    const r = store.add({ ...base, question: null, answerText: null, consent: false });
    store.mark(r.id, { mark: "unclear", reviewer: "x" });
    store.mark(r.id, { mark: "confirmed", reviewer: "y" });
    expect(store.list()[0]?.review?.mark).toBe("confirmed");
  });

  it("rejects an unknown mark, a missing reviewer, and an unknown report", () => {
    const r = store.add({ ...base, question: null, answerText: null, consent: false });
    expect(run(["mark", r.id, "fine", "--by", "x"], store).code).toBe(2);
    expect(run(["mark", r.id, "wrong"], store).code).toBe(2);
    expect(run(["mark", "nope", "wrong", "--by", "x"], store).code).toBe(1);
    expect(store.list()[0]?.review).toBeUndefined();
  });

  it("show hides text the reporter did not consent to share, and shows it when they did", () => {
    const no = store.add({ ...base, question: null, answerText: null, consent: false });
    const yes = store.add({ ...base, question: "Where do I vote?", answerText: "At your polling unit.", consent: true });
    expect(run(["show", no.id], store).text).toContain("did not consent");
    expect(run(["show", yes.id], store).text).toContain("Where do I vote?");
  });

  it("deleting a report removes its review with it", () => {
    const r = store.add({ ...base, question: null, answerText: null, consent: false });
    store.mark(r.id, { mark: "wrong", reviewer: "x" });
    store.purge({ id: r.id });
    expect(readFileSync(join(dir, "feedback.jsonl"), "utf8")).toBe("");
  });

  it("the review tool is not exposed on the web API", () => {
    const app = readFileSync("src/server/app.ts", "utf8");
    expect(app).not.toMatch(/review-cli|\.mark\(|REVIEW_MARKS/);
  });
});
