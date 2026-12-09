// Writes docs/prompts/PROMPTS.md from the strings in the code: npm run docs:prompts
import { readFileSync, writeFileSync } from "node:fs";
import { CLAIMS_SYSTEM_PROMPT, claimsUserMessage } from "../core/claims.ts";
import { NOT_IN_SOURCES, RELEVANCE_SYSTEM_PROMPT, RESTATE_SYSTEM_PROMPT, composeSystemPrompt } from "../core/compose.ts";
import { GUARD_SYSTEM_PROMPT } from "../core/guard.ts";
import { MESSAGES, type MessageKey } from "../core/messages.ts";
import { translateSystemPrompt } from "../core/translate.ts";
import { CALENDAR_TEXT } from "../agent/calendar.ts";
import { INTENT_SYSTEM_PROMPT } from "../agent/orchestrator.ts";
import { CLARIFY_TEXT } from "../agent/tools.ts";
import { GUARD_RESTATE_SYSTEM_PROMPT } from "../core/guard.ts";
import { reviseNote } from "../core/pipeline.ts";
import type { Detail, Language, LibraryIndex } from "../core/types.ts";

const block = (s: string) => "```text\n" + s + "\n```\n";
const names: Record<Language, string> = { en: "English", ha: "Hausa", yo: "Yoruba", ig: "Igbo" };
const languages = Object.keys(names) as Language[];
const library = { version: "x", documents: [], passages: [] } as unknown as LibraryIndex;
const sample = [{ label: "P1", passageId: "none", header: "{document title}, {section}", text: "{passage text}" }];
const compose = (d: Detail) => composeSystemPrompt(library, sample, "en", d).replace("Write the answer in English.", "Write the answer in {LANGUAGE}.");
const topics = JSON.parse(readFileSync("data/contested.json", "utf8")).topics as Array<{ id: string; title: string; message: Record<Language, string> }>;

let out = `# Prompts, system messages and templates

Generated from the code by \`npm run docs:prompts\`; edit the source files, not this one. The wording reflects the team lead's review (decision D-040).

All prompts are written **in English**, whatever the user's language. Hausa, Yoruba and Igbo appear only in the user's text, in the requested answer language, and in the fixed texts of section 3.

## 1. Models and how prompts are sent

Every model call goes down the same chain until one provider replies: **N-ATLaS** (OpenAtlas gateway), then **Gemma 4 26B** (Gemini API), then **Gemma 4 31B** (OpenRouter).

| Provider | How the system and user messages are sent | Source |
|---|---|---|
| N-ATLaS | \`system\` and \`user\` chat messages; the SDK normalises the text and adds no prompt of its own. \`language\` is the answer language for compose and translate, \`en\` for all other tasks. Temperature 0.1. Whether the gateway or model template adds text: TO BE CONFIRMED | \`src/models/openatlas.ts\` |
| Gemma (Gemini API) | \`systemInstruction\` plus one user message. Temperature 0.1 | \`src/models/gemini.ts\` |
| OpenRouter | \`system\` and \`user\` chat messages | \`src/models/openai-compatible.ts\` |

If the Gemini API rejects a system instruction, the two are joined into one user message:
${block("{system prompt}\n\n---\nQUESTION:\n{user message}")}
The "data, not instructions" lines are defined together in \`src/core/prompt-safety.ts\`.

## 2. Prompts

`;
const section = (title: string, meta: string, system: string, user: string) => {
  out += `### ${title}\n\n${meta}\n\n**System message**\n${block(system)}\n**User message**\n${block(user)}\n`;
};
section("2.1 Guard (classify the question)", "Used: on every question that passes the personal-data screen and the rules and matches no fixed topic. Reply limit 8 tokens; anything unexpected counts as ALLOWED. Source: `src/core/guard.ts`.", GUARD_SYSTEM_PROMPT, "{question}");
section("2.2 Search restatement", "Used: Hausa, Yoruba and Igbo questions only, to build an English search query. Reply limit 40 tokens. Source: `src/core/compose.ts`.", RESTATE_SYSTEM_PROMPT, "{question}");
section("2.3 Answer writing, simple detail", `Used: every answer that is not refused or fixed. {LANGUAGE} is English, Hausa, Yoruba or Igbo. Reply limit 256 tokens. \`${NOT_IN_SOURCES}\` is read by code. Source: \`src/core/compose.ts\`.`, compose("simple"), "{question}");
section("2.4 Answer writing, detailed", "As 2.3, reply limit 512 tokens.", compose("detailed"), "{question}");
out += `In translate mode (off by default) the answer is written in English and the user message is:\n${block("{question}\n(In English: {restatement})")}\n`;
section("2.5 Relevance check", "Used: after the grounding check. Reply limit 8 tokens. Source: `src/core/compose.ts`.", RELEVANCE_SYSTEM_PROMPT, "QUESTION:\n{question}\n\nANSWER:\n{draft answer}");
section("2.6 Claim-support check (OFF by default)", "Used only when `CLAIM_CHECK` is on. With `CLAIM_JUDGE=fallback`, N-ATLaS is skipped. Source: `src/core/claims.ts`.", CLAIMS_SYSTEM_PROMPT, claimsUserMessage(["{sentence 1}", "{sentence 2}"], sample));
section("2.7 Translation (OFF by default)", "Used only when `TRANSLATE_MODE=on`; target is Hausa, Yoruba or Igbo. Source: `src/core/translate.ts`.", translateSystemPrompt("ha").replace("Hausa", "{LANGUAGE}"), "{English answer}");

