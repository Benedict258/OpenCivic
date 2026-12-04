import { describe, expect, it } from "vitest";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { GeminiProvider } from "../src/models/gemini.ts";
import { ModelRouter } from "../src/models/router.ts";
import { ProviderUnavailableError, type ChatRequest } from "../src/models/types.ts";

function fakeFetch(handler: (url: string, body: any, headers: Record<string, string>) => { status: number; json?: unknown }) {
  const calls: Array<{ url: string; body: any; headers: Record<string, string> }> = [];
  const impl = (async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    const headers = init.headers as Record<string, string>;
    calls.push({ url, body, headers });
    const r = handler(url, body, headers);
    return new Response(JSON.stringify(r.json ?? {}), { status: r.status, headers: { "Content-Type": "application/json" } });
  }) as unknown as typeof fetch;
  return { impl, calls };
}

const req: ChatRequest = { task: "compose", system: "Use only the passages.", user: "When do polls open?", language: "en", userId: "oc_x" };

describe("Gemma fallback via the Gemini API", () => {
  it("sends the key in a header (not the URL), puts instructions in the user turn, and labels the real model", async () => {
    const { impl, calls } = fakeFetch(() => ({ status: 200, json: { candidates: [{ content: { parts: [{ text: "At 8.30 a.m. [P1]" }] } }] } }));
    const p = new GeminiProvider({ apiKey: "test-key", model: "gemma-test", fetch: impl });
    const r = await p.chat(req);
    expect(r.text).toBe("At 8.30 a.m. [P1]");
    expect(r.provenance).toEqual({ provider: "fallback", model: "gemma-test", attribution: null, natlas: false });
    expect(calls[0]!.url).toContain("/models/gemma-test:generateContent");
    expect(calls[0]!.url).not.toContain("test-key");
    expect(calls[0]!.headers["x-goog-api-key"]).toBe("test-key");
    expect(calls[0]!.body.systemInstruction).toBeUndefined();
    expect(calls[0]!.body.contents[0].parts[0].text).toContain("Use only the passages.");
  });

  it.each([429, 500, 403])("treats HTTP %i as unavailable", async (status) => {
    const { impl } = fakeFetch(() => ({ status }));
    await expect(new GeminiProvider({ apiKey: "k", model: "m", fetch: impl }).chat(req)).rejects.toBeInstanceOf(ProviderUnavailableError);
  });

  it("treats a blocked or empty reply as unavailable", async () => {
    const { impl } = fakeFetch(() => ({ status: 200, json: { promptFeedback: { blockReason: "SAFETY" } } }));
    await expect(new GeminiProvider({ apiKey: "k", model: "m", fetch: impl }).chat(req)).rejects.toBeInstanceOf(ProviderUnavailableError);
  });

  it("answers through the pipeline with fallback provenance, and falls to retrieval-only when it fails", async () => {
    const library = buildLibrary("tests/fixtures/sources/manifest.json");
    const glossary = loadGlossary("data/glossary.json");
    const ok = fakeFetch((_u, body) => {
      const prompt: string = body.contents[0].parts[0].text;
      if (prompt.includes("Reply with exactly one word")) return { status: 200, json: { candidates: [{ content: { parts: [{ text: "ALLOWED" }] } }] } };
      return { status: 200, json: { candidates: [{ content: { parts: [{ text: "Polling units open at 8.30 a.m. and close at 2.30 p.m. [P1]" }] } }] } };
    });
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
    const { impl } = fakeFetch((_u, body) => ({
      status: 200,
      json: { candidates: [{ content: { parts: [{ text: String(body.contents[0].parts[0].text).includes("one word") ? "ALLOWED" : "Polls open at 7.00 a.m. [P1]" }] } }] },
    }));
    const r = await new AnswerService(library, loadGlossary("data/glossary.json"), new ModelRouter([new GeminiProvider({ apiKey: "k", model: "m", fetch: impl })])).ask({ question: "What time do polling units open and close?", language: "en", detail: "simple", userId: "u" });
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("grounding_failed");
  });
});
