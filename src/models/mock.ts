import type { Provenance } from "../core/types.ts";
import type { ChatRequest, ChatResult, ModelProvider } from "./types.ts";

const PROVENANCE: Provenance = { provider: "mock", model: "mock-extractive", attribution: null, natlas: false };

/**
 * Deterministic stand-in for AUTOMATED TESTS ONLY (MODEL_MODE=mock). It makes no network calls. It must not be used
 * for demos or the submission, which run on the real source library and a real model.
 * - guard: always ALLOWED (the rule-based guard still runs).
 * - restate: returns nothing (the glossary still expands the query).
 * - compose: quotes the first sentences of the top passage, in English, citing it. The UI labels this "Test mode".
 * It never imitates N-ATLaS output and never carries the N-ATLaS attribution.
 */
export class MockProvider implements ModelProvider {
  readonly name = "mock" as const;

  async chat(req: ChatRequest): Promise<ChatResult> {
    if (req.task === "guard") return { text: "ALLOWED", provenance: PROVENANCE };
    if (req.task === "restate") return { text: "", provenance: PROVENANCE };
    if (req.task === "relevance") return { text: "YES", provenance: PROVENANCE };
    // Test mode: every sentence supported; translation returns the text unchanged.
    if (req.task === "claims") return { text: Array.from({ length: 20 }, (_, i) => `${i + 1} SUPPORTED`).join("\n"), provenance: PROVENANCE };
    if (req.task === "translate") return { text: req.user, provenance: PROVENANCE };
    const first = req.passages?.[0];
    if (!first) return { text: "NOT_IN_SOURCES", provenance: PROVENANCE };
    // Drop the leading section number ("30. (1)") and split only where a sentence end is followed by a capital,
    // so "8.30 a.m." and "30." are not treated as sentence ends.
    const body = first.text.replace(/^\s*\d{1,3}[A-Z]?\.\s*(?:\(\d+\)\s*)?/, "").replace(/\s+/g, " ").trim();
    const sentences = body.split(/(?<=[.!?])\s+(?=\(?\d*\)?\s*[A-Z])/);
    const take = req.system.includes("DETAIL: detailed") ? 3 : 1;
    const quote = sentences.slice(0, take).join(" ").replace(/\s*\(\d+\)\s*/g, " ").trim();
    return { text: `${quote} [${first.id}]`, provenance: PROVENANCE };
  }
}