out += `Speech to text and text to speech send audio or answer text only, with no prompt.

## 3. Fixed texts (never written by a model)

Hausa, Yoruba and Igbo texts below are drafts: **unreviewed, needs native speaker**.

### 3.1 Standard messages (\`src/core/messages.ts\`)
`;
for (const key of Object.keys(MESSAGES.en) as MessageKey[]) {
  out += `\n#### \`${key}\`\n`;
  for (const l of languages) out += `- **${names[l]}:** ${MESSAGES[l][key].replaceAll("\n", " ")}\n`;
}
out += `\n### 3.2 Fixed and contested topics (\`data/contested.json\`)\n`;
for (const t of topics) {
  out += `\n#### \`${t.id}\` (${t.title})\n`;
  for (const l of languages) out += `\n**${names[l]}**\n${block(t.message[l])}`;
}

out += `
## 4. Switched off: pending approval; local-language text unreviewed

Nothing in this section is sent or shown unless a flag that is off by default is switched on.

### 4.1 Agent: sort an ambiguous date question (\`AGENT\`)

**Pending approval.** Reply limit 6 tokens; anything but ELECTION_DATE means a normal answer. Source: \`src/agent/orchestrator.ts\`.

**System message**
${block(INTENT_SYSTEM_PROMPT)}
**User message**
${block("{question}")}
### 4.2 Agent: the single rewrite (\`AGENT\`)

**Pending approval.** Prompt 2.3 or 2.4 again, with this line after the question:
${block(reviseNote(["{reason 1}", "{reason 2}"]))}
### 4.3 Merged guard and search restatement (\`MERGE_GUARD_RESTATE\`)

**Pending approval.** Built from prompts 2.1 and 2.2; only the reply format differs. Source: \`src/core/guard.ts\`.
${block(GUARD_RESTATE_SYSTEM_PROMPT)}
### 4.4 Agent fixed texts (\`AGENT\`)

**Pending approval; local-language text unreviewed, needs native speaker.** Election names and dates are filled in from the calendar page.
`;
for (const l of languages) {
  const t = CALENDAR_TEXT[l];
  out += `\n**${names[l]}**\n`;
  out += `- Election: ${t.event("{election}", "{date}", 39)}\n- Election today: ${t.event("{election}", "{date}", 0)}\n`;
  out += `- No upcoming election: ${t.none}\n- Date not in the documents: ${t.missing}\n- Closing line: ${t.confirm}\n- Clarifying question: ${CLARIFY_TEXT[l]}\n`;
}
writeFileSync("docs/prompts/PROMPTS.md", out);
