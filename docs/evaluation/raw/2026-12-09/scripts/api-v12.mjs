import { readFileSync, writeFileSync } from "node:fs";
const f = "docs/API.md";
let s = readFileSync(f, "utf8");
const rep = (a, b) => { if (!s.includes(a)) throw new Error("no match: " + a.slice(0, 50)); s = s.replace(a, b); };
rep("**Contract version 1.1 · 5 December 2026.**", "**Contract version 1.2 · 5 December 2026.**");
rep("  relevanceCheckedBy?: string;      // model that ran the relevance check (answered only)\n",
    "  relevanceCheckedBy?: string;      // model that ran the relevance check (answered only)\n  claimsCheckedBy?: string;         // model that ran the claim-support check (answered only)\n  translatedBy?: string;            // translate mode only: model that translated the checked English answer\n");
rep("| `relevance_unavailable` | An answer was written but could not be checked, so only passages are shown | \"We couldn't check the answer, so here are the official passages.\" |\n",
    "| `relevance_unavailable` | An answer was written but could not be checked, so only passages are shown | \"We couldn't check the answer, so here are the official passages.\" |\n" +
    "| `claim_check_unavailable` | An answer was written but its sentences could not be checked against the passages, so only passages are shown (`status: retrieval_only`) | Same as `relevance_unavailable` |\n" +
    "| `claims_removed` | Sentences the passages did not support were removed from the answer before it was shown | \"Parts of the answer that the official passages did not support were removed.\" |\n" +
    "| `translated` | Translate mode (off by default): written and checked in English, then machine-translated | \"Written in English from the official documents, then machine-translated.\" |\n" +
    "| `translation_unavailable` | Translate mode: the translation was missing or changed a number or citation, so the checked English answer is shown | \"Translation is not available, so the answer is shown in English.\" |\n");
rep("| 1.1 | 2026-12-05 | Non-breaking:", "| 1.1 | 2026-12-05 | Non-breaking:");
s = s.trimEnd() + "\n| 1.2 | 2026-12-05 | Non-breaking (additive): claim-support check on every drafted answer. New optional fields `claimsCheckedBy`, `translatedBy`; new notices `claims_removed`, `claim_check_unavailable`, `translated`, `translation_unavailable`. An answer the claim check empties is reported as `not_confirmed` / `grounding_failed` (existing reason). No field, route, status or reason removed or renamed. |\n";
writeFileSync(f, s);
const lines = s.split("\n");
const i = lines.findIndex((l) => l.startsWith("| `not_confirmed` | `grounding_failed`"));
console.log(lines[i]);
