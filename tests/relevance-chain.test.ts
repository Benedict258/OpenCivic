import { describe, expect, it } from "vitest";
import { loadGlossary } from "../src/core/glossary.ts";
import { AnswerService } from "../src/core/pipeline.ts";
import type { Provenance } from "../src/core/types.ts";
import { buildLibrary } from "../src/ingest/build.ts";
import { OpenAICompatibleProvider } from "../src/models/openai-compatible.ts";
import { ModelRouter } from "../src/models/router.ts";
import { ProviderUnavailableError, type ChatRequest, type ChatResult, type ModelProvider } from "../src/models/types.ts";

const library = buildLibrary("tests/fixtures/sources/manifest.json");
const glossary = loadGlossary("data/glossary.json");
const Q = "What time do polling units open and close?";
const GOOD = "Polling units open at 8.30 a.m. and close at 2.30 p.m. [P1]";

/** A scripted provider: per-task replies, or "down" to simulate an outage. */
class Scripted implements ModelProvider {
  readonly name = "fallback" as const;
  readonly calls: string[] = [];
  private readonly model: string;
  private readonly script: Partial<Record<ChatRequest["task"], string | "down">>;
  constructor(model: string, script: Partial<Record<ChatRequest["task"], string | "down">>) {
    this.model = model;
    this.script = script;
  }
  async chat(req: ChatRequest): Promise<ChatResult> {
    this.calls.push(req.task);
    const defaults: Record<string, string> = { guard: "ALLOWED", restate: "", relevance: "YES", claims: "1 SUPPORTED\n2 SUPPORTED\n3 SUPPORTED\n4 SUPPORTED", translate: req.user };
    const reply = this.script[req.task] ?? defaults[req.task] ?? GOOD;
    if (reply === "down") throw new ProviderUnavailableError(this.model);
    const provenance: Provenance = { provider: "fallback", model: this.model, host: `${this.model}-host`, attribution: null, natlas: false };
    return { text: reply, provenance };
  }
}

const ask = (...providers: ModelProvider[]) =>
  new AnswerService(library, glossary, new ModelRouter(providers)).ask({ question: Q, language: "en", detail: "simple", userId: "u" });

describe("relevance check (after grounding)", () => {
  it("shows the answer when the check says YES, and records who checked it", async () => {
    const r = await ask(new Scripted("gemma", { relevance: "YES" }));
    expect(r.status).toBe("answered");
    expect(r.relevanceCheckedBy).toBe("gemma");
  });

  it("rejects a grounded but off-question answer (NO) and shows the related passages", async () => {
    const r = await ask(new Scripted("gemma", { relevance: "NO" }));
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("not_relevant");
    expect(r.citations.length).toBeGreaterThan(0);
    expect(r.notices).toContain("related_passages");
  });

  it("shows passages only when the check's reply is unclear", async () => {
    const r = await ask(new Scripted("gemma", { relevance: "Maybe, partly." }));
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("relevance_unavailable");
  });

  it("shows passages only when the check cannot run (e.g. HTTP 503)", async () => {
    const r = await ask(new Scripted("gemma", { relevance: "down" }));
    expect(r.status).toBe("retrieval_only");
    expect(r.notices).toContain("relevance_unavailable");
    expect(r.text).not.toContain("8.30");
  });

  it("counts an uncited prose reply as a decline and never shows it", async () => {
    const r = await ask(new Scripted("gemma", { compose: "The documents do not explain this." }));
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("model_declined");
    expect(r.text).not.toContain("documents do not explain");
  });

  it("counts a cited 'the documents don't explain this' reply as a decline (Hausa review, FAQ-020)", async () => {
    const r = await ask(new Scripted("gemma", { compose: "The documents do not explain this [P1].", relevance: "NONE" }));
    expect(r.status).toBe("not_confirmed");
    expect(r.reason).toBe("model_declined");
    expect(r.citations).toEqual([]);
  });

  it("does not run when grounding already failed", async () => {
    const p = new Scripted("gemma", { compose: "Polls open at 7.00 a.m. [P1]" });
    const r = await ask(p);
    expect(r.reason).toBe("grounding_failed");
    expect(p.calls).not.toContain("relevance");
  });
});

