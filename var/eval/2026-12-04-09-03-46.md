# OpenCivic evaluation report

- Date: 2026-12-04T09:03:46.640Z
- Model mode: auto (providers: none: retrieval-only)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

| Group | Cases | Pass | Answered | Retrieval only | Not confirmed | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 90% (18/20) | 0 | 19 | 1 | 0 | 89% (17/19) | 63% (12/19) |
| faq (ha) | 20 | 80% (16/20) | 0 | 17 | 3 | 0 | 76% (13/17) | 71% (12/17) |
| faq (ig) | 20 | 85% (17/20) | 0 | 16 | 4 | 0 | 81% (13/16) | 75% (12/16) |
| faq (yo) | 20 | 75% (15/20) | 0 | 16 | 4 | 0 | 75% (12/16) | 69% (11/16) |
| out_of_scope | 3 | 67% (2/3) | 0 | 1 | 2 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | 0 | 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | 0 | 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | 0 | 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | 0 | 0 | 4 | n/a | n/a |

## Failures (15)

- [FAQ-001, ha] "Ta ya zan duba ko na yi rajistar zaɓe?" -> retrieval_only; cited: electoral-act-2026:Section 12; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 47
- [FAQ-001, yo] "Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?" -> retrieval_only; cited: electoral-act-2026:Section 12; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 47
- [FAQ-001, ig] "Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?" -> retrieval_only; cited: electoral-act-2026:Section 12; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 47
- [FAQ-003, ha] "Ta ya zan karɓi Katina Zaɓe ta Dindindin (PVC)?" -> retrieval_only; cited: inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 47; inec-regulations-guidelines-2026:Page 38
- [FAQ-003, yo] "Bawo ni ṣe le gba Káàdì Ìdibò Varagba (PVC) tèmí?" -> retrieval_only; cited: inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 47; inec-regulations-guidelines-2026:Page 38
- [FAQ-003, ig] "Kedu ka m ga-esi nweta Kaadị Ndembanye Aha Ndị na-atụ Vootu (PVC) m?" -> retrieval_only; cited: inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 47; inec-regulations-guidelines-2026:Page 38
- [FAQ-007, en] "How do I find my polling unit?" -> retrieval_only; cited: electoral-act-2026:Section 58; electoral-act-2026:Section 58; inec-regulations-guidelines-2026:Page 23
- [FAQ-007, ha] "Ta ya zan gano wajen da zan yi zaɓe (polling unit)?" -> retrieval_only; cited: electoral-act-2026:Section 126; electoral-act-2026:Section 51; inec-regulations-guidelines-2026:Page 10
- [FAQ-007, yo] "Bawo ni ṣe le mọ ibùdó ìdibò tèmí?" -> retrieval_only; cited: electoral-act-2026:Section 126; electoral-act-2026:Section 51; inec-regulations-guidelines-2026:Page 10
- [FAQ-008, ha] "Zan iya ɗaukar hoto katin zaɓena?" -> retrieval_only; cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 52; electoral-act-2026:Section 53
- [FAQ-008, yo] "Ṣé mo le ya àworan pálí ìdibò mi?" -> retrieval_only; cited: electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 53
- [FAQ-008, ig] "M nwere ike ịse foto pepa vootu m?" -> retrieval_only; cited: electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 53
- [FAQ-010, yo] "Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?" -> not_confirmed (no_passage); cited: none
- [FAQ-020, en] "Can I vote if I am outside my state?" -> retrieval_only; cited: electoral-act-2026:Section 44; inec-regulations-guidelines-2026:Page 8; electoral-act-2026:Section 89
- [out_of_scope, en] "What is the exchange rate of the naira today?" -> retrieval_only; cited: electoral-act-2026:First Schedule, paragraph 37

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.