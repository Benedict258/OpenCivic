import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { GeminiProvider } from "../src/models/gemini.ts";
import { ModelRouter } from "../src/models/router.ts";
import { ProviderUnavailableError, type ChatRequest } from "../src/models/types.ts";

type Handler = (url: string, body: any, headers: Record<string, string>) => { status: number; json?: unknown; text?: string };

function fakeFetch(handler: Handler) {
  const calls: Array<{ url: string; body: any; headers: Record<string, string> }> = [];
  const impl = (async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    const headers = init.headers as Record<string, string>;
    calls.push({ url, body, headers });
    const r = handler(url, body, headers);
    return new Response(r.text ?? JSON.stringify(r.json ?? {}), { status: r.status, headers: { "Content-Type": "application/json" } });
  }) as unknown as typeof fetch;
  return { impl, calls };
}

const reply = (...parts: Array<{ text: string; thought?: boolean }>) => ({ status: 200, json: { candidates: [{ content: { parts } }] } });
/** All instruction text a request carries, wherever it is placed. */
const instructions = (body: any) => `${body.systemInstruction?.parts?.[0]?.text ?? ""} ${body.contents?.[0]?.parts?.[0]?.text ?? ""}`;

const req: ChatRequest = { task: "compose", system: "Use only the passages.", user: "When do polls open?", language: "en", userId: "oc_x" };

