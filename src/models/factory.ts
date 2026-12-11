import type { Config } from "../config.ts";
import { GeminiProvider } from "./gemini.ts";
import { MockProvider } from "./mock.ts";
import { OpenAICompatibleProvider } from "./openai-compatible.ts";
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
    chain.push(new OpenAtlasProvider({ apiKey: config.OPENATLAS_API_KEY, baseURL: config.OPENATLAS_BASE_URL, timeoutMs: config.NATLAS_TIMEOUT_MS, writeTimeoutMs: config.NATLAS_WRITE_TIMEOUT_MS, speechTimeoutMs: config.SPEECH_TIMEOUT_MS }));
  }
  if (wantFallback && config.FALLBACK_PROVIDER) {
    const fallback = createFallback(config);
    if (fallback) chain.push(fallback);
  }
  if (wantFallback && config.FALLBACK2_PROVIDER) {
    const second = createSecondFallback(config);
    if (second) chain.push(second);
  }
  return new ModelRouter(chain);
}

/**
 * Second fallback slot: tried when N-ATLaS and the first fallback are unavailable. Hosts are profiles of one
 * OpenAI-compatible provider, so another host can be swapped in by configuration.
 */
function createSecondFallback(config: Config): ModelProvider | null {
  switch (config.FALLBACK2_PROVIDER) {
    case "openrouter": {
      const apiKey = config.FALLBACK2_API_KEY || config.OPENROUTER_API_KEY;
      if (!apiKey || !config.FALLBACK2_MODEL) {
        console.warn("FALLBACK2_PROVIDER=openrouter needs OPENROUTER_API_KEY (or FALLBACK2_API_KEY) and FALLBACK2_MODEL; continuing without it.");
        return null;
      }
      return new OpenAICompatibleProvider({
        apiKey,
        timeoutMs: config.FALLBACK2_TIMEOUT_MS,
        model: config.FALLBACK2_MODEL,
        baseURL: config.FALLBACK2_BASE_URL || "https://openrouter.ai/api/v1",
        host: config.FALLBACK2_HOST || "OpenRouter",
        // Do not return reasoning; the provider also ignores any `reasoning` field and <think> blocks.
        extraBody: { reasoning: { exclude: true } },
        hostFromResponse: true,
      });
    }
    case "llama":
    case "openai-compatible":
      if (!config.FALLBACK2_API_KEY || !config.FALLBACK2_MODEL || !config.FALLBACK2_BASE_URL) {
        console.warn("FALLBACK2_PROVIDER needs FALLBACK2_API_KEY, FALLBACK2_MODEL and FALLBACK2_BASE_URL; continuing without it.");
        return null;
      }
      return new OpenAICompatibleProvider({
        apiKey: config.FALLBACK2_API_KEY,
        timeoutMs: config.FALLBACK2_TIMEOUT_MS,
        model: config.FALLBACK2_MODEL,
        baseURL: config.FALLBACK2_BASE_URL,
        host: config.FALLBACK2_HOST,
      });
    default:
      console.warn(`Unknown FALLBACK2_PROVIDER "${config.FALLBACK2_PROVIDER}"; continuing without it.`);
      return null;
  }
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
        retries: config.FALLBACK_RETRIES,
        timeoutMs: config.FALLBACK_TIMEOUT_MS,
      });
    default:
      console.warn(`Unknown FALLBACK_PROVIDER "${config.FALLBACK_PROVIDER}"; continuing without a fallback.`);
      return null;
  }
}
