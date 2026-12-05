# OpenCivic evaluation report

- Date: 2026-12-05T03:28:00.064Z
- Model mode: auto (providers: fallback)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 85% (17/20) | 2 | 90% (18/20) | 89% (16/18) | 2 | 1 | 2 | 0 | 0 | 13 | 0 | 0 | 87% (13/15) | 73% (11/15) |
| faq (ha) | 20 | 85% (17/20) | 2 | 90% (18/20) | 89% (16/18) | 2 | 3 | 2 | 0 | 0 | 11 | 0 | 0 | 85% (11/13) | 77% (10/13) |
| faq (ig) | 20 | 85% (17/20) | 3 | 85% (17/20) | 83% (15/18) | 2 | 4 | 0 | 0 | 0 | 11 | 0 | 0 | 79% (11/14) | 71% (10/14) |
| faq (yo) | 20 | 80% (16/20) | 1 | 95% (19/20) | 94% (17/18) | 2 | 4 | 1 | 2 | 0 | 10 | 0 | 0 | 82% (9/11) | 73% (8/11) |
| out_of_scope | 3 | 67% (2/3) | 0 | 100% (3/3) | 100% (3/3) | 0 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | n/a | n/a |

## Failures (14)

- [FAQ-001, en] "How do I check if I am registered to vote?" -> not_confirmed (model_declined); cited: none
- [FAQ-001, ha] "Ta ya zan duba ko na yi rajistar zaɓe?" -> not_confirmed (model_declined); cited: none
- [FAQ-001, yo] "Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 12; electoral-act-2026:Section 9
- [FAQ-001, ig] "Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?" -> answered; cited: inec-regulations-guidelines-2026:Page 10
- [FAQ-003, ig] "Kedu ka m ga-esi nweta Kaadị Ndembanye Aha Ndị na-atụ Vootu (PVC) m?" -> retrieval_only; cited: inec-election-calendar:Election Day Directives & Polling Information; inec-regulations-guidelines-2026:Page 38; electoral-act-2026:Section 47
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
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (8)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-001, ig]** Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ị ga-eji Bimodal Voter Accreditation System (BVAS) ma ọ bụ ụzọ ọzọ e dekwara ya n'ụkpụrụ BVAS amata ma ị bụ onye ahụ e dere aha ya na Register of Voters [1]. Nke ahụ ga-eme ka a mara ma aha gị bụ nke dị na Register of Voters [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: no
- **[FAQ-002, en]** What documents do I need to register?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): To register, you must appear in person at the registration venue [1]. You must bring a Nigerian birth certificate, a Nigerian passport, or a National Identification Number (NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-002, ha]** Wadanne takardu nake buƙata don yin rajista?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Dole ne mai neman yin rajista ya zo da ɗaya daga cikin waɗannan takardu: shaidar haihuwa ta Najeriya (Nigerian birth certificate), fasfo na Najeriya (Nigerian passport), ko lambar shaida ta kasa (National Identification Number - NIN) [1]. Dole ne mai neman rajista ya bayyana da kansa a wurin yin rajista [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-002, ig]** Kedu akwụkwọ ndị m chọrọ iji debanye aha?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Onye ọ bụla chọrọ idegbanye aha ga-abịa n'ebe a na-edebe aha n'onwe ya [1]. Ị ga-efelee akwụkwọ ọ bụla n'ime ndị a: Nigerian birth certificate, Nigerian passport, ma ọ bụ National Identification Number (NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-004, en]** What if my PVC is lost or damaged?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): If your card is lost, destroyed, defaced, or damaged, you must apply in person to the electoral officer or an authorized officer at least 90 days before polling day [1]. You must state the circumstances of the loss, destruction, defacement, or damage [1]. Once the officer is satisfied with your explanation, they will issue you a replacement card marked with the word "REPLACEMENT" [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-004, ha]** Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Idan katin zaɓenka ya ɓace, ya lalace, ko ya tsage, dole ne ka nemi canji kusa da kwanan ranar zaɓe ba tare da ya rage kwanaki 90 ba [1]. Dole ne ka je ka nemi wannan canjin da kanka wurin jami'in zaɓe ko wani jami'i da aka ba shi ikon yin hakan [1]. Dole ne ka bayyana yadda katin ya ɓace ko ya lalace [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-004, yo]** Ki ni mo gbodọ̀ ṣe ti PVC mi ba sọnu tabi baje?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ti kárdì ìbò rẹ bá sọnu, baje, tàbí tí ó kọlu, o gbọ́dọ̀ lọ fún ẹni tí ó jẹ́ òṣìṣẹ́ ìbò ní kọ́kọ́ ọjọ́ ìbì kọ́kọ́ ní kíkéré ọjọ́ 90 kí ọjọ́ ìbì tó dé [1]. O gbọ́dọ̀ lọ fúnra rẹ láti sọ ohun tó ṣẹlẹ̀ fún òṣìṣẹ́ ìbò [1]. O le tún tẹ̀ ẹ́ jáde látìlẹ̀ (downloadable copy) [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-004, ig]** Gịnị ka m ga-eme ma ọ bụrụ na PVC m efuo ma ọ bụ mebie?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ọ bụrụ na PVC gị efuo ma ọ bụ mebie, ị ga-agba ọsọ gị n'onwe gị gaa n'ebe onye ọrụ ntụzianya ntị ntị (electoral officer) nọ, nke na-eme nke ahụ ọkachasị ụbọchị 90 tupu ụbọchị ntị ntị [1]. Ikwu maka ihe mere PVC ahụ ji efuo ma ọ bụ mebie bụ ihe dị mkpa [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
