# OpenCivic evaluation report

- Date: 2026-12-11T17:56:21.746Z
- Model mode: openatlas; claim check off; translate mode off; claim judge natlas (providers: openatlas)
- Library version: 4d5ab7b01f17
- Cases: 20
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (yo) | 20 | 60% (12/20) | 3 | 85% (17/20) | 79% (11/14) | 6 | 1 | 10 | 0 | 0 | 0 | 0 | 0 | 33% (1/3) | 33% (1/3) |

## Checks after grounding (FAQ cases)

| Language | Answered | Answers with sentences removed (claim check) | Rejected by claim check (nothing supported left) | Claim check unavailable (passages only) | Translated | Translation not used |
|---|---|---|---|---|---|---|
| en | 0 | 0 | 0 | 0 | 0 | 0 |
| ha | 0 | 0 | 0 | 0 | 0 | 0 |
| yo | 3 | 0 | 0 | 0 | 0 | 0 |
| ig | 0 | 0 | 0 | 0 | 0 | 0 |

## Steps that could not run, and why (all cases)

| Step | Language | Count | Causes |
|---|---|---|---|

## Failures (8)

- [FAQ-001, yo] "Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?" -> answered; cited: electoral-act-2026:Section 10
- [FAQ-008, yo] "Ṣé mo le ya àworan pálí ìdibò mi?" -> answered; cited: inec-regulations-guidelines-2026:Page 14
- [FAQ-009, yo] "Àwọn ìranlọ́wọ́ wo ni ó wà fún àwọn tó ní àbùkù ara láti dibò?" -> not_confirmed (model_declined); cited: none
- [FAQ-010, yo] "Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?" -> not_confirmed (model_declined); cited: none
- [FAQ-011, yo] "Bawo ni ṣe ń gre àwọn abájáde ìdibò síta?" -> not_confirmed (model_declined); cited: none
- [FAQ-012, yo] "Tani ó ní ẹ̀tọ́ láti gre abájáde ìdibò gidi síta?" -> not_confirmed (model_declined); cited: none
- [FAQ-014, yo] "Ṣé àṣírí ni ìdibò mi?" -> not_confirmed (model_declined); cited: none
- [FAQ-017, yo] "Àwọn wo ni wọ́n gba láyè láti ṣọ́ ìdibò?" -> not_confirmed (model_declined); cited: none

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (3)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-001, yo]** Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Lati pinnu boya o ti forukọsilẹ lati dibo, tẹle awọn igbesẹ wọnyi: Ni akọkọ, wa akojọ oludibo naa nipa lilo nọmba idanimọ orilẹ-ede rẹ (NIN). Ti o ba ni NIN, o le wo rẹ ninu atokọ naa. Ti o ko ba ri orukọ rẹ tabi ti o ba nilo lati fi ohun elo silẹ fun iforukọsilẹ, lọ si ibudo iforukọsilẹ ti o yẹ ki o pari fọọmu kan. O le gba fọọmu yii lati ile-iṣẹ idibo agbegbe rẹ. Pari fọọmu naa daradara ki o mu eyikeyi iwe aṣẹ ti o nilo, gẹgẹbi iwe irinna tabi ijẹrisi bi iwe-aṣẹ ibugbe. Da lori [1], o gbọdọ farahan ni eniyan ni ibi iforukọsilẹ. Lẹhin fifi
  - Cited: electoral-act-2026:Section 10 · source in gold set: no
- **[FAQ-008, yo]** Ṣé mo le ya àworan pálí ìdibò mi?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Bẹ́ẹ̀ ni, o lè ṣe bẹ́ẹ̀. Gẹgẹ bi [1], ti o ba jẹ alailagbara tabi ni iru awọn idiwọ miiran, o le mu olutọju kan wa pẹlu rẹ lati ran ọ lọwọ lati dibo. Oludamoran yoo gba ọ laaye lati lo ohun elo ibo wọn ki o si ṣe iranlọwọ fun ọ lati ṣe iṣowo ibo rẹ.
  - Cited: inec-regulations-guidelines-2026:Page 14 · source in gold set: no
- **[FAQ-020, yo]** Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Rara, o ko le dibo ti o ba wa ni ẹhin ipinle rẹ. Gẹgẹbi [1], oludibo gbọdọ farahan ni eniyan ni ibi idibo rẹ ki o ṣe ibo nipa lilo awọn ilana ti Igbimọ eleto sọ.
  - Cited: electoral-act-2026:Section 55 · source in gold set: yes