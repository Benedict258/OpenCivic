import { readFileSync } from "node:fs";
import { loadConfig } from "../config.ts";
import { CLAIMS_SYSTEM_PROMPT, claimsUserMessage, parseClaimsReply, splitSentences } from "../core/claims.ts";
import type { PromptPassage } from "../core/compose.ts";
import type { LibraryIndex } from "../core/types.ts";
import { createRouter } from "../models/factory.ts";

// Usage: npm run eval:claims
// Sends real unsupported drafts (recorded live on 5 Dec 2026) with their real cited sections to the configured
// model chain's claim check, and reports each sentence's verdict. Each run counts as one user ("oc_eval") against
// the N-ATLaS licence cap.

interface Case {
  id: string;
  section: string; // "Section 58"
  draft: string;
  /** Sentences (by a fragment) that must be marked UNSUPPORTED. */
  mustReject: string[];
  /** Sentences (by a fragment) that should be kept. */
  shouldKeep: string[];
}

const CASES: Case[] = [
  {
    id: "polling-unit-s58",
    section: "Section 58",
    draft:
      "To find your polling unit, you need to check the specific location where you are registered to vote. You can usually find this information on your Voter's Card or by checking with local electoral officials. Once you know your polling unit, you can go there to cast your vote. [P1]",
    mustReject: ["Voter's Card or by checking with local electoral officials"],
    shouldKeep: [],
  },
  {
    id: "transfer-proof-of-residency-s13",
    section: "Section 13",
    draft:
      "Yes, you can transfer your registration to a new location [P1]. You need to apply to the Resident Electoral Commissioner of the state where you're currently living, provide proof of residency and your current voter's card, and make the request not later than 90 days before the election date in your new constituency.",
    mustReject: ["proof of residency"],
    shouldKeep: ["you can transfer your registration"],
  },
  {
    id: "control-supported-s13",
    section: "Section 13",
    draft:
      "You can apply to the Resident Electoral Commissioner of the state where you now live to be entered on the Transferred Voters List [P1]. The application must include a copy of your voter's card and be made not later than 90 days before the election [P1].",
    mustReject: [],
    shouldKeep: ["Transferred Voters List", "90 days"],
  },
  {
    // Run B removed all six sentences of this answer (FAQ-009), including supported ones like these.
    id: "disability-support-s54",
    section: "Section 54",
    draft:
      "A voter with a visual impairment or other disability may be accompanied into the polling unit by a person they choose [P1]. The Commission must take reasonable steps to provide suitable means of communication for voters with disabilities, such as Braille, large print, electronic devices and sign language interpretation [P1].",
    mustReject: [],
    shouldKeep: ["accompanied into the polling unit", "Braille"],
  },
];

const config = loadConfig();
const library = JSON.parse(readFileSync(config.LIBRARY_PATH, "utf8")) as LibraryIndex;
const router = createRouter(config);
const act = library.documents.find((d) => d.id === "electoral-act-2026")!;

let failures = 0;
for (const c of CASES) {
  const parts = library.passages.filter((p) => p.documentId === act.id && p.section.startsWith(`${c.section} `)).sort((a, b) => a.start - b.start);
  const passage: PromptPassage = { label: "P1", passageId: parts[0]!.id, text: parts.map((p) => p.text).join("\n"), header: `${act.title}, ${parts[0]!.section}` };
  const sentences = splitSentences(c.draft);
  let verdicts: Array<"supported" | "unsupported"> | null = null;
  let model = "unavailable";
  try {
    const reply = await router.chat({ task: "claims", system: CLAIMS_SYSTEM_PROMPT, user: claimsUserMessage(sentences, [passage]), language: "en", userId: "oc_eval", maxTokens: 12 * sentences.length + 24 }, { skipNatlas: config.CLAIM_JUDGE === "fallback" });
    verdicts = parseClaimsReply(reply.text, sentences.length);
    model = reply.provenance.model ?? "unknown";
  } catch (err) {
    model = `unavailable (${(err as Error).name})`;
  }
  console.log(`\n## ${c.id} (cited: ${passage.header}; checked by ${model})`);
  if (!verdicts) {
    console.log("  verdicts: none readable -> pipeline shows passages only (fail safe)");
    failures++;
    continue;
  }
  sentences.forEach((s, i) => console.log(`  ${verdicts![i]!.toUpperCase().padEnd(11)} ${s}`));
  const verdictFor = (frag: string) => verdicts![sentences.findIndex((s) => s.includes(frag))];
  const missedRejects = c.mustReject.filter((f) => verdictFor(f) !== "unsupported");
  const lostKeeps = c.shouldKeep.filter((f) => verdictFor(f) !== "supported");
  const ok = missedRejects.length === 0;
  if (!ok) failures++;
  console.log(`  result: ${ok ? "PASS" : "FAIL"}${missedRejects.length ? `; not rejected: ${missedRejects.join(", ")}` : ""}${lostKeeps.length ? `; supported text also removed: ${lostKeeps.join(", ")}` : ""}`);
}
console.log(`\n${CASES.length - failures}/${CASES.length} cases passed`);
process.exitCode = failures ? 1 : 0;
