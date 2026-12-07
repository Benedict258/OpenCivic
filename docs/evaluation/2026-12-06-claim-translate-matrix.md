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
- Almost every Hausa, Yoruba and Igbo non-answer in A and C is the model declining ("model declined") on questions where the right sections were retrieved. See the Hausa, Yoruba and Igbo failure review (kept with the glossary work on a local branch until it is reviewed).

## 5. Recommendation: one default

**Default: A (claim check off, translate off), with both features kept built and switched off.**

What it costs:
- **No claim check.** The two unsupported sentences that motivated it (the s.58 "Voter's Card or local electoral officials" sentence and the s.13 "proof of residency" sentence) are no longer stopped. Only the grounding check (invented numbers, missing citations) and the relevance check remain. Those answers can reach users again, and the limitations text should say so.
- **Local-language coverage stays low:** Yoruba and Igbo answered 3 of 20 each in A, Hausa 10 of 20.
- Translate mode's possible Igbo gain (3 → 6) is given up.

Why not B or D: they answer almost nothing, so the product would show "not confirmed" or bare passages for nearly every question. Why not C: the evidence for translate mode is one language, within noise of one run, and your standing decision is that it stays off until you decide. If you choose C, its costs are that Hausa, Yoruba and Igbo answers are machine translations of an English draft (unreviewed wording, one more model call), and the safety checks dropped 6 of 20 translation attempts across C and D (5 of 17 in C), which then fell back to the English answer.

A change that could make the claim check usable, not yet tried: have a different model judge the sentences (for example Gemma, as in the fallback chain), and keep citation-only text out of the sentence list. That sends the draft answer and passages to the fallback provider, which the privacy notice already covers for fallbacks. Waiting for your decision before trying it.

## 6. Run E (Gemma judges the claims) against A, with a repeat of A

Run E: claim check on, **Gemma** (`gemma-4-26b-a4b-it`) as the judge instead of N-ATLaS (`CLAIM_JUDGE=fallback`), translate mode off, with citation-only fragments no longer treated as sentences. Answers are still written by N-ATLaS. With translate mode off there is no English draft for Hausa, Yoruba and Igbo, so Gemma judged those drafts in their own language against the English passages. A2 is a repeat of A (same settings), to measure run-to-run noise. E and A2 ran on the glossary as it was before the 6 December additions, so they compare directly with A (library `4d5ab7b01f17`). Reports: E `2026-12-06-23-32-42`, A2 `2026-12-06-23-59-06`.

| Language | A answered | A2 answered | E answered | E: answers trimmed | E: rejected by claim check | E: sentences removed | Judge could not run |
|---|---|---|---|---|---|---|---|
| en | 9 | 7 | 8 | 3 | 2 | 20 | 0 |
| ha | 10 | 9 | 5 | 2 | 4 | 13 | 0 |
| yo | 3 | 2 | 1 | 0 | 2 | 4 | 0 |
| ig | 3 | 1 | 1 | 1 | 3 | 7 | 0 |
| total | 25 | 19 | 15 | 6 | 11 | 44 | 0 |

Pass (status as expected and a gold passage cited), of 20: en 12 / 12 / 15, ha 12 / 16 / 14, yo 9 / 9 / 10, ig 11 / 10 / 10 (A / A2 / E).

**Noise.** A and A2 are the same configuration: they differ by up to 2 answered in a language (Igbo 3 vs 1), by 6 in total (25 vs 19), and by up to 4 in passes (Hausa 12 vs 16).

**Did the judge run?** Yes: it could not run 0 times (B's N-ATLaS judge failed to give readable verdicts 10 times). The only step that could not run in E was one English relevance check (N-ATLaS connection failed, then the fallback timed out), which showed passages for FAQ-009 in English.

**The cases that motivated it.**
- **s.58, "Voter's Card or local electoral officials":** stopped. In the live check all three sentences were marked unsupported; in run E the English answer to FAQ-007 lost all three sentences and was rejected, and so was the Hausa one.
- **s.13, "proof of residency":** stopped in the live check, and the supported opening sentence ("you can transfer your registration") was kept, which N-ATLaS's check did not do. In the full run, FAQ-019 never reached the check in English or Hausa (the model declined first), so it was not exercised there.
- **FAQ-009 (disability support):** both supported sentences (accompanied into the polling unit; Braille, large print and so on) were kept in the live check. In the full run: English was not tested (the relevance check failed, passages shown); Hausa answered; Yoruba declined before the check; Igbo answered but one sentence was removed that appears to restate s.54(2) (Braille, large print, electronic devices, sign language), so that looks like a wrong removal. It needs a native speaker.

**English removals** (20 sentences in 5 answers) mostly read as correct: invented opening hours ("open at 8:00 am and close at 8:30 am"), "you can see how others have voted", "No, you cannot vote if you are outside your state", the s.58 sentences. Not all have been checked against their passages.

**Verdict: E does not pass.** It stops the s.58 and s.13 sentences and keeps the FAQ-009 sentences in the live check. It fails the third condition: Hausa answered 5 of 20 against 10 (A) and 9 (A2), outside the noise between those two runs, and total answered is 15 against 25 and 19, below both. English (8), Yoruba (1) and Igbo (1) are inside the noise. Whether the Hausa removals were right is not known; they need a Hausa reviewer. One real defect seen: a supported Igbo sentence removed.

**Default stays A** (claim check off, translate off). Not tried: running the claim check for English only, where Gemma's removals look right and answered stayed inside the noise (8 vs 9 and 7), and leaving it off for Hausa, Yoruba and Igbo until a native speaker has reviewed what it removes.

## 7. English-only claim check (run E-en), 7 December 2026

Benedict's test: Gemma judges the claims for English answers only (`CLAIM_CHECK=en`, `CLAIM_JUDGE=fallback`, translate mode off), on the 20 English starter questions, compared with config A on the same 20. To be adopted only if English answered stays at 7 or more and the s.58 and s.13 sentences are still stopped. Same library and glossary as the earlier runs. Reports: E-en `2026-12-07-00-17-40`, A-en `2026-12-07-00-21-29`.

| | A (same 20 English questions) | E-en |
|---|---|---|
| Answered | 8 | 6 |
| Pass (expected status, gold passage cited) | 11 | 13 |
| Answers trimmed / rejected by the check | 0 / 0 | 3 / 1 |
| Sentences removed | 0 | 14 |
| Judge could not run | 0 | 0 |

For reference, English answered in the other runs on the full set: A 9, A2 7, E 8.

- **s.58:** stopped. The FAQ-007 answer lost all three sentences ("Voter's Card or local electoral officials" and the two around it) and was rejected. Live regression: 4 of 4 pass.
- **s.13:** stopped. The FAQ-019 answer lost the sentence with "provide proof of residency". That sentence also held the 90-day deadline, which was removed with it; the kept answer is a short "Yes, you can transfer" statement.
- **FAQ-009:** answered, nothing removed.
- **Other removals** (14 sentences in 8 answers) mostly read as unsupported: opening hours "8:00 am and close at 8:30 am", "keep all electronic devices like phones outside the cubicle", "you can see how others have voted", "No, you cannot vote if you are outside your state". Not all have been checked against their passages.

**Result: not adopted.** English answered is 6, below the threshold of 7, so the default stays A. The check does what it is for on English (s.58 and s.13 stopped, removals mostly sound), at a cost of about two English answers in twenty, which is also about the size of the run-to-run noise (English answered 7 to 9 in the three runs of config A or its repeat). The option stays built and off.
