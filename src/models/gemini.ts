import type { Provenance } from "../core/types.ts";
import { ProviderUnavailableError, type ChatRequest, type ChatResult, type ModelProvider } from "./types.ts";

const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

interface GeminiPart {
  text?: string;
  /** Gemma 4 / Gemini "thinking" output: the model's reasoning. Never shown to users. */
  thought?: boolean;
}

/**
 * Fallback chat provider: a Gemma model served by the Gemini API (Google). Chat only; it never handles speech.
 * Output is labelled with the real model name and never carries the N-ATLaS attribution.
 * Privacy: when this provider is used, the question and the retrieved passages are sent to Google.
 *
 * Checked live on 2026-12-05 with gemma-4-26b-a4b-it:
 * - The model accepts `systemInstruction`, so instructions are sent natively. Older Gemma models rejected it
 *   ("Developer instruction is not enabled"); in that case the provider retries once with the instructions inline.
 * - It is a thinking model: replies can include reasoning parts marked `thought: true`, and `includeThoughts: false`
 *   does not stop them. `thinkingBudget: 0` is rejected (400); `thinkingLevel: "minimal"` produced no reasoning and was
 *   fastest. The provider asks for the configured thinking level AND drops any `thought` part, so reasoning can never
 *   be shown as an answer.
 */
export class GeminiProvider implements ModelProvider {
  readonly name = "fallback" as const;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseURL: string;
  private readonly fetchImpl: typeof fetch;
  readonly timeoutMs: number;
  private readonly thinkingLevel: string;
  private readonly retryDelayMs: number;
  private readonly retries: number;
  private inlineInstructions = false;

  constructor(options: {
    apiKey: string;
    model: string;
    baseURL?: string;
    fetch?: typeof fetch;
    timeoutMs?: number;
    /** "minimal" (default), "low", "medium", "high", or "" to leave the model's default. */
    thinkingLevel?: string;
    /** Wait before the retry on HTTP 503/429. */
    retryDelayMs?: number;
    /** Retries per call: 0 or 1 (default 1). */
    retries?: number;
  }) {
    if (!options.apiKey || !options.model) throw new Error("Gemini fallback needs FALLBACK_API_KEY and FALLBACK_MODEL");
    this.apiKey = options.apiKey;
    this.model = options.model;
    this.baseURL = (options.baseURL || DEFAULT_BASE_URL).replace(/\/$/, "");
    this.fetchImpl = options.fetch ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 15_000;
    this.thinkingLevel = options.thinkingLevel ?? "minimal";
    this.retryDelayMs = options.retryDelayMs ?? 2000;
    this.retries = Math.min(options.retries ?? 1, 1);
  }

  async chat(req: ChatRequest): Promise<ChatResult> {
    // At most one retry per call: on overload or rate limit (HTTP 503/429) or a failed connection, never after a timeout.
    let retriesLeft = this.retries;
    const send = async (): Promise<Response> => {
      try {
        return await this.post(this.body(req), req.signal);
      } catch (err) {
        if (retriesLeft > 0 && !req.signal?.aborted && (err as Error).name !== "AbortError") {
          retriesLeft--;
          return send();
        }
        const cause = err as { name?: string; cause?: { code?: string } };
        console.error(`Fallback model unavailable: connection failed (${cause.cause?.code ?? cause.name ?? "unknown"})`);
        throw new ProviderUnavailableError("fallback", err);
      }
    };
    let res = await send();
    if (retriesLeft > 0 && (res.status === 503 || res.status === 429)) {
      retriesLeft--;
      await new Promise((r) => setTimeout(r, this.retryDelayMs));
      if (!req.signal?.aborted) res = await send();
    }
    if (res.status === 400 && !this.inlineInstructions) {
      const message = await res.clone().text();
      if (/developer instruction|system instruction/i.test(message)) {
        this.inlineInstructions = true;
        res = await send();
      }
    }
    if (!res.ok) {
      // Any failure (rate limit, outage, bad key, unknown model) makes the fallback unavailable for this request;
      // the router then answers retrieval-only. Only the status is logged, never the request body.
      console.error(`Fallback model request failed: HTTP ${res.status}`);
      throw new ProviderUnavailableError("fallback", new Error(`HTTP ${res.status}`));
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: GeminiPart[] }; finishReason?: string }>;
      promptFeedback?: { blockReason?: string };
    };
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("").trim();
    if (!text || data.promptFeedback?.blockReason) {
      // Log why (never the content), so outages and empty replies are distinguishable in evaluation and operations.
      const why = data.promptFeedback?.blockReason
        ? `blocked (${data.promptFeedback.blockReason})`
        : `empty reply (finishReason ${data.candidates?.[0]?.finishReason ?? "none"}, ${parts.length} parts, ${parts.filter((p) => p.thought).length} thought)`;
      console.error(`Fallback model unavailable [${req.task}]: ${why}`);
      throw new ProviderUnavailableError("fallback", new Error(why));
    }
    return { text, provenance: this.provenance() };
  }

  private body(req: ChatRequest) {
    const generationConfig: Record<string, unknown> = { temperature: 0.1, maxOutputTokens: req.maxTokens ?? 512 };
    if (this.thinkingLevel) generationConfig.thinkingConfig = { thinkingLevel: this.thinkingLevel };
    if (this.inlineInstructions) {
      return { contents: [{ role: "user", parts: [{ text: `${req.system}\n\n---\nQUESTION:\n${req.user}` }] }], generationConfig };
    }
    return {
      systemInstruction: { parts: [{ text: req.system }] },
      contents: [{ role: "user", parts: [{ text: req.user }] }],
      generationConfig,
    };
  }

  private async post(body: unknown, signal?: AbortSignal): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      return await this.fetchImpl(`${this.baseURL}/models/${encodeURIComponent(this.model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": this.apiKey },
        body: JSON.stringify(body),
        signal: signal ? AbortSignal.any([controller.signal, signal]) : controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private provenance(): Provenance {
    return { provider: "fallback", model: this.model, host: "Google Gemini API", attribution: null, natlas: false };
  }
}
