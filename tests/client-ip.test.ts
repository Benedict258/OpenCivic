import { describe, expect, it } from "vitest";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { MockProvider } from "../src/models/mock.ts";
import { ModelRouter } from "../src/models/router.ts";
import { buildApp } from "../src/server/app.ts";
import { FeedbackStore } from "../src/server/feedback.ts";
import { SessionHasher } from "../src/server/session.ts";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

async function build(clientIpHeader?: string, trustProxy: boolean | number = true) {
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
    trustProxy,
    ...(clientIpHeader ? { clientIpHeader } : {}),
  });
}
const remaining = async (app: Awaited<ReturnType<typeof build>>, headers: Record<string, string>) =>
  Number((await app.inject({ method: "GET", url: "/api/health", headers })).headers["x-ratelimit-remaining"]);

describe("rate limits behind a proxy", () => {
  it("with a client-IP header set, a client-supplied X-Forwarded-For cannot start a fresh limit", async () => {
    const app = await build("fly-client-ip");
    const a = await remaining(app, { "fly-client-ip": "203.0.113.1", "x-forwarded-for": "10.0.0.1" });
    const b = await remaining(app, { "fly-client-ip": "203.0.113.1", "x-forwarded-for": "10.0.0.2" });
    expect(b).toBe(a - 1);
  });
  it("different real clients count separately", async () => {
    const app = await build("fly-client-ip");
    await remaining(app, { "fly-client-ip": "203.0.113.1" });
    const other = await remaining(app, { "fly-client-ip": "203.0.113.2" });
    expect(other).toBe(59);
  });
  it("without the setting, behaviour is unchanged (X-Forwarded-For is used)", async () => {
    const app = await build();
    const a = await remaining(app, { "x-forwarded-for": "10.0.0.1" });
    const b = await remaining(app, { "x-forwarded-for": "10.0.0.2" });
    expect(b).toBe(a);
  });
});

// Render settings (docs/DEPLOY_RENDER.md): CLIENT_IP_HEADER=cf-connecting-ip, TRUST_PROXY=false.
// What the platform does with the header is checked on the live service; these cover the app's side.
describe("rate limits with the Render settings", () => {
  it("a rotating X-Forwarded-For cannot start a fresh limit", async () => {
    const app = await build("cf-connecting-ip", false);
    const a = await remaining(app, { "cf-connecting-ip": "203.0.113.1", "x-forwarded-for": "10.0.0.1" });
    const b = await remaining(app, { "cf-connecting-ip": "203.0.113.1", "x-forwarded-for": "10.0.0.2" });
    expect(b).toBe(a - 1);
  });
  it("without a client-IP header, callers share one limit instead of choosing their own", async () => {
    const app = await build("cf-connecting-ip", false);
    const a = await remaining(app, { "x-forwarded-for": "10.0.0.1" });
    const b = await remaining(app, { "x-forwarded-for": "10.0.0.2", "true-client-ip": "10.0.0.3", "fly-client-ip": "10.0.0.4" });
    expect(b).toBe(a - 1);
  });
});

// Azure Container Apps settings (docs/DEPLOY_AZURE.md): TRUST_PROXY=1, no CLIENT_IP_HEADER. The ingress appends the
// real client address as the last X-Forwarded-For entry and keeps whatever the client sent in front of it.
describe("rate limits with the Azure settings", () => {
  it("a client-supplied X-Forwarded-For entry cannot start a fresh limit", async () => {
    const app = await build(undefined, 1);
    const a = await remaining(app, { "x-forwarded-for": "10.0.0.1, 203.0.113.1" });
    const b = await remaining(app, { "x-forwarded-for": "10.0.0.2, 203.0.113.1" });
    expect(b).toBe(a - 1);
  });
  it("different real clients count separately", async () => {
    const app = await build(undefined, 1);
    await remaining(app, { "x-forwarded-for": "203.0.113.1" });
    const other = await remaining(app, { "x-forwarded-for": "203.0.113.2" });
    expect(other).toBe(59);
  });
});
