import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadGlossary } from "../src/core/glossary.ts";
import { detectPersonalData, redactPersonalData } from "../src/core/pii.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { MockProvider } from "../src/models/mock.ts";
import { ModelRouter } from "../src/models/router.ts";
import type { IssueReport } from "../src/models/types.ts";
import { buildApp } from "../src/server/app.ts";
import { FeedbackStore } from "../src/server/feedback.ts";
import { SessionHasher } from "../src/server/session.ts";

const SESSION = { "x-oc-session": "0b6c2f0e-6a43-4d7b-9a8e-3d1f2b9c7e10" };
const SAMPLES = ["ada@example.com", "08031234567", "+234 803 123 4567", "12345678901", "ABCDE12345FGHIJ6789"];

describe("redactPersonalData", () => {
  it("removes everything the personal-data screen flags", () => {
    for (const s of SAMPLES) {
      expect(detectPersonalData(s).length, s).toBeGreaterThan(0);
      const out = redactPersonalData(`call me on ${s} please`);
      expect(detectPersonalData(out), out).toEqual([]);
      expect(out).not.toContain(s);
      expect(out).toContain("[removed:");
    }
  });

  it("leaves ordinary text alone, including repeated matches", () => {
    expect(redactPersonalData("Section 13 says 90 days.")).toBe("Section 13 says 90 days.");
    expect(redactPersonalData("a@b.com and c@d.org")).not.toMatch(/@/);
  });
});

describe("problem reports never store flagged text", () => {
  async function setup() {
    const library = buildLibrary("tests/fixtures/sources/manifest.json");
    const glossary = loadGlossary("data/glossary.json");
    const forwarded: IssueReport[] = [];
    const provider = Object.assign(new MockProvider(), {
      reportIssue: async (r: IssueReport) => {
        forwarded.push(r);
        return { id: "r1" };
      },
    });
    const router = new ModelRouter([provider]);
    const store = new FeedbackStore(join(mkdtempSync(join(tmpdir(), "oc-red-")), "feedback.jsonl"), 30);
    const app = await buildApp({
      answers: new AnswerService(library, glossary, router),
      router,
      glossary,
      feedback: store,
      sessions: new SessionHasher("test-secret"),
      mode: "mock",
      libraryBuilt: true,
    });
    return { app, store, forwarded };
  }

  const body = (over: Record<string, unknown>) => ({
    answerId: "6f1d6c1e-8a55-4a56-a0aa-0d1c3c0f7b11",
    language: "en",
    status: "answered",
    passageIds: ["p1"],
    libraryVersion: "v",
    provider: "openatlas",
    problem: "wrong",
    consent: true,
    ...over,
  });

  it("redacts the note, question and answer text in the stored record and in what is forwarded", async () => {
    const { app, store, forwarded } = await setup();
    const res = await app.inject({
      method: "POST",
      url: "/api/feedback",
      headers: SESSION,
      payload: body({
        note: "my number is 08031234567",
        question: "email ada@example.com about my card 12345678901",
        answerText: "Call +234 803 123 4567",
      }),
    });
    expect(res.statusCode).toBe(200);
    const stored = JSON.stringify(store.list());
    for (const s of ["08031234567", "ada@example.com", "12345678901", "803 123 4567"]) expect(stored).not.toContain(s);
    expect(stored).toContain("[removed:");
    await new Promise((r) => setTimeout(r, 20));
    expect(forwarded.length).toBe(1);
    expect(JSON.stringify(forwarded)).not.toMatch(/08031234567|ada@example\.com|12345678901|803 123 4567/);
  });

  it("redacts the note even when the reporter did not consent to share question and answer", async () => {
    const { app, store } = await setup();
    await app.inject({ method: "POST", url: "/api/feedback", headers: SESSION, payload: body({ consent: false, note: "reach me: ada@example.com", question: "q", answerText: "a" }) });
    const r = store.list()[0]!;
    expect(r.note).not.toContain("ada@example.com");
    expect(r.question).toBeNull();
    expect(r.answerText).toBeNull();
  });
});
