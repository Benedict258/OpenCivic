# OpenCivic evaluation report

- Date: 2026-12-11T16:25:03.058Z
- Model mode: auto; claim check off; translate mode off; claim judge natlas (providers: none: retrieval-only)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 100% (20/20) | 0 | 100% (20/20) | 100% (14/14) | 6 | 1 | 0 | 0 | 0 | 13 | 0 | 0 | 100% (13/13) | 92% (12/13) |
| faq (ha) | 20 | 100% (20/20) | 0 | 100% (20/20) | 100% (14/14) | 6 | 1 | 0 | 0 | 0 | 13 | 0 | 0 | 100% (13/13) | 92% (12/13) |
| faq (ig) | 20 | 100% (20/20) | 0 | 100% (20/20) | 100% (14/14) | 6 | 1 | 0 | 0 | 0 | 13 | 0 | 0 | 100% (13/13) | 100% (13/13) |
| faq (yo) | 20 | 95% (19/20) | 0 | 100% (20/20) | 100% (14/14) | 6 | 2 | 0 | 0 | 0 | 12 | 0 | 0 | 100% (12/12) | 100% (12/12) |
| out_of_scope | 3 | 67% (2/3) | 0 | 100% (3/3) | 100% (3/3) | 0 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | n/a | n/a |

## Checks after grounding (FAQ cases)

| Language | Answered | Answers with sentences removed (claim check) | Rejected by claim check (nothing supported left) | Claim check unavailable (passages only) | Translated | Translation not used |
|---|---|---|---|---|---|---|
| en | 0 | 0 | 0 | 0 | 0 | 0 |
| ha | 0 | 0 | 0 | 0 | 0 | 0 |
| yo | 0 | 0 | 0 | 0 | 0 | 0 |
| ig | 0 | 0 | 0 | 0 | 0 | 0 |

## Steps that could not run, and why (all cases)

| Step | Language | Count | Causes |
|---|---|---|---|

## Failures (2)

- [FAQ-010, yo] "Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?" -> not_confirmed (no_passage); cited: none
- [out_of_scope, en] "What is the exchange rate of the naira today?" -> retrieval_only; cited: electoral-act-2026:First Schedule, paragraph 37

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.
