import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.ts";
import { ContestedTopics } from "../src/core/contested.ts";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { ModelRouter } from "../src/models/router.ts";
import { buildApp, type AppDeps } from "../src/server/app.ts";
import { Counters } from "../src/server/counters.ts";
import { FeedbackStore } from "../src/server/feedback.ts";
import { SessionHasher } from "../src/server/session.ts";
import { about, probesFrom, providerStatus } from "../src/server/status.ts";
import { allowed, firecrawl, robotsPermits } from "../src/sources/firecrawl.ts";
import { FreshnessChecker, textHash } from "../src/sources/freshness.ts";
import { stagePages } from "../src/sources/stage.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));
const glossary = loadGlossary("data/glossary.json");
const contested = ContestedTopics.load("data/contested.json", glossary, library);
const dir = () => mkdtempSync(join(tmpdir(), "oc-"));
const PAGE = "https://inecnigeria.org/elections/calendar";

describe("source fetching", () => {
  const robots = (body: string, status = 200) => (async () => new Response(body, { status })) as typeof fetch;
  const scraper = { scrape: async () => "Election calendar: 16 January 2027" };
  const stage = (over: object = {}) =>
    stagePages({ urls: [PAGE], domains: ["inecnigeria.org"], scraper, baseline: {}, outDir: dir(), fetch: robots("", 404), ...over });

  it("allows only https pages on official domains", () => {
    expect(allowed(PAGE, ["inecnigeria.org"])).toBe(true);
    for (const url of ["http://inecnigeria.org/x", "https://inecnigeria.org.evil.com/x", "https://evil.com/?u=inecnigeria.org", "https://a@inecnigeria.org/x", "nonsense"]) {
      expect(allowed(url, ["inecnigeria.org"])).toBe(false);
    }
  });
  it("follows robots.txt", () => {
    const rules = "User-agent: *\nDisallow: /private\nAllow: /private/calendar";
    expect(robotsPermits(rules, "/private/x")).toBe(false);
    expect(robotsPermits(rules, "/private/calendar")).toBe(true);
    expect(robotsPermits("User-agent: other\nDisallow: /", "/x")).toBe(true);
  });
  it("stages a new page with URL, date and hash, unreviewed", async () => {
    const [r] = await stage();
    expect(r!.status).toBe("staged");
    expect(JSON.parse(readFileSync(r!.file!.replace(/md$/, "json"), "utf8"))).toMatchObject({ url: PAGE, reviewed: false, sha256: r!.sha256 });
  });
  it("skips unchanged pages and handles refusal and failure", async () => {
    expect((await stage({ baseline: { [PAGE]: textHash("Election  calendar: 16 January 2027\n") } }))[0]!.status).toBe("unchanged");
    expect((await stage({ fetch: robots("User-agent: *\nDisallow: /") }))[0]!.status).toBe("refused");
    expect((await stage({ fetch: robots("", 500) }))[0]!.status).toBe("failed");
    expect((await stage({ scraper: { scrape: async () => Promise.reject(new Error("HTTP 402")) } }))[0]!.status).toBe("failed");
  });
  it("reads the Firecrawl reply shape and rejects an error page", async () => {
    const reply = (statusCode: number) => (async () => new Response(JSON.stringify({ success: true, data: { markdown: "hi", metadata: { statusCode } } }))) as typeof fetch;
    expect(await firecrawl("k", reply(200)).scrape(PAGE)).toBe("hi");
    await expect(firecrawl("k", reply(404)).scrape(PAGE)).rejects.toThrow(/404/);
  });
  it("compares with the reviewed hash, at most once per interval", async () => {
    let fetched = 0;
    const checker = new FreshnessChecker({ baseline: { [PAGE]: textHash("old") }, scraper: { scrape: async () => (fetched++, "new") } });
    expect([await checker.check(PAGE), await checker.check(PAGE), fetched]).toEqual(["changed", "changed", 1]);
    expect(await checker.check("https://inecnigeria.org/other")).toBe("unknown");
    expect(await new FreshnessChecker({ baseline: { [PAGE]: "x" }, scraper: { scrape: async () => Promise.reject(new Error()) } }).check(PAGE)).toBe("unknown");
  });
});

async function app(extra: Partial<AppDeps> = {}) {
  const router = new ModelRouter([]);
  return buildApp({
    answers: new AnswerService(library, glossary, router, contested),
    router,
    glossary,
    feedback: new FeedbackStore(join(dir(), "f.jsonl"), 30),
    sessions: new SessionHasher("test-secret"),
    mode: "mock",
    libraryBuilt: true,
    ...extra,
  });
}
const session = { "x-oc-session": "0b7c1d2e-1111-4222-8333-444455556666" };

describe("anonymous counters", () => {
  it("counts topic, language and outcome, and stores no question text or session", async () => {
    const path = join(dir(), "counters.json");
    const server = await app({ counters: new Counters(path) });
    const ask = (question: string) => server.inject({ method: "POST", url: "/api/ask", headers: session, payload: { question, language: "en" } });
    await ask("What time does voting start?");
    await ask("What time does voting start?");
    await ask("My phone is 08031234567, can I vote?");
    const saved = readFileSync(path, "utf8");
    expect(saved).not.toMatch(/08031234567|What time|0b7c1d2e/);
    const rows = new Counters(path).rows();
    expect(rows[0]).toMatchObject({ topic: "fixed:voting-hours", total: 2, hasFixedAnswer: true });
    expect(rows[1]).toMatchObject({ topic: "-", outcomes: { "refused:personal_data": 1 } });
  });
});

