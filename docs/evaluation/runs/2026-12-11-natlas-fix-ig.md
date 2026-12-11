# OpenCivic evaluation report

- Date: 2026-12-11T18:02:35.676Z
- Model mode: openatlas; claim check off; translate mode off; claim judge natlas (providers: openatlas)
- Library version: 4d5ab7b01f17
- Cases: 20
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (ig) | 20 | 60% (12/20) | 3 | 85% (17/20) | 77% (10/13) | 7 | 0 | 10 | 0 | 0 | 0 | 0 | 0 | 67% (2/3) | 67% (2/3) |

## Checks after grounding (FAQ cases)

| Language | Answered | Answers with sentences removed (claim check) | Rejected by claim check (nothing supported left) | Claim check unavailable (passages only) | Translated | Translation not used |
|---|---|---|---|---|---|---|
| en | 0 | 0 | 0 | 0 | 0 | 0 |
| ha | 0 | 0 | 0 | 0 | 0 | 0 |
| yo | 0 | 0 | 0 | 0 | 0 | 0 |
| ig | 3 | 0 | 0 | 0 | 0 | 0 |

## Steps that could not run, and why (all cases)

| Step | Language | Count | Causes |
|---|---|---|---|

## Failures (8)

- [FAQ-001, ig] "Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?" -> not_confirmed (model_declined); cited: none
- [FAQ-008, ig] "M nwere ike ịse foto pepa vootu m?" -> not_confirmed (model_declined); cited: none
- [FAQ-009, ig] "Kedu enyemaka dị ma maka ndị nwere nkwarụ iji tụọ vootu?" -> not_confirmed (contested); cited: electoral-act-2026:Section 47; electoral-act-2026:Section 18; inec-regulations-guidelines-2026:Page 8
- [FAQ-010, ig] "Mmadụ nwere ike inyere m aka ịtụ vootu ma ọ bụrụ na m anaghị ahụ ụzọ ma ọ bụ gụọ akwụkwọ?" -> not_confirmed (model_declined); cited: none
- [FAQ-011, ig] "Kedu ka gọọmentị si kwupụta natijara vootu?" -> not_confirmed (model_declined); cited: none
- [FAQ-012, ig] "Onye nwere ike ikwu pụta natijara vootu gọọmentị?" -> not_confirmed (model_declined); cited: none
- [FAQ-014, ig] "Vootu m ọ bụ ihe nzuzo?" -> not_confirmed (model_declined); cited: none
- [FAQ-015, ig] "Kedu ka m ga-esi mara ma ozi vootu na-agagharị na ịntanetị ọ bụ nke ụgha?" -> answered; cited: electoral-act-2026:Section 126

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (3)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-013, ig]** Kedu ka m ga-esi kọọ gbasara ịzụta vootu ma ọ bụ iyi egwu?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Ịzụta vootu ma ọ bụ iyi egwu bụ ihe na-ezighị ezi n'usoro ntuli aka dịka Iwu Ụlọ Nzukọ Alaeze nke 2026 si kwuo. Dịka: [1] (Iwu Electoral, 2026, Ngalaba 131): Onye ọ bụla nke— * na-enyefe ego ozugbo ma ọ bụ na-adabereghị na onwe ya ma ọ bụ site n’aka onye ọzọ mgbe e kwuputara ụbọchị ntuli aka, kpamkpam ma ọ bụ na-apụtaghị ìhè, na-enye ma ọ bụ nye oge maka onye ọ bụla iji mee ka ha votu ma ọ bụ ghara ime ntuli aka na ntuli aka ahụ, ma ọ bụ n'ihi na onye ahụ ma ọ bụ onye ọzọ emeela ntuli aka ma ọ bụ ghara ime ntuli aka na ntuli aka ahụ—na-emebi ikpe. Na-agba akw
  - Cited: electoral-act-2026:Section 131 · source in gold set: yes
- **[FAQ-015, ig]** Kedu ka m ga-esi mara ma ozi vootu na-agagharị na ịntanetị ọ bụ nke ụgha?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Iji mara ma ozi vootu na-agagharị na ịntanetị bụ eziokwu ma ọ bụ ụgha, lelee akwụkwọ ndị dị mkpa. Dịka paspọtụ ntuli aka si kwuo, enweghị ihe ọ bụla gbasara ozi vootu na-agagharị na ịntanetị. N'ihi ya, [1]. Ka emechaa!
  - Cited: electoral-act-2026:Section 126 · source in gold set: no
- **[FAQ-017, ig]** Ndị wo ka a kweere ka ha lebara vootu anya?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): A na-enye ndị nwere ike ịtụ vootu ohere ịleba anya na usoro ntuli aka dịka ndị a: 1. Ndị na-ahụ maka nhoputa ndi ochichi (INEC) [1] 2. Ndị na-ekiri ntuli aka kwesịrị ekwesị [1] 3. Ndị na-ahụ maka ntuli aka [1] 4. Ndị uweojii [1] 5. Ndị na-ekiri ntuli aka [1] 6. Ndị mgbasa ozi [1] Nkwenye a gụnyere ikike ileba anya na usoro ntuli aka gụnyere nkesa akpaaka, ịtụ vootu, ịchịkọta rịzọlt, ịgụ na kpughee nsonaazụ.
  - Cited: inec-regulations-guidelines-2026:Page 37 · source in gold set: yes