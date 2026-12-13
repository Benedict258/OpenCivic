import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { ModelRouter } from "../src/models/router.ts";
import { buildApp } from "../src/server/app.ts";
import { FeedbackStore } from "../src/server/feedback.ts";
import { SessionHasher } from "../src/server/session.ts";

// The Android app (a Trusted Web Activity) hides the browser bar only if /.well-known/assetlinks.json is served
// with the app's package name and signing-key fingerprint. web/public is copied into dist/web by the build.
async function appWithWebRoot(webRoot: string) {
  const library = buildLibrary("tests/fixtures/sources/manifest.json");
  const glossary = loadGlossary("data/glossary.json");
  const router = new ModelRouter([]);
  return buildApp({
    answers: new AnswerService(library, glossary, router),
    router,
    glossary,
    feedback: new FeedbackStore(join(mkdtempSync(join(tmpdir(), "oc-")), "feedback.jsonl"), 30),
    sessions: new SessionHasher("test-secret"),
    mode: "auto",
    libraryBuilt: true,
    webRoot,
  });
}

describe("Android Digital Asset Links", () => {
  it("serves assetlinks.json as JSON with the app package and a SHA-256 fingerprint", async () => {
    const instance = await appWithWebRoot("web/public");
    const res = await instance.inject({ method: "GET", url: "/.well-known/assetlinks.json" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toContain("application/json");
    const body = JSON.parse(res.body) as { relation: string[]; target: { namespace: string; package_name: string; sha256_cert_fingerprints: string[] } }[];
    expect(body[0]!.relation).toContain("delegate_permission/common.handle_all_urls");
    expect(body[0]!.target.namespace).toBe("android_app");
    expect(body[0]!.target.package_name).toBe("io.github.benedict258.opencivic");
    expect(body[0]!.target.sha256_cert_fingerprints[0]).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  });

  it("is a plain 404 when the web build has no assetlinks file", async () => {
    const instance = await appWithWebRoot(mkdtempSync(join(tmpdir(), "oc-web-")));
    expect((await instance.inject({ method: "GET", url: "/.well-known/assetlinks.json" })).statusCode).toBe(404);
  });
});
