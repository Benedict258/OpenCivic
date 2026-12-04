import type { Config } from "../config.ts";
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
    // The fallback provider is added once the model choice is approved (see docs/DECISIONS.md, D-004).
    console.warn(`FALLBACK_PROVIDER "${config.FALLBACK_PROVIDER}" is not implemented yet; continuing without a fallback.`);
  }
  return new ModelRouter(chain);
}
