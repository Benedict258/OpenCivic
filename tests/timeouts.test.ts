import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AnswerService } from "../src/core/pipeline.ts";
import { GeminiProvider } from "../src/models/gemini.ts";
import { OpenAICompatibleProvider } from "../src/models/openai-compatible.ts";
import { ModelRouter, NoModelAvailableError, RequestBudget } from "../src/models/router.ts";
import type { ChatRequest, ModelProvider } from "../src/models/types.ts";
import { ProviderUnavailableError } from "../src/models/types.ts";

const library = JSON.parse(readFileSync("sources/index/library.json", "utf8"));
const glossary = JSON.parse(readFileSync("data/glossary.json", "utf8"));
const req: ChatRequest = { task: "compose", system: "s", user: "u", language: "en", userId: "x" };

const hanging = (timeoutMs: number) => {
  const seen = { calls: 0, aborted: 0 };
  const provider: ModelProvider = {
    name: "fallback",
    timeoutMs,
    chat: (r) => {
      seen.calls++;
      r.signal?.addEventListener("abort", () => seen.aborted++);
      return new Promise(() => {});
    },
  };
  return { provider, seen };
};
const quick: ModelProvider = {
  name: "fallback",
  chat: async () => ({ text: "ok", provenance: { provider: "fallback", model: "m", attribution: null, natlas: false } }),
};

describe("per-task timeouts (D-061)", () => {
  it("N-ATLaS waits longest for compose, less for guard and restate, and the SDK limit covers the longest", async () => {
    const { OpenAtlasProvider } = await import("../src/models/openatlas.ts");
    const p = new OpenAtlasProvider({ apiKey: "k", timeoutMs: 25_000, writeTimeoutMs: 50_000, guardTimeoutMs: 12_000 });
    expect(p.timeoutFor("compose")).toBe(50_000);
    expect(p.timeoutFor("translate")).toBe(50_000);
    expect(p.timeoutFor("guard")).toBe(12_000);
    expect(p.timeoutFor("restate")).toBe(12_000);
    expect(p.timeoutFor("relevance")).toBe(25_000);
    expect(p.timeoutFor("claims")).toBe(25_000);
  });

  it("the router uses the per-task wait: a slow compose is cut at its own limit, a guard sooner", async () => {
    const provider: ModelProvider = { ...hanging(1000).provider, timeoutFor: (t) => (t === "compose" ? 200 : 20) };
    const router = new ModelRouter([provider, quick]);
    const t0 = Date.now();
    await router.chat({ ...req, task: "guard" });
    expect(Date.now() - t0).toBeLessThan(150);
    const budget = new RequestBudget(5000);
    const t1 = Date.now();
    await router.chat({ ...req, task: "compose" }, { budget });
    expect(Date.now() - t1).toBeGreaterThanOrEqual(190);
    expect(Date.now() - t1).toBeLessThan(900);
  });
});

describe("provider timeouts", () => {
  it("moves to the next provider when one does not reply, and aborts the call", async () => {
    const slow = hanging(20);
    const r = await new ModelRouter([slow.provider, quick]).chat(req);
    expect(r.text).toBe("ok");
    expect(slow.seen.aborted).toBe(1);
  });

  it("does not wait a second time, in one request, for a provider that timed out", async () => {
    const slow = hanging(20);
    const router = new ModelRouter([slow.provider, quick]);
    const budget = new RequestBudget(5000);
    await router.chat(req, { budget });
    await router.chat(req, { budget });
    expect(slow.seen.calls).toBe(1);
    expect(budget.expired).toBe(false);
  });

  it("stops at the request limit and calls nothing afterwards", async () => {
    const slow = hanging(10_000);
    const next = hanging(10_000);
    const router = new ModelRouter([slow.provider, next.provider]);
    const budget = new RequestBudget(30);
    await expect(router.chat(req, { budget })).rejects.toBeInstanceOf(NoModelAvailableError);
    await expect(router.chat(req, { budget })).rejects.toBeInstanceOf(NoModelAvailableError);
    expect(budget.expired).toBe(true);
    expect([slow.seen.calls, next.seen.calls]).toEqual([1, 0]);
  });
});

describe("retries", () => {
  const failing = (make: (fetch: typeof globalThis.fetch) => ModelProvider, response: () => Promise<Response>) => async () => {
    let n = 0;
    const provider = make((async () => (n++, response())) as typeof globalThis.fetch);
    await expect(provider.chat(req)).rejects.toBeInstanceOf(ProviderUnavailableError);
    return n;
  };
  const gemini = (fetch: typeof globalThis.fetch) => new GeminiProvider({ apiKey: "k", model: "m", fetch, retryDelayMs: 0 });
  const second = (fetch: typeof globalThis.fetch) => new OpenAICompatibleProvider({ apiKey: "k", model: "m", baseURL: "https://example.invalid", host: "h", fetch, retryDelayMs: 0 });
  const abort = async (): Promise<Response> => {
    throw Object.assign(new Error("aborted"), { name: "AbortError" });
  };

  it.each([
    ["first fallback", gemini],
    ["second fallback", second],
  ])("%s: one retry on 503 or a failed connection, none after a timeout", async (_, make) => {
    expect(await failing(make, async () => new Response("{}", { status: 503 }))()).toBe(2);
    expect(await failing(make, async () => Promise.reject(new TypeError("fetch failed")))()).toBe(2);
    expect(await failing(make, abort)()).toBe(1);
  });
});

describe("request limit in the pipeline", () => {
  const ask = (provider: ModelProvider, question: string) =>
    new AnswerService(library, glossary, new ModelRouter([provider]), null, { requestLimitMs: 50 }).ask({ question, language: "en", detail: "simple", userId: "u" });

  it("returns the official passages with the time_limit notice", async () => {
    const started = Date.now();
    const r = await ask(hanging(10_000).provider, "Can I transfer my registration to a new location?");
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("time_limit");
    expect(r.citations.length).toBeGreaterThan(0);
    expect(Date.now() - started).toBeLessThan(2000);
  });

  it("does not change a refusal", async () => {
    const r = await ask(hanging(10_000).provider, "My NIN is 12345678901, am I registered?");
    expect(r.status).toBe("refused");
    expect(r.notices).not.toContain("time_limit");
  });
});
