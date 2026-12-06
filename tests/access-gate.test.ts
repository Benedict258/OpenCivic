import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { MockProvider } from "../src/models/mock.ts";
import { ModelRouter } from "../src/models/router.ts";
import { isExternal, tokenMatches } from "../src/server/access-gate.ts";
import { buildApp } from "../src/server/app.ts";
import { FeedbackStore } from "../src/server/feedback.ts";
import { SessionHasher } from "../src/server/session.ts";

const TOKEN = "test-token-0123456789abcdefghij";
const SESSION = { "x-oc-session": "0b6c2f0e-6a43-4d7b-9a8e-3d1f2b9c7e10" };
const VIA_TUNNEL = { "x-forwarded-for": "203.0.113.7", "x-forwarded-host": "tunnel.example.test", "x-forwarded-proto": "https" };

async function app(tunnelAccessToken?: string) {
  const library = buildLibrary("tests/fixtures/sources/manifest.json");
  const glossary = loadGlossary("data/glossary.json");
  const router = new ModelRouter([new MockProvider()]);
  return buildApp({
    answers: new AnswerService(library, glossary, router),
    router,
    glossary,
    feedback: new FeedbackStore(join(mkdtempSync(join(tmpdir(), "oc-")), "feedback.jsonl"), 30),
    sessions: new SessionHasher("test-secret"),
    mode: "mock",
    libraryBuilt: true,
    tunnelAccessToken,
  });
}

describe("test-tunnel access gate", () => {
  it("is off by default: tunnel requests need no token", async () => {
    const res = await (await app()).inject({ method: "GET", url: "/api/health", headers: VIA_TUNNEL });
    expect(res.statusCode).toBe(200);
  });

  it("when on, refuses tunnel requests without the token (API and web app alike)", async () => {
    const a = await app(TOKEN);
    for (const url of ["/api/health", "/api/sources", "/"]) {
      const res = await a.inject({ method: "GET", url, headers: VIA_TUNNEL });
      expect(res.statusCode).toBe(401);
      expect(res.json()).toEqual({ error: "access_token_required" });
    }
    const ask = await a.inject({ method: "POST", url: "/api/ask", headers: { ...VIA_TUNNEL, ...SESSION }, payload: { question: "When do polling units open?", language: "en" } });
    expect(ask.statusCode).toBe(401);
  });

  it("when on, refuses a wrong token", async () => {
    const res = await (await app(TOKEN)).inject({ method: "GET", url: "/api/health", headers: { ...VIA_TUNNEL, "x-oc-access": `${TOKEN}x` } });
    expect(res.statusCode).toBe(401);
  });

  it("when on, lets tunnel requests with the token through", async () => {
    const a = await app(TOKEN);
    const res = await a.inject({ method: "POST", url: "/api/ask", headers: { ...VIA_TUNNEL, ...SESSION, "x-oc-access": TOKEN }, payload: { question: "When do polling units open?", language: "en" } });
    expect(res.statusCode).toBe(200);
  });

  it("when on, does not affect requests made on this machine directly", async () => {
    const res = await (await app(TOKEN)).inject({ method: "GET", url: "/api/health" });
    expect(res.statusCode).toBe(200);
  });

  it("treats forwarding headers or a non-loopback address as external", () => {
    expect(isExternal({}, "127.0.0.1")).toBe(false);
    expect(isExternal({}, "::1")).toBe(false);
    expect(isExternal({ "x-forwarded-for": "1.2.3.4" }, "127.0.0.1")).toBe(true);
    expect(isExternal({ forwarded: "for=1.2.3.4" }, "127.0.0.1")).toBe(true);
    expect(isExternal({}, "192.0.2.10")).toBe(true);
  });

  it("compares tokens exactly", () => {
    expect(tokenMatches(TOKEN, TOKEN)).toBe(true);
    expect(tokenMatches(TOKEN.slice(0, -1), TOKEN)).toBe(false);
    expect(tokenMatches(undefined, TOKEN)).toBe(false);
    expect(tokenMatches(["a"], TOKEN)).toBe(false);
  });

  it("rejects a short token at startup, and is empty (off) by default", () => {
    expect(() => loadConfig({ TUNNEL_ACCESS_TOKEN: "short" } as NodeJS.ProcessEnv)).toThrow();
    expect(loadConfig({} as NodeJS.ProcessEnv).TUNNEL_ACCESS_TOKEN).toBe("");
  });

  it("is forced off in the container image", () => {
    expect(readFileSync("Dockerfile", "utf8")).toMatch(/^ENV TUNNEL_ACCESS_TOKEN=\s*$/m);
  });
});
