import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { MockProvider } from "../src/models/mock.ts";
import { ModelRouter } from "../src/models/router.ts";
import { buildApp } from "../src/server/app.ts";
import { FeedbackStore } from "../src/server/feedback.ts";
import { SessionHasher } from "../src/server/session.ts";

const SESSION = { "x-oc-session": "0b6c2f0e-6a43-4d7b-9a8e-3d1f2b9c7e10" };

async function app() {
  const library = buildLibrary("tests/fixtures/sources/manifest.json");
  const glossary = loadGlossary("data/glossary.json");
  const router = new ModelRouter([new MockProvider()]);
  const feedback = new FeedbackStore(join(mkdtempSync(join(tmpdir(), "oc-")), "feedback.jsonl"), 30);
  const instance = await buildApp({
    answers: new AnswerService(library, glossary, router),
    router,
    glossary,
    feedback,
    sessions: new SessionHasher("test-secret"),
    mode: "mock",
    libraryBuilt: true,
  });
  return { instance, feedback };
}

describe("API", () => {
  it("answers a question with security headers set", async () => {
    const { instance } = await app();
    const res = await instance.inject({ method: "POST", url: "/api/ask", headers: SESSION, payload: { question: "When do polling units open?", language: "en" } });
    expect(res.statusCode).toBe(200);
    expect(res.json().status).toBe("answered");
    expect(res.headers["content-security-policy"]).toContain("default-src 'self'");
  });

  it("rejects requests without a valid browser ID", async () => {
    const { instance } = await app();
    const res = await instance.inject({ method: "POST", url: "/api/ask", payload: { question: "When do polling units open?", language: "en" } });
    expect(res.statusCode).toBe(400);
  });

  it("rejects invalid input", async () => {
    const { instance } = await app();
    const res = await instance.inject({ method: "POST", url: "/api/ask", headers: SESSION, payload: { question: "x".repeat(501), language: "en" } });
    expect(res.statusCode).toBe(400);
  });

  it("reports speech as unavailable in mock mode", async () => {
    const { instance } = await app();
    const res = await instance.inject({ method: "POST", url: "/api/speak", headers: SESSION, payload: { text: "Hello", language: "en" } });
    expect(res.statusCode).toBe(503);
  });

  it("stores question text only with consent, and deletes on request", async () => {
    const { instance, feedback } = await app();
    const base = {
      answerId: "6f1d2c3b-4a5e-4f60-8a7b-9c0d1e2f3a4b",
      language: "en",
      status: "answered",
      passageIds: ["x#1"],
      libraryVersion: "abc",
      provider: "mock",
      problem: "wrong",
      question: "When do polling units open?",
      answerText: "At 8.30 a.m.",
    };
    const without = await instance.inject({ method: "POST", url: "/api/feedback", headers: SESSION, payload: { ...base, consent: false } });
    const withConsent = await instance.inject({ method: "POST", url: "/api/feedback", headers: SESSION, payload: { ...base, consent: true } });
    const records = feedback.list();
    expect(records.find((r) => r.id === without.json().id)?.question).toBeNull();
    expect(records.find((r) => r.id === withConsent.json().id)?.question).toBe(base.question);

    const del = await instance.inject({ method: "DELETE", url: `/api/feedback/${withConsent.json().id}` });
    expect(del.json().removed).toBe(1);
  });

  it("purges feedback past the retention period", () => {
    const store = new FeedbackStore(join(mkdtempSync(join(tmpdir(), "oc-")), "f.jsonl"), 30);
    store.add({ answerId: "a", language: "en", status: "answered", passageIds: [], libraryVersion: "v", provider: "mock", problem: "wrong", note: null, question: null, answerText: null, consent: false });
    expect(store.purge({ now: new Date(Date.now() + 31 * 86_400_000) })).toBe(1);
  });
});
