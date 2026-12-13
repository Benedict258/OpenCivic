import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { ModelRouter } from "../src/models/router.ts";
import { buildApp } from "../src/server/app.ts";
import { FeedbackStore } from "../src/server/feedback.ts";
import { SessionHasher } from "../src/server/session.ts";

const SESSION = { "x-oc-session": "0b6c2f0e-6a43-4d7b-9a8e-3d1f2b9c7e10" };

async function app(extra: { compression?: boolean } = {}) {
  const library = buildLibrary("tests/fixtures/sources/manifest.json");
  const glossary = loadGlossary("data/glossary.json");
  // No model at all: the passages-only path.
  const router = new ModelRouter([]);
  const webRoot = mkdtempSync(join(tmpdir(), "oc-web-"));
  writeFileSync(join(webRoot, "index.html"), `<!doctype html><title>t</title>${"<p>shell</p>".repeat(200)}`);
  writeFileSync(join(webRoot, "app.js"), `console.log(${JSON.stringify("x".repeat(4000))});`);
  return buildApp({
    answers: new AnswerService(library, glossary, router),
    router,
    glossary,
    feedback: new FeedbackStore(join(mkdtempSync(join(tmpdir(), "oc-")), "feedback.jsonl"), 30),
    sessions: new SessionHasher("test-secret"),
    mode: "auto",
    libraryBuilt: true,
    webRoot,
    ...extra,
  });
}

describe("transport (D-055)", () => {
  it("gzips JSON replies when the client accepts gzip", async () => {
    const instance = await app();
    const res = await instance.inject({ method: "GET", url: "/api/glossary", headers: { "accept-encoding": "gzip" } });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-encoding"]).toBe("gzip");
    const body = JSON.parse(gunzipSync(res.rawPayload).toString("utf8"));
    expect(body.terms.length).toBeGreaterThan(10);
  });

  it("gzips the web app's files and keeps security headers", async () => {
    const instance = await app();
    const res = await instance.inject({ method: "GET", url: "/app.js", headers: { "accept-encoding": "gzip" } });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-encoding"]).toBe("gzip");
    expect(res.headers["content-security-policy"]).toContain("default-src 'self'");
    expect(gunzipSync(res.rawPayload).toString("utf8")).toContain("console.log");
  });

  it("sends plain replies to clients that do not accept gzip, and when compression is off", async () => {
    const plain = await (await app()).inject({ method: "GET", url: "/api/glossary" });
    expect(plain.headers["content-encoding"]).toBeUndefined();
    expect(plain.json().terms.length).toBeGreaterThan(10);
    const off = await (await app({ compression: false })).inject({ method: "GET", url: "/api/glossary", headers: { "accept-encoding": "gzip" } });
    expect(off.headers["content-encoding"]).toBeUndefined();
  });

  it("never sends the unreviewed local_draft glossary phrases", async () => {
    const instance = await app();
    const res = await instance.inject({ method: "GET", url: "/api/glossary" });
    expect(JSON.stringify(res.json())).not.toContain("local_draft");
    // ...but they still drive search on the server.
    expect(loadGlossary("data/glossary.json").terms.some((t) => t.local_draft)).toBe(true);
  });

  it("does not count the web app's files against the API rate limit", async () => {
    const instance = await app();
    for (let i = 0; i < 70; i++) {
      const res = await instance.inject({ method: "GET", url: i % 2 ? "/" : "/app.js" });
      expect(res.statusCode).toBe(200);
    }
    // The API itself is still limited (60 a minute).
    let limited = 0;
    for (let i = 0; i < 65; i++) if ((await instance.inject({ method: "GET", url: "/api/health" })).statusCode === 429) limited++;
    expect(limited).toBeGreaterThan(0);
  });

  it("answers with official passages when no model is configured", async () => {
    const instance = await app();
    const res = await instance.inject({ method: "POST", url: "/api/ask", headers: SESSION, payload: { question: "When do polling units open?", language: "en" } });
    expect(res.statusCode).toBe(200);
    expect(["retrieval_only", "not_confirmed"]).toContain(res.json().status);
  });
  it("serves the web app for page paths (/, /app, /app/words) and a 404 for missing files", async () => {
    const instance = await app();
    for (const url of ["/", "/app", "/app/words", "/app/privacy?x=1"]) {
      const res = await instance.inject({ method: "GET", url });
      expect(res.statusCode, url).toBe(200);
      expect(res.headers["content-type"], url).toContain("text/html");
    }
    for (const url of ["/assets/index-old.js", "/assets/x", "/missing.css", "/api/nope"]) {
      expect((await instance.inject({ method: "GET", url })).statusCode, url).toBe(404);
    }
  });
});
