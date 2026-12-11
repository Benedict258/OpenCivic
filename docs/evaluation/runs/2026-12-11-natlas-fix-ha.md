# OpenCivic evaluation report

- Date: 2026-12-11T17:49:45.300Z
- Model mode: openatlas; claim check off; translate mode off; claim judge natlas (providers: openatlas)
- Library version: 4d5ab7b01f17
- Cases: 20
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (ha) | 20 | 65% (13/20) | 1 | 95% (19/20) | 93% (13/14) | 6 | 0 | 9 | 2 | 1 | 1 | 0 | 0 | 100% (2/2) | 100% (2/2) |

## Checks after grounding (FAQ cases)

| Language | Answered | Answers with sentences removed (claim check) | Rejected by claim check (nothing supported left) | Claim check unavailable (passages only) | Translated | Translation not used |
|---|---|---|---|---|---|---|
| en | 0 | 0 | 0 | 0 | 0 | 0 |
| ha | 1 | 0 | 0 | 0 | 0 | 0 |
| yo | 0 | 0 | 0 | 0 | 0 | 0 |
| ig | 0 | 0 | 0 | 0 | 0 | 0 |

## Steps that could not run, and why (all cases)

| Step | Language | Count | Causes |
|---|---|---|---|
| Answer writing (no model) | ha | 1 | no model available (1) |

## Failures (7)

- [FAQ-001, ha] "Ta ya zan duba ko na yi rajistar zaɓe?" -> not_confirmed (model_declined); cited: none
- [FAQ-008, ha] "Zan iya ɗaukar hoto katin zaɓena?" -> not_confirmed (model_declined); cited: none
- [FAQ-009, ha] "Wanne tallafi ne akwai ga masu buƙata ta musamman (nakasassu)?" -> not_confirmed (model_declined); cited: none
- [FAQ-010, ha] "Wani zai iya taimaka mini nayi zaɓe idan ban gani ko ban iya karatu ba?" -> not_confirmed (model_declined); cited: none
- [FAQ-011, ha] "Ta ya ake sanar da sakamakon zaɓe?" -> not_confirmed (model_declined); cited: none
- [FAQ-012, ha] "Waye yake da ikon sanar da sakamakon zaɓe na hukuma?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 62; electoral-act-2026:Section 25; electoral-act-2026:Section 47
- [FAQ-017, ha] "Su wane ne aka yarje wa su sa ido a zaɓe?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 37; inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 12

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (1)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-014, ha]** Shin zaɓina a asirce yake?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Eh, ana gudanar da zabe ta hanyar sirri mai buɗewa kamar yadda doka ta tanada. Wannan yana nufin cewa za ku iya jefa kuri'a ba tare da wasu sun ga zaɓinku ba, amma har yanzu mutane na iya lura da yawan waɗanda suka kada kuri'a. [1] (Dokokin Zabe, 2026, Sashi na 50 (Gudanar da zaben sirrin budadden)) Kuma ka tuna, idan ka je rumfunan zabe, ya kamata ka sanya kuri'arka a fili don kowa ya gan shi, amma ba wani zai san wanda ka zaba ba. [2] (Dokokin Zabe, 2026, Sashi na 146 (Sirrin Kuri'a))
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 146 · source in gold set: yes

## Rejected by the relevance check (1)

Grounded in the cited passages but judged not to answer the question; shown to the user as "not confirmed" with the related passages.

- [FAQ-020, ha] Zan iya yin zaɓe idan ina waje da jahata?