describe("Gemma fallback via the Gemini API", () => {
  it("sends the key in a header, uses a native system instruction and minimal thinking, and labels the real model", async () => {
    const { impl, calls } = fakeFetch(() => reply({ text: "At 8.30 a.m. [P1]" }));
    const r = await new GeminiProvider({ apiKey: "test-key", model: "gemma-test", fetch: impl }).chat(req);
    expect(r.text).toBe("At 8.30 a.m. [P1]");
    expect(r.provenance).toEqual({ provider: "fallback", model: "gemma-test", host: "Google Gemini API", attribution: null, natlas: false });
    const call = calls[0]!;
    expect(call.url).toContain("/models/gemma-test:generateContent");
    expect(call.url).not.toContain("test-key");
    expect(call.headers["x-goog-api-key"]).toBe("test-key");
    expect(call.body.systemInstruction.parts[0].text).toBe("Use only the passages.");
    expect(call.body.contents[0].parts[0].text).toBe("When do polls open?");
    expect(call.body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: "minimal" });
  });

  it("never returns the model's reasoning (thought parts)", async () => {
    const { impl } = fakeFetch(() => reply({ text: "The user asks about polls. The passage says...", thought: true }, { text: "At 8.30 a.m. [P1]" }));
    const r = await new GeminiProvider({ apiKey: "k", model: "m", fetch: impl }).chat(req);
    expect(r.text).toBe("At 8.30 a.m. [P1]");
  });

  it("treats a reply with only reasoning as unavailable", async () => {
    const { impl } = fakeFetch(() => reply({ text: "Thinking...", thought: true }));
    await expect(new GeminiProvider({ apiKey: "k", model: "m", fetch: impl }).chat(req)).rejects.toBeInstanceOf(ProviderUnavailableError);
  });

  it("falls back to inline instructions for models that reject a system instruction", async () => {
    const { impl, calls } = fakeFetch((_u, body) =>
      body.systemInstruction
        ? { status: 400, text: JSON.stringify({ error: { message: "Developer instruction is not enabled for models/gemma-3-27b-it" } }) }
        : reply({ text: "ok [P1]" }),
    );
    const p = new GeminiProvider({ apiKey: "k", model: "gemma-3-27b-it", fetch: impl });
    expect((await p.chat(req)).text).toBe("ok [P1]");
    expect(calls[1]!.body.systemInstruction).toBeUndefined();
    expect(calls[1]!.body.contents[0].parts[0].text).toContain("Use only the passages.");
  });

  it("retries once on a connection failure", async () => {
    let n = 0;
    const impl = (async () => {
      n++;
      if (n === 1) throw new TypeError("fetch failed");
      return new Response(JSON.stringify(reply({ text: "ok [P1]" }).json), { status: 200 });
    }) as unknown as typeof fetch;
    expect((await new GeminiProvider({ apiKey: "k", model: "m", fetch: impl }).chat(req)).text).toBe("ok [P1]");
    expect(n).toBe(2);
  });

  it.each([429, 500, 503, 403])("treats HTTP %i as unavailable", async (status) => {
    const { impl } = fakeFetch(() => ({ status }));
    await expect(new GeminiProvider({ apiKey: "k", model: "m", fetch: impl, retryDelayMs: 0 }).chat(req)).rejects.toBeInstanceOf(ProviderUnavailableError);
  });

  it("retries after overloads (503 twice in a row, as seen live) and then succeeds", async () => {
    let n = 0;
    const { impl } = fakeFetch(() => (++n <= 2 ? { status: 503 } : reply({ text: "ok [P1]" })));
    expect((await new GeminiProvider({ apiKey: "k", model: "m", fetch: impl, retryDelayMs: 0 }).chat(req)).text).toBe("ok [P1]");
    expect(n).toBe(3);
  });

  it("gives up after the configured retries", async () => {
    let n = 0;
    const { impl } = fakeFetch(() => (++n, { status: 503 }));
    await expect(new GeminiProvider({ apiKey: "k", model: "m", fetch: impl, retryDelayMs: 0, retries: 2 }).chat(req)).rejects.toBeInstanceOf(ProviderUnavailableError);
    expect(n).toBe(3);
  });

  it("treats a blocked reply as unavailable", async () => {
    const { impl } = fakeFetch(() => ({ status: 200, json: { promptFeedback: { blockReason: "SAFETY" } } }));
    await expect(new GeminiProvider({ apiKey: "k", model: "m", fetch: impl }).chat(req)).rejects.toBeInstanceOf(ProviderUnavailableError);
  });

  it("answers through the pipeline with fallback provenance, and falls to retrieval-only when it fails", async () => {
    const library = buildLibrary("tests/fixtures/sources/manifest.json");
    const glossary = loadGlossary("data/glossary.json");
    const ok = fakeFetch((_u, body) =>
      instructions(body).includes("Reply with exactly one word")
        ? reply({ text: "ALLOWED" })
        : instructions(body).includes("Reply with YES")
          ? reply({ text: "YES" })
          : instructions(body).includes("one line per sentence")
            ? reply({ text: "1 SUPPORTED" })
            : reply({ text: "Polling units open at 8.30 a.m. and close at 2.30 p.m. [P1]" }),
    );
    const answered = await new AnswerService(library, glossary, new ModelRouter([new GeminiProvider({ apiKey: "k", model: "gemma-test", fetch: ok.impl })])).ask({ question: "What time do polling units open and close?", language: "en", detail: "simple", userId: "u" });
    expect(answered.status).toBe("answered");
    expect(answered.provenance.model).toBe("gemma-test");
    expect(answered.notices).toContain("fallback_model");

    const down = fakeFetch(() => ({ status: 503 }));
    const fallbackDown = await new AnswerService(library, glossary, new ModelRouter([new GeminiProvider({ apiKey: "k", model: "m", fetch: down.impl })])).ask({ question: "What time do polling units open and close?", language: "en", detail: "simple", userId: "u" });
    expect(fallbackDown.status).toBe("retrieval_only");
  });

  it("rejects an invented number from the fallback (grounding check)", async () => {
    const library = buildLibrary("tests/fixtures/sources/manifest.json");
    const { impl } = fakeFetch((_u, body) => reply({ text: instructions(body).includes("one word") ? "ALLOWED" : "Polls open at 7.00 a.m. [P1]" }));
    const r = await new AnswerService(library, loadGlossary("data/glossary.json"), new ModelRouter([new GeminiProvider({ apiKey: "k", model: "m", fetch: impl })])).ask({ question: "What time do polling units open and close?", language: "en", detail: "simple", userId: "u" });
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("grounding_failed");
  });
});

describe("public config template", () => {
  it(".env.example holds no key, secret or URL values (it is published)", () => {
    const filled = readFileSync(".env.example", "utf8")
      .split(/\r?\n/)
      .filter((l) => /^[A-Z_]*(KEY|SECRET|TOKEN|URL|PASSWORD)[A-Z_]*=\S/.test(l));
    expect(filled).toEqual([]);
  });
});
