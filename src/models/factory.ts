import type { Config } from "../config.ts";
import { GeminiProvider } from "./gemini.ts";
import { MockProvider } from "./mock.ts";
import { OpenAtlasProvider } from "./openatlas.ts";
import { ModelRouter } from "./router.ts";
import type { ModelProvider } from "./types.ts";

/**
 * Builds the provider chain from configuration.
 * - mock: the mock only (tests, offline demo; output labelled "Demo mode").
 * - openatlas / fallback: that provider only.
 * - auto: N-ATLaS if configured, then the fallback if configured. If neither is configured, the chain is empty
 *   and the app runs retrieval-only (cited source passages, no generated answer). Mock is never used in auto.
 */
export function createRouter(config: Config): ModelRouter {
  if (config.MODEL_MODE === "mock") return new ModelRouter([new MockProvider()]);
  const chain: ModelProvider[] = [];
  const wantNatlas = config.MODEL_MODE === "auto" || config.MODEL_MODE === "openatlas";
  const wantFallback = config.MODEL_MODE === "auto" || config.MODEL_MODE === "fallback";
  if (wantNatlas && config.OPENATLAS_API_KEY) {
    chain.push(new OpenAtlasProvider({ apiKey: config.OPENATLAS_API_KEY, baseURL: config.OPENATLAS_BASE_URL }));
  }
  if (wantFallback && config.FALLBACK_PROVIDER) {
    const fallback = createFallback(config);
    if (fallback) chain.push(fallback);
  }
  return new ModelRouter(chain);
}

/** Fallback providers are swappable: add a case here (e.g. a Meta Llama provider) and select it with FALLBACK_PROVIDER. */
function createFallback(config: Config): ModelProvider | null {
  switch (config.FALLBACK_PROVIDER) {
    case "gemini":
      if (!config.FALLBACK_API_KEY || !config.FALLBACK_MODEL) {
        console.warn("FALLBACK_PROVIDER=gemini needs FALLBACK_API_KEY and FALLBACK_MODEL; continuing without a fallback.");
        return null;
      }
      return new GeminiProvider({
        apiKey: config.FALLBACK_API_KEY,
        model: config.FALLBACK_MODEL,
        baseURL: config.FALLBACK_BASE_URL,
        thinkingLevel: config.FALLBACK_THINKING_LEVEL,
      });
    default:
      console.warn(`Unknown FALLBACK_PROVIDER "${config.FALLBACK_PROVIDER}"; continuing without a fallback.`);
      return null;
  }
}
