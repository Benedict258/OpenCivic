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
  readonly timeoutMs: number;
  private readonly retryDelayMs: number;

  private readonly extraBody: Record<string, unknown>;
  private readonly hostFromResponse: boolean;

  constructor(options: {
    apiKey: string;
    model: string;
    baseURL: string;
    host: string;
    fetch?: typeof fetch;
    timeoutMs?: number;
    retryDelayMs?: number;
    /** Extra request fields for a host (e.g. OpenRouter's `reasoning: { exclude: true }`). */
    extraBody?: Record<string, unknown>;
    /** Append the upstream provider the host reports in its response (OpenRouter's `provider` field) to the label. */
    hostFromResponse?: boolean;
  }) {
    if (!options.apiKey || !options.model || !options.baseURL) throw new Error("Second fallback needs API key, model and base URL");
    this.apiKey = options.apiKey;
    this.model = options.model;
    this.baseURL = options.baseURL.replace(/\/$/, "");
    this.host = options.host || new URL(this.baseURL).host;
    this.fetchImpl = options.fetch ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 12_000;
    this.retryDelayMs = options.retryDelayMs ?? 2000;
    this.extraBody = options.extraBody ?? {};
    this.hostFromResponse = options.hostFromResponse ?? false;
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
      ...this.extraBody,
    };
    // At most one retry per call: on HTTP 503/429 or a failed connection, never after a timeout.
    let retriesLeft = 1;
    const send = async (): Promise<Response> => {
      try {
        return await this.post(body, req.signal);
      } catch (err) {
        if (retriesLeft > 0 && !req.signal?.aborted && (err as Error).name !== "AbortError") {
          retriesLeft--;
          return send();
        }
        const cause = err as { name?: string; cause?: { code?: string } };
        console.error(`Second fallback unavailable: connection failed (${cause.cause?.code ?? cause.name ?? "unknown"})`);
        throw new ProviderUnavailableError("fallback", err);
      }
    };
    let res = await send();
    if (retriesLeft > 0 && (res.status === 503 || res.status === 429)) {
      retriesLeft--;
      await new Promise((r) => setTimeout(r, this.retryDelayMs));
      if (!req.signal?.aborted) res = await send();
    }
    if (!res.ok) {
      // Log the status and the host's short reason (e.g. "temporarily rate-limited upstream"), never the request.
      let reason = "";
      try {
        const err = (await res.json()) as { error?: { message?: string; metadata?: { raw?: unknown } } };
        reason = String(err.error?.metadata?.raw ?? err.error?.message ?? "").slice(0, 120);
      } catch {
        /* no JSON body */
      }
      console.error(`Second fallback request failed: HTTP ${res.status}${reason ? ` (${reason})` : ""}`);
      throw new ProviderUnavailableError("fallback", new Error(`HTTP ${res.status}`));
    }
    const data = (await res.json()) as {
      provider?: string;
      choices?: Array<{ message?: { content?: string | null; reasoning?: string | null }; finish_reason?: string }>;
    };
    const choice = data.choices?.[0];
    // Only `content` is used: a separate `reasoning` field is ignored, and inline <think> blocks are stripped, so model
    // reasoning is never shown as an answer.
    const text = (choice?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    if (!text || choice?.finish_reason === "content_filter") {
      console.error(`Second fallback unavailable [${req.task}]: empty or filtered reply (finish_reason ${choice?.finish_reason ?? "none"})`);
      throw new ProviderUnavailableError("fallback", new Error("empty or filtered reply"));
    }
    return { text, provenance: this.provenance(this.hostFromResponse ? data.provider : undefined) };
  }

  private async post(body: unknown, signal?: AbortSignal): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      return await this.fetchImpl(`${this.baseURL}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify(body),
        signal: signal ? AbortSignal.any([controller.signal, signal]) : controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private provenance(upstream?: string): Provenance {
    const host = upstream ? `${this.host} / ${upstream}` : this.host;
    return { provider: "fallback", model: this.model, host, attribution: null, natlas: false };
  }
}
