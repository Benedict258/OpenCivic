import type { Language, Provenance } from "../core/types.ts";

export type ChatTask = "guard" | "restate" | "compose" | "relevance" | "claims" | "translate";

export interface ChatRequest {
  task: ChatTask;
  system: string;
  user: string;
  /** Language to answer in. */
  language: Language;
  /** Opaque, hashed per-browser ID. Counted by the N-ATLaS licence cap. */
  userId: string;
  maxTokens?: number;
  /** Structured copy of the passages in the prompt. Only the mock provider reads it. */
  passages?: Array<{ id: string; text: string }>;
  /** Set by the router: aborted when it has stopped waiting, so the provider stops its request and does not retry. */
  signal?: AbortSignal;
}

export interface ChatResult {
  text: string;
  provenance: Provenance;
}

export interface TranscribeResult {
  text: string;
  provenance: Provenance;
}

export interface SpeakResult {
  audio: Uint8Array;
  mime: string;
  provenance: Provenance;
}

export interface IssueReport {
  kind: "chat" | "transcription";
  output: string;
  correction: string;
  input?: string;
  language: Language;
  note?: string;
  userId?: string;
}

export interface ModelProvider {
  readonly name: Provenance["provider"];
  /** Most the router waits for one chat call to this provider, retries included. */
  readonly timeoutMs?: number;
  /** Per-task wait that overrides `timeoutMs` (D-061): writing an answer takes much longer than a yes/no check. */
  timeoutFor?(task: ChatTask): number;
  chat(req: ChatRequest): Promise<ChatResult>;
  transcribe?(req: { audio: Uint8Array; language: Language; userId: string }): Promise<TranscribeResult>;
  speak?(req: { text: string; language: Language; userId: string }): Promise<SpeakResult>;
  reportIssue?(report: IssueReport): Promise<{ id: string }>;
}

/** The provider could not be reached or failed transiently. The router may try the next provider. */
export class ProviderUnavailableError extends Error {
  constructor(provider: string, cause?: unknown) {
    super(`${provider} unavailable`, { cause });
    this.name = "ProviderUnavailableError";
  }
}

/** The N-ATLaS licence cap (1,000 active users per 30 days) was reached at the gateway. */
export class LicenceCapError extends Error {
  constructor() {
    super("N-ATLaS licence cap reached");
    this.name = "LicenceCapError";
  }
}
