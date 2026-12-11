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
 *
 * Chat uses the SDK. Speech uses direct HTTP to the same gateway, because the self-hosted gateway tested on
 * 2026-12-05 differs from SDK 0.1.2: speech output returns `audio_base64` (the SDK reads `audio` and loses it), and
 * speech-to-text takes a multipart upload (the SDK's JSON body gets HTTP 422). Both shapes are accepted here.
 * Speech output always requests the Meta MMS-TTS engine (Benedict, 2026-12-05: never SoroTTS; SoroTTS took 58 s to over
 * 100 s and hit the tunnel timeout). Speech output is not N-ATLaS, so its provenance names the real TTS model.
 */
export class OpenAtlasProvider implements ModelProvider {
  readonly name = "openatlas" as const;
  private readonly client: OpenAtlas;
  private readonly base: string;
  private readonly apiKey: string;
  private readonly fetchImpl: typeof fetch;
  readonly timeoutMs: number;
  /** Wait for the steps that write text (compose, translate); the short checks use `timeoutMs`. */
  private readonly writeTimeoutMs: number;
  private readonly guardTimeoutMs: number;
  private readonly speechTimeoutMs: number;

  constructor(options: { apiKey: string; baseURL?: string; timeoutMs?: number; writeTimeoutMs?: number; guardTimeoutMs?: number; speechTimeoutMs?: number; fetch?: typeof fetch }) {
    // The SDK adds "/v1/..." itself; a base URL that already ends in /v1 produced HTTP 404 (seen 2026-12-05).
    this.base = options.baseURL ? options.baseURL.replace(/\/+$/, "").replace(/\/v1$/, "") : "https://api.getopenatlas.xyz";
    this.apiKey = options.apiKey;
    this.fetchImpl = options.fetch ?? fetch;
    this.timeoutMs = options.timeoutMs ?? 25_000;
    // Measured 2026-12-11 against the live gateway: guard 0.8-3.4 s, restate 1.8-4.3 s, compose 16 s (English) to
    // 27 s (Hausa, Yoruba) for 256 tokens. A 25 s wait for everything cut off most local-language answers (D-061).
    this.writeTimeoutMs = Math.max(options.writeTimeoutMs ?? 50_000, this.timeoutMs);
    this.guardTimeoutMs = Math.min(options.guardTimeoutMs ?? 12_000, this.timeoutMs);
    this.speechTimeoutMs = options.speechTimeoutMs ?? 30_000;
    this.client = new OpenAtlas({
      apiKey: options.apiKey,
      baseURL: this.base,
      // The SDK's own limit must not be shorter than the longest wait the router allows.
      timeoutMs: this.writeTimeoutMs,
      maxRetries: 1,
      normalize: true,
      fetch: options.fetch,
    });
  }

  timeoutFor(task: ChatRequest["task"]): number {
    if (task === "compose" || task === "translate") return this.writeTimeoutMs;
    return task === "guard" || task === "restate" ? this.guardTimeoutMs : this.timeoutMs;
  }

  async chat(req: ChatRequest): Promise<ChatResult> {
    const res = await this.call(req.task, () =>
      this.client.chat({
        messages: [
          { role: "system", content: req.system },
          { role: "user", content: req.user },
        ],
        language: req.task === "compose" || req.task === "translate" ? req.language : "en",
        user: req.userId,
        max_tokens: req.maxTokens ?? 512,
        temperature: 0.1,
      }),
    );
    return { text: res.content, provenance: natlas(res.model, res.attribution) };
  }

  async transcribe(req: { audio: Uint8Array; language: Language; userId: string }): Promise<TranscribeResult> {
    const language = ASR_LANGUAGE[req.language];
    const { mime, ext } = sniffAudio(req.audio);
    const form = () => {
      const f = new FormData();
      f.append("audio", new Blob([new Uint8Array(req.audio)], { type: mime }), `question.${ext}`);
      f.append("language", language);
      f.append("user", req.userId);
      return f;
    };
    let res = await this.request("/v1/audio/transcriptions", form());
    // Gateways that take the SDK's JSON body reject multipart: retry in that shape.
    if (res.status === 415 || res.status === 422) {
      res = await this.request("/v1/audio/transcriptions", JSON.stringify({ audio: Buffer.from(req.audio).toString("base64"), language, user: req.userId }));
    }
    const data = (await this.json(res)) as { text?: string; model?: string; attribution?: string };
    const text = (data.text ?? "").trim();
    if (!text) throw new ProviderUnavailableError("openatlas", new Error("empty transcript"));
    return { text: this.client.normalizeText(text, { language }), provenance: natlas(data.model ?? "n-atlas-asr", data.attribution) };
  }

  async speak(req: { text: string; language: Language; userId: string }): Promise<SpeakResult> {
    const res = await this.request("/v1/audio/speech", JSON.stringify({ text: req.text.slice(0, 1000), language: req.language, engine: "mms", user: req.userId }));
    const data = (await this.json(res)) as { audio_base64?: string; audio?: string; model?: string; attribution?: string; engine?: string };
    const b64 = data.audio_base64 ?? data.audio;
    if (!b64) throw new ProviderUnavailableError("openatlas", new Error("speech response had no audio"));
    const model = data.model ?? data.engine ?? "unknown";
    return {
      audio: new Uint8Array(Buffer.from(b64.replace(/^data:[^,]+,/, ""), "base64")),
      mime: "audio/wav",
      // Not N-ATLaS: credit the speech engine that actually rendered the audio (the gateway may substitute one).
      provenance: { provider: "openatlas", model, host: "OpenAtlas gateway", attribution: data.attribution || speechCredit(model), natlas: false },
    };
  }

  /** POST to the gateway (JSON string or multipart form). Outages, timeouts and 5xx (incl. tunnel 524) → unavailable. */
  private async request(path: string, body: string | FormData): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.speechTimeoutMs);
    try {
      const headers: Record<string, string> = { Authorization: `Bearer ${this.apiKey}` };
      if (typeof body === "string") headers["Content-Type"] = "application/json";
      return await this.fetchImpl(`${this.base}${path}`, { method: "POST", headers, body, signal: controller.signal });
    } catch (err) {
      console.error(`N-ATLaS ${path} unavailable: connection failed or timed out`);
      throw new ProviderUnavailableError("openatlas", err);
    } finally {
      clearTimeout(timer);
    }
  }

  private async json(res: Response): Promise<unknown> {
    if (res.ok) return res.json();
    let code = "";
    try {
      code = String(((await res.json()) as { error?: { code?: string } }).error?.code ?? "");
    } catch {
      /* not JSON */
    }
    if (code === "license_cap_reached" || code === "key_user_share_reached") throw new LicenceCapError();
    console.error(`N-ATLaS speech request failed: HTTP ${res.status}${code ? ` (${code})` : ""}`);
    throw new ProviderUnavailableError("openatlas", new Error(`HTTP ${res.status}`));
  }

  async reportIssue(report: IssueReport): Promise<{ id: string }> {
    const res = await this.call("report", () =>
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

  private async call<T>(task: string, fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof OpenAtlasAPIError) {
        if (err.code === "license_cap_reached" || err.code === "key_user_share_reached") throw new LicenceCapError();
        // Any other API error (5xx, 429, and also 401/403/404 from a wrong key or a stale tunnel URL) means N-ATLaS
        // cannot answer: fall through to the next provider instead of failing the request. Logged without the URL.
        console.error(`N-ATLaS chat unavailable [${task}]: HTTP ${err.status}${err.code ? ` (${err.code})` : ""}`);
        throw new ProviderUnavailableError("openatlas", err);
      }
      if (err instanceof OpenAtlasConnectionError || err instanceof OpenAtlasTimeoutError) {
        console.error(`N-ATLaS chat unavailable [${task}]: ${err instanceof OpenAtlasTimeoutError ? "timed out" : "connection failed"}`);
        throw new ProviderUnavailableError("openatlas", err);
      }
      throw err;
    }
  }
}

