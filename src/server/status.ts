import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Config } from "../config.ts";

export interface Probe {
  /** Safe public name: never a host, URL or key. */
  name: string;
  model: string;
  reach: (signal: AbortSignal) => Promise<boolean>;
}

/** One cheap list/read request per configured provider; no model is asked to generate anything. */
export function probesFrom(config: Config, fetchImpl: typeof fetch = fetch): Probe[] {
  const get = (url: string, headers: Record<string, string>) => async (signal: AbortSignal) => (await fetchImpl(url, { headers, signal })).ok;
  const probes: Probe[] = [];
  const base = (url: string) => url.replace(/\/+$/, "").replace(/\/v1$/, "");
  if (config.OPENATLAS_API_KEY && config.OPENATLAS_BASE_URL) {
    probes.push({ name: "N-ATLaS", model: "N-ATLaS", reach: get(`${base(config.OPENATLAS_BASE_URL)}/v1/models`, { Authorization: `Bearer ${config.OPENATLAS_API_KEY}` }) });
  }
  if (config.FALLBACK_API_KEY && config.FALLBACK_MODEL) {
    probes.push({ name: "fallback", model: config.FALLBACK_MODEL, reach: get(`https://generativelanguage.googleapis.com/v1beta/models/${config.FALLBACK_MODEL}`, { "x-goog-api-key": config.FALLBACK_API_KEY }) });
  }
  if (config.FALLBACK2_PROVIDER === "openrouter" && config.FALLBACK2_MODEL) {
    probes.push({ name: "second fallback", model: config.FALLBACK2_MODEL, reach: get("https://openrouter.ai/api/v1/key", { Authorization: `Bearer ${config.FALLBACK2_API_KEY || config.OPENROUTER_API_KEY}` }) });
  }
  return probes;
}

/** Reachability, cached so that visitors cannot make the server hammer a provider. */
export function providerStatus(probes: Probe[], options: { cacheMs?: number; timeoutMs?: number; now?: () => number } = {}) {
  const now = options.now ?? Date.now;
  let cached: { at: number; value: Promise<{ checkedAt: string; providers: Array<{ name: string; model: string; reachable: boolean }> }> } | null = null;
  return () => {
    if (!cached || now() - cached.at >= (options.cacheMs ?? 300_000)) {
      const at = now();
      const value = Promise.all(
        probes.map(async (p) => ({ name: p.name, model: p.model, reachable: await p.reach(AbortSignal.timeout(options.timeoutMs ?? 5_000)).catch(() => false) })),
      ).then((providers) => ({ checkedAt: new Date(at).toISOString(), providers }));
      cached = { at, value };
    }
    return cached.value;
  };
}

const read = (path: string) => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
};

/** The bullet points under the README's limitations heading. */
export function limitations(readme: string): string[] {
  const section = /^##+ [^\n]*(?:limits|limitations)[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/im.exec(readme)?.[1] ?? "";
  return section.split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2).replaceAll("**", "").trim());
}

/** Facts about this build, all read from files in the repository. */
export function about(config: Config, paths = { glossary: config.GLOSSARY_PATH, evaluation: "data/last-eval.json", readme: "README.md" }) {
  const glossary = read(paths.glossary);
  const evaluation = read(paths.evaluation);
  return {
    glossaryVersion: glossary ? createHash("sha256").update(glossary).digest("hex").slice(0, 12) : null,
    defaults: {
      answerChecks: config.ANSWER_CHECKS,
      figureCheck: config.FIGURE_CHECK,
      claimCheck: config.CLAIM_CHECK,
      translateMode: config.TRANSLATE_MODE,
      hybridRetrieval: config.HYBRID_RETRIEVAL,
      semanticRouting: config.SEMANTIC_ROUTING,
      mergedGuardRestate: config.MERGE_GUARD_RESTATE,
      agent: config.AGENT,
      sourceFreshness: config.SOURCE_FRESHNESS,
      counters: config.COUNTERS,
      compression: config.COMPRESSION,
      titleBoost: config.TITLE_BOOST,
    },
    lastEvaluation: evaluation ? (JSON.parse(evaluation) as unknown) : null,
    knownLimitations: limitations(read(paths.readme) ?? ""),
  };
}
