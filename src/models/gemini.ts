import type { Provenance } from "../core/types.ts";
import { ProviderUnavailableError, type ChatRequest, type ChatResult, type ModelProvider } from "./types.ts";

const DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

/**
 * Fallback chat provider: a Gemma model served by the Gemini API (Google). Chat only; it never handles speech.
 * Output is labelled with the real model name and never carries the N-ATLaS attribution.
 * Privacy: when this provider is used, the question and the retrieved passages are sent to Google.
 *
 * Gemma models on the Gemini API do not accept a separate system instruction, so the instructions are sent as
 * the first part of the user turn.
 */
export class GeminiProvider implements ModelProvider {
  readonly name = "fallback" as const;
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseURL: string;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;

  constructor(options: { apiKey: string; model: string; baseURL?: string; fetch?: typeof fetch; timeoutMs?: number }) {
    if (!options.apiKey || !options.model) throw new Error("Gemini fallback needs FALLBACK_API_KEY and FALLBACK_MODEL");
    this.apiKey = options.apiKey;
    this.model = options.model;
    this.baseURL = (options.baseURL || DEFAULT_BASE_URL).replace(/\/$/, "");
    this.fetchImpl = options.fetch ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 60_000;
  }

  async chat(req: ChatRequest): Promise<ChatResult> {
    const body = {
      contents: [{ role: "user", parts: [{ text: `${req.system}\n\n---\nQUESTION:\n${req.user}` }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: req.maxTokens ?? 512 },
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    let res: Response;
    try {
      res = await this.fetchImpl(`${this.baseURL}/models/${encodeURIComponent(this.model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": this.apiKey },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      throw new ProviderUnavailableError("fallback", err);
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) {
      // Any failure (rate limit, outage, bad key, unknown model) makes the fallback unavailable for this request;
      // the router then answers retrieval-only. The status is logged without the request body.
      console.error(`Fallback model request failed: HTTP ${res.status}`);
      throw new ProviderUnavailableError("fallback", new Error(`HTTP ${res.status}`));
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
      promptFeedback?: { blockReason?: string };
    };
    const candidate = data.candidates?.[0];
    const text = candidate?.content?.parts?.map((p) => p.text ?? "").join("").trim() ?? "";
    if (!text || data.promptFeedback?.blockReason) throw new ProviderUnavailableError("fallback", new Error("empty or blocked reply"));
    return { text, provenance: this.provenance() };
  }

  private provenance(): Provenance {
    return { provider: "fallback", model: this.model, attribution: null, natlas: false };
  }
}
