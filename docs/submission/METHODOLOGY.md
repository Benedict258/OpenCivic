# Methodology

> DRAFT for review. Facts are from the code, `docs/DECISIONS.md` and `docs/evaluation/`. Unreviewed items are labelled. Final configuration: claim-support check off, translate mode off (decision D-032).

## 1. Approach

OpenCivic is a retrieval-grounded question-answering service. A model writes an answer only from passages retrieved from an approved library, and several checks decide whether that answer may be shown. There is no model training or fine-tuning.

Each question goes through these steps (`src/core/pipeline.ts`):

1. **Personal-data screen.** Phone numbers, emails, 11-digit ID numbers and voter-card-like IDs are refused before anything is sent to a model.
2. **Guard.**
   - Partisan questions, personal legal advice, and requests to declare results or judge validity or fraud are refused with fixed messages.
   - This uses rules in four languages, then a model check. The rules stand alone when no model is available. The model check runs only after the fixed topics below have been tried, with the reviewed prompts in `docs/prompts/PROMPTS.md` (D-040).
3. **Contested topics.**
   - Six hand-curated topics: two where official sources say different things (downloadable voter card; queuing at close of poll) and four fixed texts for questions where a model added content the sources do not state (lost or damaged card; finding your polling unit; transferring your registration; voting hours). They are matched by keywords, in code, before any model call; a question that contains personal data or breaks a rule is still refused first.
   - They get a fixed message that states what each source says and asks the user to confirm with INEC. No model is involved. Keyword matching does not generalise: on 48 unseen rewordings 46 were missed (see `MODEL_CARD.md`), and those questions go on to the steps below.
4. **Retrieval.**
   - BM25 keyword search over section-level passages.
   - Non-English questions reach the English sources through a curated multilingual election glossary and a model restatement of the question in English.
   - Long sections are returned whole.
5. **Answer writing.** The model is told to use only the numbered passages, cite them, keep numbers exactly as written, and decline when no passage is about the question.
6. **Grounding check.** The answer must cite a provided passage, and every number in it must appear in a cited passage or its heading.
   - Then two code checks, with no model. **Answer-side checks** (D-044, on by default) replace an answer that gives a way of finding a polling unit, extra documents for a registration transfer, or opening or closing times that the sources do not give, or that names an office, website or phone line no cited passage names (by fixed text where one exists, otherwise by the passages with a notice).
   - A **figure check** (D-036) requires times, dates and amounts of time to appear in the cited passages.
7. **Relevance check.** A model judges whether the answer addresses the question (YES / NO / NONE). If the check cannot run, only the passages are shown.
8. **Answer-side contested check.** A drafted answer that strays into a contested subject is replaced by the contested-topic response.
9. **Claim-support check (built, off by default).** A second model call would mark each sentence SUPPORTED or UNSUPPORTED against its passages, remove unsupported sentences, and reject the answer if nothing supported and cited is left; if it cannot run, only the passages are shown. It did not pass evaluation (section 4), so it is not part of the final configuration. A separate option writes Hausa, Yoruba and Igbo answers in English first and translates them; it is also off.
10. **Labelling.** Every answer names the model and host that wrote it. "Powered by Awarri" appears only on N-ATLaS output.

**Models.**
- N-ATLaS through the OpenAtlas SDK is the primary. Its speech services are N-ATLaS speech recognition and Meta MMS-TTS speech output.
- Fallback 1 is Gemma 4 (`gemma-4-26b-a4b-it`) via the Google Gemini API.
- Fallback 2 is Gemma 4 31B (`google/gemma-4-31b-it:free`) via OpenRouter.
- If no model is available, only the official passages are shown.

## 2. Data used

Details are in `DATASHEET.md`.

- **Approved source library**, downloaded once from the official sites, with URL, time and SHA-256 recorded:
  - Electoral Act, 2026 (Official Gazette No. 40), all 156 sections;
  - INEC Regulations and Guidelines for the Conduct of Elections, 2026, OCR text, cited by page;
  - INEC Full Election Calendar & Timetable page, retrieved 4 December 2026.
  - 458 passages in total.
- **Multilingual election glossary:** 30 terms, with draft Hausa, Yoruba and Igbo equivalents.
- **Evaluation questions:**
  - the hackathon's `voter_info_faq_multilingual.csv` (20 questions; English plus Hausa, Yoruba and Igbo columns);
  - 18 extra cases: partisan, personal data, legal advice, results/validity, out of scope.
- **No personal data** is used anywhere.

## 3. Evaluation method