/** Detects the audio container from its first bytes, for the multipart upload. Browsers record webm or mp4. */
export function sniffAudio(bytes: Uint8Array): { mime: string; ext: string } {
  const head = Buffer.from(bytes.subarray(0, 12));
  if (head.toString("latin1", 0, 4) === "RIFF") return { mime: "audio/wav", ext: "wav" };
  if (head.toString("latin1", 0, 4) === "OggS") return { mime: "audio/ogg", ext: "ogg" };
  if (head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3) return { mime: "audio/webm", ext: "webm" };
  if (head.toString("latin1", 4, 8) === "ftyp") return { mime: "audio/mp4", ext: "m4a" };
  if (head.toString("latin1", 0, 3) === "ID3" || (head[0] === 0xff && (head[1]! & 0xe0) === 0xe0)) return { mime: "audio/mpeg", ext: "mp3" };
  return { mime: "application/octet-stream", ext: "bin" };
}

/** Credit line for the speech engine when the gateway sends none. */
function speechCredit(model: string): string {
  if (/mms/i.test(model)) return `Meta MMS-TTS (${model})`;
  if (/soro/i.test(model)) return `SoroTTS (${model})`;
  return model;
}

/** The N-ATLaS terms require this credit wherever N-ATLaS output appears. */
export const NATLAS_ATTRIBUTION = "Powered by Awarri";

function natlas(model: string, attribution: string | undefined): Provenance {
  // A self-hosted gateway returned no attribution (seen 2026-12-05); the required credit is never dropped.
  return { provider: "openatlas", model, host: "OpenAtlas gateway", attribution: attribution || NATLAS_ATTRIBUTION, natlas: true };
}
