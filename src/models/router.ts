import { LicenceCapError, ProviderUnavailableError, type ChatRequest, type ChatResult, type ModelProvider } from "./types.ts";

export class NoModelAvailableError extends Error {
  readonly capReached: boolean;
  constructor(capReached: boolean) {
    super(capReached ? "licence cap reached and no fallback" : "no model provider available");
    this.name = "NoModelAvailableError";
    this.capReached = capReached;
  }
}

/**
 * Tries providers in order (N-ATLaS first, then the fallback). Moves to the next one only when a provider is
 * unavailable or capped, never on a bad answer. Each result carries the provenance of the provider that actually
 * produced it, so fallback output is never presented as N-ATLaS output.
 */
export class ModelRouter {
  readonly chain: ModelProvider[];
  /** Called when the N-ATLaS gateway reports its licence cap, so the cap guard can stop sending users to it. */
  onLicenceCap?: () => void;
  constructor(chain: ModelProvider[]) {
    this.chain = chain;
  }

  get hasModel(): boolean {
    return this.chain.length > 0;
  }

  get primary(): ModelProvider | undefined {
    return this.chain[0];
  }

  /** `skipNatlas` is set by the licence-cap guard for new users once the soft limit is passed. */
  async chat(req: ChatRequest, options: { skipNatlas?: boolean } = {}): Promise<ChatResult> {
    let capReached = false;
    for (const provider of this.chain) {
      if (options.skipNatlas && provider.name === "openatlas") continue;
      try {
        return await provider.chat(req);
      } catch (err) {
        if (err instanceof LicenceCapError) {
          capReached = true;
          this.onLicenceCap?.();
          continue;
        }
        if (err instanceof ProviderUnavailableError) continue;
        throw err;
      }
    }
    throw new NoModelAvailableError(capReached || Boolean(options.skipNatlas));
  }

  find<K extends "transcribe" | "speak" | "reportIssue">(capability: K): ModelProvider | undefined {
    return this.chain.find((p) => typeof p[capability] === "function");
  }
}
