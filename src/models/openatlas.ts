import { OpenAtlas, OpenAtlasAPIError, OpenAtlasConnectionError, OpenAtlasTimeoutError } from "@openatlas/sdk";
import type { Language, Provenance } from "../core/types.ts";
import {
  LicenceCapError,
  ProviderUnavailableError,
  type ChatRequest,
  type ChatResult,
  type IssueReport,
  type ModelProvider,
  type SpeakResult,
  type TranscribeResult,
} from "./types.ts";

const ASR_LANGUAGE: Record<Language, "en-ng" | "ha" | "yo" | "ig"> = { en: "en-ng", ha: "ha", yo: "yo", ig: "ig" };

/**
 * N-ATLaS through the OpenAtlas SDK (`@openatlas/sdk`). The gateway URL and key come from configuration only.
 * Speech output (`speak`) is rendered by SoroTTS / Meta MMS-TTS, not by N-ATLaS, so its provenance says so.
 */
export class OpenAtlasProvider implements ModelProvider {
  readonly name = "openatlas" as const;
  private readonly client: OpenAtlas;

  constructor(options: { apiKey: string; baseURL?: string; timeoutMs?: number }) {
    this.client = new OpenAtlas({
      apiKey: options.apiKey,
      // The SDK adds "/v1/..." itself; a base URL that already ends in /v1 produced HTTP 404 (seen 2026-12-05).
      baseURL: options.baseURL ? options.baseURL.replace(/\/+$/, "").replace(/\/v1$/, "") : undefined,
      timeoutMs: options.timeoutMs ?? 120_000,
      maxRetries: 1,
      normalize: true,
    });
  }

  async chat(req: ChatRequest): Promise<ChatResult> {
    const res = await this.call(() =>
      this.client.chat({
        messages: [
          { role: "system", content: req.system },
          { role: "user", content: req.user },
        ],
        language: req.task === "compose" ? req.language : "en",
        user: req.userId,
        max_tokens: req.maxTokens ?? 512,
        temperature: 0.1,
      }),
    );
    return { text: res.content, provenance: natlas(res.model, res.attribution) };
  }

  async transcribe(req: { audio: Uint8Array; language: Language; userId: string }): Promise<TranscribeResult> {
    const res = await this.call(() =>
      this.client.transcribe({ audio: req.audio, language: ASR_LANGUAGE[req.language], user: req.userId }),
    );
    return { text: res.text, provenance: natlas(res.model, res.attribution) };
  }

  async speak(req: { text: string; language: Language; userId: string }): Promise<SpeakResult> {
    const res = await this.call(() =>
      this.client.speak({ text: req.text.slice(0, 1000), language: req.language, user: req.userId }),
    );
    return {
      audio: res.audio,
      mime: "audio/wav",
      provenance: { provider: "openatlas", model: res.model, host: "OpenAtlas gateway", attribution: res.attribution, natlas: false },
    };
  }

  async reportIssue(report: IssueReport): Promise<{ id: string }> {
    const res = await this.call(() =>
      this.client.reportIssue({
        kind: report.kind,
        output: report.output,
        correction: report.correction,
        input: report.input,
        language: report.kind === "transcription" ? ASR_LANGUAGE[report.language] : report.language,
        note: report.note,
        user: report.userId,
      }),
    );
    return { id: res.id };
  }

  private async call<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof OpenAtlasAPIError) {
        if (err.code === "license_cap_reached" || err.code === "key_user_share_reached") throw new LicenceCapError();
        if (err.status >= 500 || err.status === 429) throw new ProviderUnavailableError("openatlas", err);
      }
      if (err instanceof OpenAtlasConnectionError || err instanceof OpenAtlasTimeoutError) {
        throw new ProviderUnavailableError("openatlas", err);
      }
      throw err;
    }
  }
}

/** The N-ATLaS terms require this credit wherever N-ATLaS output appears. */
export const NATLAS_ATTRIBUTION = "Powered by Awarri";

function natlas(model: string, attribution: string | undefined): Provenance {
  // A self-hosted gateway returned no attribution (seen 2026-12-05); the required credit is never dropped.
  return { provider: "openatlas", model, host: "OpenAtlas gateway", attribution: attribution || NATLAS_ATTRIBUTION, natlas: true };
}
