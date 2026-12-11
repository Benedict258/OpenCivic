# AI-tools disclosure: OpenCivic

> DRAFT for review. Written on 11 December 2026 from what the repository itself records: `README.md` ("AI tools used"), the first-session log (root `Build-Context-Memory.json`, sessions 001–005), `Development.md`, `docs/DECISIONS.md`, `Checkpoint/` and the committed session scripts. Only tools the repository shows are listed. The README sentence stays as it is, by the owner's rule.

## 1. AI tools used while building

| Tool | What the repository shows | Where |
|---|---|---|
| **Claude Code** (Anthropic) | "Used as an AI coding and research assistant for implementation, fact-checking and documentation drafts." The first-session log names "Claude (Claude Code)" as the AI agent for sessions 002–005 (3–5 December 2026): phase 1 research, fact-check and proposed scope; the phase 2 platform build (core, text journey, voice wiring, evaluation); phase 3, the backend end to end on the real source library; and phase 4, the live fallback model, contested topics and live evaluation in four languages. | `README.md`; `Build-Context-Memory.json` |
| **GitHub Copilot Task Agent** | Named as the AI agent of session 001 in the first-session log. That session created the starter instruction file `AI_Starter.md` and the `Build-Context-Memory.json` template, before the OpenCivic project content existed. | `Build-Context-Memory.json` |
| **Claude Design** | The design hand-off pack (`docs/design-handoff/`) was prepared "for Claude Design". The repository does not record what, if anything, was produced with it. | `Development.md`, 5 December 2026 |

Sessions after 5 December 2026 are not recorded in that log, so which tools were used for the later work (6–9 December) is not stated here. [NEEDS BENEDICT: confirm whether any other AI tool was used, and whether to describe the later sessions.]

By the owner's rule, commit messages carry no AI attribution lines, so the disclosure is made in the documentation.

## 2. What was AI-assisted, and how it was checked

The repository does not mark individual files or lines as written by a person or by an AI tool, so this section does not split the work that way. It lists the checks the repository records:

- **Automated tests:** `npm test` (Vitest, fakes only, no live models) and `npm run typecheck`. The change log records the test count at each stage.
- **Evaluation runs:** `npm run eval` (98 cases: 80 starter questions in four languages and 18 safety cases), the red-team set (68 cases) and the fixed-topic routing sets. Results are kept in `docs/evaluation/` and `docs/evaluation/runs/`, with inconclusive cases counted separately and never as passes. Weak results are reported as they are (for example, the fixed topics missed 46 of 48 unseen rewordings).
- **Decisions by the team lead:** prompts were audited (`dc284a1`) and then replaced by the team lead's reviewed wording (D-039, D-040). Design choices are recorded with reasons in `docs/DECISIONS.md`. The README AI disclosure was added without a "reviewed and tested" sentence (`Development.md`, 4 December 2026).
- **Not done:** no native-speaker review of Hausa, Yoruba or Igbo text, no independent security review, no accessibility audit and no user testing (`docs/submission/GAP_TABLE.md`). AI-drafted local-language text stays labelled "unreviewed, needs native speaker".

## 3. AI models used at run time

These are dependencies of the running service, not tools used to write it. Details are in `MODEL_CARD.md`.

| Role | Model | Host |
|---|---|---|
| Answers, relevance check, query restatement (primary) | N-ATLaS | Self-hosted OpenAtlas gateway (temporary) |
| Speech to text | N-ATLaS ASR | Same gateway |
| Text to speech | Meta MMS-TTS; SoroTTS for Igbo | Same gateway |
| Fallback 1 | Gemma 4 (`gemma-4-26b-a4b-it`) | Google Gemini API, free tier |
| Fallback 2 | Gemma 4 31B (`google/gemma-4-31b-it:free`) | OpenRouter, then Google AI Studio, free tier |

No model was trained or fine-tuned for OpenCivic. When no model is available, the service shows the official passages only, or a fixed, source-cited text for the fixed topics.
