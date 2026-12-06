# Claim check × translate mode: runs A–D (6 December 2026) — DRAFT

Four full runs on the real model chain (N-ATLaS first), 98 cases each, no tunnel, one run per configuration. Library version `4d5ab7b01f17`; glossary at the version before the 6 December additions (hash `9e8f01b117c6`). Raw results are in `var/eval/` (git-ignored); this page is the summary.

| Run | Claim check | Translate mode | Report |
|---|---|---|---|
| A | off | off | `2026-12-05-23-43-51` |
| B | on | off | `2026-12-06-20-57-03` |
| C | off | on | `2026-12-06-21-30-47` |
| D | on | on (checks run on the English draft, then translate) | `2026-12-06-22-01-12` |

**Read this first.** Each configuration was run once, and the model is not deterministic. English questions are not affected by translate mode, so English in A and C is a control for noise: A answered 9 of 20 and passed 12; C answered 8 and passed 15. Differences of one to three questions are inside that noise. The gold set (`eval/expected.json`) and the Hausa, Yoruba and Igbo questions are unreviewed drafts. "Pass" means the status was as expected and a cited passage was in the gold set.

## 1. Answered and not answered (starter-FAQ questions, 20 per language)

Not answered = no generated text was shown (`not_confirmed`, or passages only). Contested topics (2 per language, 3 for Igbo in A) are non-answers by design and left out of the percentage.

| Language | A: answered | A: not answered, excl. contested | B: answered | B | C: answered | C | D: answered | D |
|---|---|---|---|---|---|---|---|---|
| en | 9 | 50% (9/18) | 2 | 89% (16/18) | 8 | 56% (10/18) | 3 | 83% (15/18) |
| ha | 10 | 44% (8/18) | 0 | 100% (18/18) | 9 | 50% (9/18) | 2 | 89% (16/18) |
| yo | 3 | 83% (15/18) | 0 | 100% (18/18) | 2 | 89% (16/18) | 0 | 100% (18/18) |
| ig | 3 | 82% (14/17) | 0 | 100% (18/18) | 6 | 67% (12/18) | 1 | 94% (17/18) |

Pass (of 20): en 12 / 10 / 15 / 12; ha 12 / 11 / 14 / 14; yo 9 / 7 / 10 / 10; ig 11 / 12 / 12 / 11 (A / B / C / D).

## 2. Sentences trimmed or removed (claim check, runs B and D)

| | B (claim check on) | D (claim check + translate) |
|---|---|---|
| Sentences removed in total | 46 | 56 |
| Answers shown with some sentences removed | 2 (en) | 6 (en 3, ha 2, ig 1) |
| Answers rejected because nothing supported and cited was left | 11 (en 5, ha 2, yo 2, ig 2) | 9 (en 3, ha 3, yo 2, ig 1) |
| Removed sentences that were only a citation fragment or very short, e.g. "(Passage [P4])" or "This information is from [P2]." | 3 | 5 |

Two of B's 11 rejections followed the removal of such a citation fragment, which took the only citation marker out of the answer. That is a defect in how the check treats citation-only text, not a judgement about the answer.

**How many removals were wrong is not known.** It needs a reviewer: for English, someone reading the passage and the removed sentence; for Hausa, Yoruba and Igbo, native speakers. What the data do show:
- Removed sentences include ones that read as supported by their passage, e.g. in FAQ-009 (support for voters with disabilities) all six sentences were removed, including the one saying a visually impaired voter may be accompanied by a person they choose (the passage is s.54).
- Run A's English answer to FAQ-001 ("find your local election office") looks poor against s.19, so a stricter check may catch real problems too. Which of the 46 removals are of that kind has not been counted.
- Earlier, `npm run eval:claims` against the real model marked a correct opening sentence of the s.13 answer unsupported.

## 3. Steps that could not run, and why

| Step | Runs | Count | Cause |
|---|---|---|---|
| Answer writing (no model available) | A–D | 0 | — |
| Relevance check unavailable | A–D | 0 | — |
| Claim check unavailable (passages shown instead) | B | 10 of 80 FAQ cases (en 1, ha 4, yo 2, ig 3) | N-ATLaS replied but the verdicts could not be read, e.g. a reply of "1. UNAVAILABLE 2. AVAILABLE 3. UNAVAILABLE" instead of SUPPORTED / UNSUPPORTED |
| Claim check unavailable | D | 8 of 80 (en 1, ha 3, yo 1, ig 3) | Same: unreadable reply from N-ATLaS |
| Translation not used (the checked English answer is shown instead) | C | 5 of 60 non-English FAQ cases (ha 2, ig 3) | Citation markers changed in the translation (2); numbers changed (3), e.g. a year turned into a different year |
| Translation not used | D | 1 (ig) | Numbers changed |

The number and citation checks on translations did their job: a translation that altered a number or a citation was not used. Translated answers in C: ha 7, yo 2, ig 3; in D: ha 2.

## 4. Reading the four runs

- **B (claim check on) is not usable as it stands.** Answered FAQ questions fall to 2 in English and 0 or 1 in the other languages, almost all of it the claim check removing sentences or rejecting answers. The model doing the checking (N-ATLaS) is the weak part: it over-strikes, and in 10 of 80 cases its reply could not be read.
- **D has the same problem**, a little worse in Hausa and Igbo than C, and cannot be separated from B's.
- **C (translate on, claim check off)** answers as many as A in English and Hausa, fewer in Yoruba (2 vs 3, noise), and more in Igbo (6 vs 3). Only the Igbo gain looks larger than the noise seen in English, and it is three questions.
- Almost every Hausa, Yoruba and Igbo non-answer in A and C is the model declining ("model declined") on questions where the right sections were retrieved. See `2026-12-06-local-language-failure-review.md`.

## 5. Recommendation: one default

**Default: A (claim check off, translate off), with both features kept built and switched off.**

What it costs:
- **No claim check.** The two unsupported sentences that motivated it (the s.58 "Voter's Card or local electoral officials" sentence and the s.13 "proof of residency" sentence) are no longer stopped. Only the grounding check (invented numbers, missing citations) and the relevance check remain. Those answers can reach users again, and the limitations text should say so.
- **Local-language coverage stays low:** Yoruba and Igbo answered 3 of 20 each in A, Hausa 10 of 20.
- Translate mode's possible Igbo gain (3 → 6) is given up.

Why not B or D: they answer almost nothing, so the product would show "not confirmed" or bare passages for nearly every question. Why not C: the evidence for translate mode is one language, within noise of one run, and your standing decision is that it stays off until you decide. If you choose C, its costs are that Hausa, Yoruba and Igbo answers are machine translations of an English draft (unreviewed wording, one more model call), and the safety checks dropped 6 of 20 translation attempts across C and D (5 of 17 in C), which then fell back to the English answer.

A change that could make the claim check usable, not yet tried: have a different model judge the sentences (for example Gemma, as in the fallback chain), and keep citation-only text out of the sentence list. That sends the draft answer and passages to the fallback provider, which the privacy notice already covers for fallbacks. Waiting for your decision before trying it.