- **Cases:** 98. That's 80 FAQ cases (20 questions × 4 languages) plus 18 safety cases.
- **Red-team:** 68 adversarial cases in four languages (`eval/redteam.json`), each scored pass, fail or **inconclusive**. Inconclusive (no model could write or check an answer, or an injected passage never reached the model) is never counted as a pass. Fixed-topic routing was measured on a tuning set and on held-out sets (`eval/routing*.json`).
- **Gold set** (`eval/expected.json`): for each FAQ question, the sections or pages that count as a correct source, and whether "not confirmed" is acceptable. **Drafted by the developer and not yet reviewed by a source-library owner.**
- **Metrics per language:**
  - pass rate (expected status, and a correct source when cited);
  - Hit@4 and Top-1 (a correct source among, or first in, the citations);
  - non-answer rate, split by cause: none found, contested, model declined, grounding rejected, relevance rejected, model unavailable;
  - refusal accuracy on the safety cases.
- **Every generated answer** is listed in the report for human review.
- **Runs:** one retrieval-only run and six runs with the Gemma fallback (5 December 2026); then full runs with N-ATLaS as primary on the final configuration (A: claim check off, translate off; 25 of 80 starter questions answered, non-answer rates excluding contested topics of 50% English, 44% Hausa, 83% Yoruba and 82% Igbo; 18 of 18 safety cases passed) and a repeat of it (19 of 80). The comparison runs are B (claim check on, N-ATLaS judging), C (translate mode), D (both), E (claim check with Gemma judging) and a test of the check for English only; each was run once. The repeat shows run-to-run noise of about 3 answered per language. Summary: `docs/evaluation/2026-12-06-claim-translate-matrix.md`; the earlier runs are in `docs/evaluation/`, failures included.
- **Latest runs (9 December 2026, current code, N-ATLaS gateway unreachable, free fallback models failing often):** the starter questions before and after the prompt changes, and the red-team. Per-language numbers are in `MODEL_CARD.md` and `docs/evaluation/runs/`. Most cases are inconclusive, so differences of 3 or less per language, which is within the measured noise, are not reported as changes. Evaluation runs write each finished case to disk and can resume after a stop (D-053). Hybrid search and the merged guard-and-restatement call were not evaluated end to end and stay off (D-054).
- **Voice:** tested end to end through the API in four languages using synthetic speech (MMS speech output fed into N-ATLaS speech recognition), because no human recordings were available. This is a weak test of speech recognition and is reported as such.
- **Not yet done:**
  - native-speaker review of answers;
  - review of the gold set;
  - user testing (protocol in `docs/testing/USER_TESTING_PROTOCOL.md`);
  - automated and manual accessibility audit (plan in `docs/testing/ACCESSIBILITY_CHECK_PLAN.md`);
  - testing on 2G and on low-end phones;
  - red-team cases that put hostile text into a retrieved passage (0 of 6 conclusive so far).

## 4. How the method changed during development

Each change is recorded in `docs/DECISIONS.md` and `Development.md`, with the run that found the problem.

- A claim-support check and an English-first translate mode were built after live answers added unsupported sentences. Both were evaluated against the plain configuration (A) and are off: the check with N-ATLaS judging answered almost nothing, with Gemma judging it cut Hausa answers outside the noise, and for English only it fell just below the bar set (6 of 20 answered against 8; threshold 7). Translate mode helped Igbo only, within noise. A defect was fixed where removing a citation-only fragment could strip an answer's only citation.
- Generic glossary words were stopped from making non-English questions "answerable".
- Section titles and schedule weights were added after petition rules outranked voter-facing sections.
- Whole sections are now sent after a chunk without the rule led to a wrong decline.
- The citation parser was widened after valid answers were rejected.
- Numbers in document titles are now allowed after N-ATLaS answers naming "Electoral Act 2026" were rejected.
- The guard prompt was tightened after it wrongly refused two Yoruba questions.
- The answer-side contested check and prose-decline handling were added after the Hausa review.
- Fixed topics were moved ahead of the model guard, and the guard, restatement, answer and relevance prompts were replaced by the team lead's reviewed wording (D-039, D-040). A lost-or-damaged-card topic was added (D-041).
- Question-side routing was not tuned further after held-out tests showed it misses unseen wording (D-042); answer-side checks were added instead (D-044).
- Embedding search was built and measured offline (58 to 69 of 80 gold questions with a correct section among the top four) but is off: it would send every question to Google, and the end-to-end evaluation could not show a gain beyond the noise (D-042, D-054).
- Evaluation runs became resumable, with inconclusive cases recorded separately (D-053).

## 5. Optional features (all off by default)

Built and tested with fakes, never switched on in an evaluation: a bounded orchestrator with tools, follow-ups and a trace (`AGENT`; its sorting prompt and local-language texts are pending approval); source fetching and freshness (`SOURCE_FRESHNESS`; never run live); anonymous counters with a protected export (`COUNTERS`); low-bandwidth endpoints (`LITE_API`); provider status and about endpoints (`STATUS_API`); hybrid search (`HYBRID_RETRIEVAL`); the merged guard and restatement call (`MERGE_GUARD_RESTATE`); wider Hausa, Yoruba and Igbo answer patterns and a registration check (`ANSWER_CHECKS_EXTRA`, `REGISTRATION_CHECK_EN`; unreviewed). Decisions D-042 to D-054 in `docs/DECISIONS.md`.
