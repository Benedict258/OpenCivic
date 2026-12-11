import { LicenceCapError, ProviderUnavailableError, type ChatRequest, type ChatResult, type ModelProvider } from "./types.ts";

export class NoModelAvailableError extends Error {
  readonly capReached: boolean;
  constructor(capReached: boolean) {
    super(capReached ? "licence cap reached and no fallback" : "no model provider available");
    this.name = "NoModelAvailableError";
    this.capReached = capReached;
  }
}

/** The time one user request may spend waiting for models, shared by all its model calls. */
export class RequestBudget {
  readonly deadline: number;
  /** Providers that already timed out in this request: they are not waited for a second time. */
  readonly timedOut = new Set<ModelProvider>();
  /** Set when a call was cut short or skipped because the whole request ran out of time. */
  expired = false;
  constructor(limitMs: number) {
    this.deadline = Date.now() + limitMs;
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
  async chat(req: ChatRequest, options: { skipNatlas?: boolean; budget?: RequestBudget } = {}): Promise<ChatResult> {
    const { budget } = options;
    let capReached = false;
    for (const provider of this.chain) {
      if (options.skipNatlas && provider.name === "openatlas") continue;
      if (budget?.timedOut.has(provider)) continue;
      const remaining = budget ? budget.deadline - Date.now() : Infinity;
      if (remaining <= 0) {
        budget!.expired = true;
        break;
      }
      const own = provider.timeoutFor?.(req.task) ?? provider.timeoutMs ?? Infinity;
      try {
        return await within(provider, req, Math.min(own, remaining), () => {
          if (remaining < own) budget!.expired = true;
          else budget?.timedOut.add(provider);
          console.error(`Model call timed out [${req.task}] (${provider.name})`);
        });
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

/** Waits at most `ms` for one provider; past that the call is aborted and the provider counts as unavailable. */
async function within(provider: ModelProvider, req: ChatRequest, ms: number, onTimeout: () => void): Promise<ChatResult> {
  if (!Number.isFinite(ms)) return provider.chat(req);
  const controller = new AbortController();
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      onTimeout();
      controller.abort();
      reject(new ProviderUnavailableError(provider.name, new Error("timed out")));
    }, ms);
  });
  try {
    return await Promise.race([provider.chat({ ...req, signal: controller.signal }), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