describe("provider chain: first fallback, second fallback, passages only", () => {
  it("uses the second provider when the first is down, and labels the answer with the second", async () => {
    const r = await ask(new Scripted("gemma", { guard: "down", restate: "down", compose: "down", relevance: "down" }), new Scripted("llama", {}));
    expect(r.status).toBe("answered");
    expect(r.provenance).toMatchObject({ provider: "fallback", model: "llama", host: "llama-host", natlas: false });
  });

  it("labels the writer and the checker separately when they differ", async () => {
    const r = await ask(new Scripted("gemma", { relevance: "down" }), new Scripted("llama", {}));
    expect(r.provenance.model).toBe("gemma");
    expect(r.relevanceCheckedBy).toBe("llama");
  });

  it("shows passages only when every provider is down", async () => {
    const down = { guard: "down", restate: "down", compose: "down", relevance: "down" } as const;
    const r = await ask(new Scripted("gemma", down), new Scripted("llama", down));
    expect(r.status).toBe("retrieval_only");
    expect(r.provenance.provider).toBe("none");
  });
});

describe("OpenAI-compatible provider (second fallback slot, e.g. hosted Meta Llama)", () => {
  function fake(handler: (body: any, headers: Record<string, string>) => { status: number; json?: unknown }) {
    const calls: Array<{ url: string; body: any; headers: Record<string, string> }> = [];
    const impl = (async (url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      const headers = init.headers as Record<string, string>;
      calls.push({ url, body, headers });
      const r = handler(body, headers);
      return new Response(JSON.stringify(r.json ?? {}), { status: r.status });
    }) as unknown as typeof fetch;
    return { impl, calls };
  }
  const req: ChatRequest = { task: "compose", system: "Use only the passages.", user: "When?", language: "en", userId: "u" };
  const make = (impl: typeof fetch) => new OpenAICompatibleProvider({ apiKey: "secret-key", model: "llama-test", baseURL: "https://llama.example/v1/", host: "Example Llama host", fetch: impl, retryDelayMs: 0 });

  it("calls /chat/completions with a bearer key and system + user messages, and labels model and host", async () => {
    const { impl, calls } = fake(() => ({ status: 200, json: { choices: [{ message: { content: "At 8.30 [P1]" }, finish_reason: "stop" }] } }));
    const r = await make(impl).chat(req);
    expect(r.text).toBe("At 8.30 [P1]");
    expect(r.provenance).toEqual({ provider: "fallback", model: "llama-test", host: "Example Llama host", attribution: null, natlas: false });
    expect(calls[0]!.url).toBe("https://llama.example/v1/chat/completions");
    expect(calls[0]!.headers.Authorization).toBe("Bearer secret-key");
    expect(calls[0]!.body.messages).toEqual([{ role: "system", content: "Use only the passages." }, { role: "user", content: "When?" }]);
  });

  it("removes inline reasoning blocks", async () => {
    const { impl } = fake(() => ({ status: 200, json: { choices: [{ message: { content: "<think>reasoning</think>At 8.30 [P1]" } }] } }));
    expect((await make(impl).chat(req)).text).toBe("At 8.30 [P1]");
  });

  it("OpenRouter profile: excludes reasoning, ignores a reasoning field, and labels the upstream provider", async () => {
    const { impl, calls } = fake(() => ({
      status: 200,
      json: { provider: "Google AI Studio", choices: [{ message: { content: "At 8.30 [P1]", reasoning: "internal thoughts" }, finish_reason: "stop" }] },
    }));
    const p = new OpenAICompatibleProvider({
      apiKey: "k",
      model: "google/gemma-4-31b-it:free",
      baseURL: "https://openrouter.ai/api/v1",
      host: "OpenRouter",
      extraBody: { reasoning: { exclude: true } },
      hostFromResponse: true,
      fetch: impl,
      retryDelayMs: 0,
    });
    const r = await p.chat(req);
    expect(r.text).toBe("At 8.30 [P1]");
    expect(r.provenance).toEqual({ provider: "fallback", model: "google/gemma-4-31b-it:free", host: "OpenRouter / Google AI Studio", attribution: null, natlas: false });
    expect(calls[0]!.url).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect(calls[0]!.body.reasoning).toEqual({ exclude: true });
  });

  it("treats an upstream rate limit (429, seen live on the free variant) as unavailable", async () => {
    const { impl } = fake(() => ({ status: 429, json: { error: { message: "Provider returned error", metadata: { raw: "temporarily rate-limited upstream" } } } }));
    await expect(make(impl).chat(req)).rejects.toBeInstanceOf(ProviderUnavailableError);
  });

  it("retries once on 503, then reports unavailable", async () => {
    let n = 0;
    const { impl } = fake(() => (++n, { status: 503 }));
    await expect(make(impl).chat(req)).rejects.toBeInstanceOf(ProviderUnavailableError);
    expect(n).toBe(2);
  });
});
