import type { Provenance } from "../core/types.ts";
import { ProviderUnavailableError, type ChatRequest, type ChatResult, type ModelProvider } from "./types.ts";

/**
 * Second fallback: any chat model served through an OpenAI-compatible `/chat/completions` endpoint. This is the API
 * shape used by the common hosted Meta Llama services (Meta's Llama API compatibility endpoint, Groq, Together,
 * Fireworks), so switching host is configuration, not code. Chat only; never speech.
 * Output is labelled with the real model and host. Privacy: the question and retrieved passages go to that host.
 */
export class OpenAICompatibleProvider implements ModelProvider {
  readonly name = "fallback" as const;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseURL: string;
  private readonly host: string;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;
  private readonly retryDelayMs: number;

  constructor(options: { apiKey: string; model: string; baseURL: string; host: string; fetch?: typeof fetch; timeoutMs?: number; retryDelayMs?: number }) {
    if (!options.apiKey || !options.model || !options.baseURL) throw new Error("Second fallback needs API key, model and base URL");
    this.apiKey = options.apiKey;
    this.model = options.model;
    this.baseURL = options.baseURL.replace(/\/$/, "");
    this.host = options.host || new URL(this.baseURL).host;
    this.fetchImpl = options.fetch ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 60_000;
    this.retryDelayMs = options.retryDelayMs ?? 2000;
  }

  async chat(req: ChatRequest): Promise<ChatResult> {
    const body = {
      model: this.model,
      messages: [
        { role: "system", content: req.system },
        { role: "user", content: req.user },
      ],
      temperature: 0.1,
      max_tokens: req.maxTokens ?? 512,
    };
    let res = await this.post(body);
    if (res.status === 503 || res.status === 429) {
      await new Promise((r) => setTimeout(r, this.retryDelayMs));
      res = await this.post(body);
    }
    if (!res.ok) {
      console.error(`Second fallback request failed: HTTP ${res.status}`);
      throw new ProviderUnavailableError("fallback", new Error(`HTTP ${res.status}`));
    }
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string | null }; finish_reason?: string }> };
    const choice = data.choices?.[0];
    // Strip any reasoning a model emits inline, so it is never shown as an answer.
    const text = (choice?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    if (!text || choice?.finish_reason === "content_filter") throw new ProviderUnavailableError("fallback", new Error("empty or filtered reply"));
    return { text, provenance: this.provenance() };
  }

  private async post(body: unknown): Promise<Response> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= 2; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        return await this.fetchImpl(`${this.baseURL}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.apiKey}` },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
      } catch (err) {
        lastError = err;
      } finally {
        clearTimeout(timer);
      }
    }
    throw new ProviderUnavailableError("fallback", lastError);
  }

  private provenance(): Provenance {
    return { provider: "fallback", model: this.model, host: this.host, attribution: null, natlas: false };
  }
}