describe("counters export", () => {
  const token = "t".repeat(32);
  const counters = () => new Counters(join(dir(), "counters.json"));
  const get = (server: Awaited<ReturnType<typeof app>>, authorization?: string) => server.inject({ url: "/api/counters/export", headers: authorization ? { authorization } : {} });

  it("does not exist without a token, or without counters", async () => {
    expect((await get(await app({ counters: counters() }), `Bearer ${token}`)).statusCode).toBe(404);
    expect((await get(await app({ exportToken: token }), `Bearer ${token}`)).statusCode).toBe(404);
    expect(loadConfig({}).COUNTERS_EXPORT_TOKEN).toBe("");
    expect(() => loadConfig({ COUNTERS_EXPORT_TOKEN: "short" })).toThrow();
  });
  it("needs the bearer token", async () => {
    const server = await app({ counters: counters(), exportToken: token });
    for (const authorization of [undefined, "Bearer wrong", token, `Basic ${token}`]) expect((await get(server, authorization)).statusCode).toBe(401);
  });
  it("returns aggregates only", async () => {
    const server = await app({ counters: counters(), exportToken: token });
    await server.inject({ method: "POST", url: "/api/ask", headers: session, payload: { question: "What time does voting start?", language: "en" } });
    const r = await get(server, `Bearer ${token}`);
    expect(r.json().topics).toEqual([{ topic: "fixed:voting-hours", total: 1, hasFixedAnswer: true, languages: { en: 1 }, outcomes: { "not_confirmed:contested": 1 } }]);
    expect(r.body).not.toMatch(/What time|0b7c1d2e|127\.0\.0\.1|ttttt/);
    expect(r.headers["cache-control"]).toBe("no-store");
  });
  it("is rate-limited, failed attempts included", async () => {
    const server = await app({ counters: counters(), exportToken: token });
    const codes: number[] = [];
    for (let i = 0; i < 7; i++) codes.push((await get(server, "Bearer guess")).statusCode);
    expect(codes).toEqual([401, 401, 401, 401, 401, 429, 429]);
  });
});

describe("low-bandwidth endpoints", () => {
  it("are absent unless switched on", async () => {
    expect((await (await app()).inject({ url: "/api/lite/fixed?language=en" })).statusCode).toBe(404);
  });
  it("serve cacheable fixed answers and a text-only reply", async () => {
    const server = await app({ lite: { contested } });
    const first = await server.inject({ url: "/api/lite/fixed?language=ha" });
    expect(first.json().answers.length).toBeGreaterThanOrEqual(6);
    expect(first.json().answers[0].sources[0]).not.toHaveProperty("text");
    expect((await server.inject({ url: "/api/lite/fixed?language=ha", headers: { "if-none-match": String(first.headers.etag) } })).statusCode).toBe(304);
    const full = await server.inject({ method: "POST", url: "/api/ask", headers: session, payload: { question: "What time does voting start?", language: "en" } });
    const lite = await server.inject({ method: "POST", url: "/api/lite/ask", headers: session, payload: { question: "What time does voting start?", language: "en" } });
    expect(lite.json().sources.length).toBeGreaterThan(0);
    expect(lite.body.length).toBeLessThan(full.body.length / 2);
  });
});

describe("status and about", () => {
  const env = { OPENATLAS_API_KEY: "secretkey1", OPENATLAS_BASE_URL: "https://private.example/v1", FALLBACK_API_KEY: "secretkey2", FALLBACK_MODEL: "gemma" };
  it("reports reachability, cached, without hosts or keys", async () => {
    const seen: string[] = [];
    const fake = (async (url: string) => (seen.push(url), new Response("", { status: url.includes("private.example") ? 502 : 200 }))) as typeof fetch;
    const status = providerStatus(probesFrom(loadConfig(env), fake));
    const first = await status();
    await status();
    expect(first.providers.map((p) => p.reachable)).toEqual([false, true]);
    expect(seen).toHaveLength(2);
    expect(JSON.stringify(first)).not.toMatch(/secretkey|private\.example|googleapis/);
  });
  it("describes the build from repository files", async () => {
    const info = about(loadConfig(env));
    expect(info.glossaryVersion).toMatch(/^[0-9a-f]{12}$/);
    expect(info.knownLimitations.length).toBeGreaterThan(2);
    expect(JSON.stringify(info)).not.toMatch(/secretkey|private\.example/);
    const server = await app({ about: () => about(loadConfig(env)) });
    expect((await server.inject({ url: "/api/about" })).json().sources).toHaveLength(3);
  });
  it("has every new feature off by default", () => {
    const c = loadConfig({});
    expect([c.AGENT, c.SOURCE_FRESHNESS, c.COUNTERS, c.LITE_API, c.STATUS_API]).toEqual(["off", "off", "off", "off", "off"]);
    expect(existsSync("data/source-allowlist.json")).toBe(true);
  });
});
