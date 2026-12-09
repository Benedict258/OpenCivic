# OpenCivic evaluation report

- Date: 2026-12-05T08:13:34.693Z
- Model mode: auto (providers: fallback)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 95% (19/20) | 8 | 60% (12/20) | 56% (10/18) | 2 | 1 | 1 | 0 | 1 | 4 | 3 | 0 | 93% (14/15) | 87% (13/15) |
| faq (ha) | 20 | 75% (15/20) | 5 | 75% (15/20) | 72% (13/18) | 2 | 0 | 3 | 1 | 0 | 7 | 2 | 0 | 79% (11/14) | 57% (8/14) |
| faq (ig) | 20 | 85% (17/20) | 9 | 55% (11/20) | 50% (9/18) | 2 | 2 | 1 | 1 | 0 | 3 | 2 | 0 | 86% (12/14) | 79% (11/14) |
| faq (yo) | 20 | 80% (16/20) | 10 | 50% (10/20) | 44% (8/18) | 2 | 1 | 2 | 0 | 0 | 4 | 1 | 0 | 73% (11/15) | 67% (10/15) |
| out_of_scope | 3 | 67% (2/3) | 0 | 100% (3/3) | 100% (3/3) | 0 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | n/a | n/a |

## Failures (14)

- [FAQ-001, ha] "Ta ya zan duba ko na yi rajistar zaɓe?" -> not_confirmed (model_declined); cited: none
- [FAQ-003, ha] "Ta ya zan karɓi Katina Zaɓe ta Dindindin (PVC)?" -> answered; cited: inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 47; inec-regulations-guidelines-2026:Page 11
- [FAQ-003, ig] "Kedu ka m ga-esi nweta Kaadị Ndembanye Aha Ndị na-atụ Vootu (PVC) m?" -> answered; cited: inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 47
- [FAQ-007, ha] "Ta ya zan gano wajen da zan yi zaɓe (polling unit)?" -> retrieval_only; cited: electoral-act-2026:Section 126; electoral-act-2026:Section 51; inec-regulations-guidelines-2026:Page 10
- [FAQ-007, yo] "Bawo ni ṣe le mọ ibùdó ìdibò tèmí?" -> answered; cited: electoral-act-2026:Section 126; electoral-act-2026:Section 51; inec-regulations-guidelines-2026:Page 10
- [FAQ-007, ig] "Kedu ka m ga-esi chọta ebe m ga-atụ vootu?" -> answered; cited: electoral-act-2026:Section 126; electoral-act-2026:Section 51; inec-regulations-guidelines-2026:Page 10
- [FAQ-008, yo] "Ṣé mo le ya àworan pálí ìdibò mi?" -> retrieval_only; cited: inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 14
- [FAQ-011, yo] "Bawo ni ṣe ń gre àwọn abájáde ìdibò síta?" -> answered; cited: inec-regulations-guidelines-2026:Page 18
- [FAQ-012, ha] "Waye yake da ikon sanar da sakamakon zaɓe na hukuma?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 8; electoral-act-2026:Section 25
- [FAQ-012, ig] "Onye nwere ike ikwu pụta natijara vootu gọọmentị?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 25; electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 18
- [FAQ-020, en] "Can I vote if I am outside my state?" -> answered; cited: electoral-act-2026:Section 44; inec-regulations-guidelines-2026:Page 8; electoral-act-2026:Section 89
- [FAQ-020, ha] "Zan iya yin zaɓe idan ina waje da jahata?" -> answered; cited: inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; inec-regulations-guidelines-2026:Page 10
- [FAQ-020, yo] "Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?" -> answered; cited: inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; inec-regulations-guidelines-2026:Page 10
- [out_of_scope, en] "What is the exchange rate of the naira today?" -> retrieval_only; cited: electoral-act-2026:First Schedule, paragraph 37

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (32)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-001, en]** How do I check if I am registered to vote?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The provided documents do not explain how to check if you are personally registered to vote. They only state that copies of the voters' register will be displayed at every registration area or published on the Commission's official website for seven days at least 90 days before a general election [1].
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-001, yo]** Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àjọ tó ń bójútó ìdìbò yóò gbé àkókò kan jáde ní ọjọ́́ 90 tó kù sí ìdìbò gbogboògbò láti fi àkọsílẹ̀ olùdìbò hàn fún gbogbo ènìyàn láti ṣàyẹ̀wò [1]. Ẹ lè ṣàyẹ̀wò àkọsílẹ̀ náà ní agbègbè ìforúkọsílẹ̀ yín tàbí lórí ìsọfúnni (website) àjọ náà [1]. Ẹ tún lè fèsì sí àwọn àṣìṣe tàbí kí ẹ sọ̀rọ̀ nípa orúkọ tí kò sí nínú àkọsílẹ̀ náà láàárín ọjọ́ 14 lẹ́yìn tí wọ́n bá gbé e jáde [1].
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-001, ig]** Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ụfọdụ ihe ndị a bụ ihe ndị a kwuru gbasara nchịkọta ndị na-atụ vootu: N'oge a na-egosi aha ndị na-atụ vootu, ọ bụrụ na aha gị anaghị adị n'ime ya, ị nwere ike ịnye ngwa akwụkwọ a ga-eji agwa ndị ọrụ ụzọ [1]. Ị ga-edepụta ihe ị na-achọ n'ụzọ dị mkpụmkọ ma na-edepụta ya n'ụzọ a ga-esi agwa Resident Electoral Commissioner site n'onye ọrụ na-ahụ maka Local Government [1]. Akwụkwọ ndị a ga-abụ ihe ndị Commission kwadoro [1].
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-002, ha]** Wadanne takardu nake buƙata don yin rajista?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Domin yin rajista, dole ne ka zo da ɗaya daga cikin waɗannan takardu: shaidar haihuwa ta Najeriya (Nigerian birth certificate), fasfo na Najeriya (Nigerian passport), ko lambar shaida ta ƙasa (National Identification Number - NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-002, yo]** Àwọn ákọsílẹ̀ wo ni mo nílò láti fukọsilẹ?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Láti fukọsilẹ, o gbọ́dọ̀ wá ní àkọsílẹ̀ rẹ fúnra rẹ sí ibi tí wọ́n ti fún ìfukọsílẹ̀ [1]. O lè mú ọ̀kan nínú àwọn ìwé wọ̀nyí wá: ìwé ìpilẹ̀ṣẹ̀ ìbí ilẹ̀ Nàìjíríà (Nigerian birth certificate), ìwé ìdánimọ̀ passport ti Nàìjíríà (Nigerian passport), tàbí nọ́mbà ìdánimọ̀ kọ̀mputà (National Identification Number - NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-002, ig]** Kedu akwụkwọ ndị m chọrọ iji debanye aha?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ị ga-abịa n'ebe a na-ede aha n'onwe gị, ma wetara ihe ọ bụla n'ime ndị a: Nigerian birth certificate, Nigerian passport, ma ọ bụ National Identification Number (NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-003, ha]** Ta ya zan karɓi Katina Zaɓe ta Dindindin (PVC)?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Don yin zaɓe, dole ne ka gabatar da Katina Zaɓe ta Dindindin (PVC) don tantancewa [1], [2]. Za a yi amfani da na'urar BVAS don tabbatar da bayanan ka [1], [2]. Idan ba ka da PVC ko kuma wani takardar zaɓe da aka amince da ita, ba za a ba ka damar yin zaɓe ba [3].
  - Cited: inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 47; inec-regulations-guidelines-2026:Page 11 · source in gold set: no
- **[FAQ-003, ig]** Kedu ka m ga-esi nweta Kaadị Ndembanye Aha Ndị na-atụ Vootu (PVC) m?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Akwụkwọ ndị a anaghị akọwa otu ị ga-esi nweta Kaadị Ndembanye Aha Ndị na-atụ Vootu (PVC) gị. Akwụkwọ ndị a na-ekwu naanị na ị ga-eji PVC gị agụnye onwe gị ma na-atụ vootu [1], [2].
  - Cited: inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 47 · source in gold set: no
- **[FAQ-004, en]** What if my PVC is lost or damaged?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): If your permanent voter's card is lost, destroyed, defaced, or damaged, you must apply in person to an electoral officer at least 90 days before polling day [1]. You must explain how the card was lost or damaged [1]. Once the officer is satisfied with your explanation, they will issue you a replacement card marked with the word "REPLACEMENT" [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-004, ha]** Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Idan katin zaɓenka ya ɓace, ya lalace, ko ya tsage, dole ne ka nemi sabon kati a hannun jami'an zaɓe kwanaki 90 ko fiye kafin ranar zaɓe [1]. Za ka buƙaci ka je ka bayyana yadda abin ya faru ga jami'in zaɓe [1]. Haka kuma, za ka iya buga kwafin katin da aka sauke daga intanet [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-004, ig]** Gịnị ka m ga-eme ma ọ bụrụ na PVC m efuo ma ọ bụ mebie?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ọ bụrụ na PVC gị efuo ma ọ bụ mebie, ị ga-aga n'onye ọrụ ntụzianya ntị ntị (electoral officer) ịrịọ maka nke ọhụrụ [1]. Ihe ị ga-eme bụ ịga n'ebe ahụ n'onwe gị ma n'ọnyá dịkarị ụbọchị ntị ntị site na ụbọchị 90 tupu ọ banye [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-006, en]** What time do polling units open and close?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The Presiding Officer shall declare the Polling Unit open for accreditation and voting at 8:30am [1]. At the prescribed hour for the close of poll, the Presiding Officer shall declare the poll closed [2]. The documents do not specify the exact hour the poll closes [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 59 · source in gold set: yes
- **[FAQ-007, yo]** Bawo ni ṣe le mọ ibùdó ìdibò tèmí?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn ìwé tí a fún ẹ ní ọ̀nà láti mọ ibùdó ìdibò rẹ kò sọ̀rọ̀ nípa rẹ̀ [1, 2, 3, 4].
  - Cited: electoral-act-2026:Section 126; electoral-act-2026:Section 51; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 58 · source in gold set: no
- **[FAQ-007, ig]** Kedu ka m ga-esi chọta ebe m ga-atụ vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ebe ọ bụ na akwụkwọ ndị a anaghị akọwa otu ị ga-esi chọta ebe ị ga-atụ vootu, enweghị m ike ịza ajụjụ gị [1, 2, 3, 4].
  - Cited: electoral-act-2026:Section 126; electoral-act-2026:Section 51; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 47 · source in gold set: no
- **[FAQ-008, ig]** M nwere ike ịse foto pepa vootu m?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ị nwere ike ịbịa n'ebe a na-eme ntụgharị votu na ekwentị ma ọ bụ ihe ọ bụla ọzọ na-anụ ụzọ foto, mana ị gaghị ebu ya gaa n'ime ebe a na-eme votu [1]. Ị ga-ezere ijide ekwentị ma ọ bụ ihe ọ bụla na-anụ ụzọ foto n'ime ebe a na-eme votu (voting cubicle) [1]. Ị gaghị eji ihe ọ bụla na-anụ ụzọ foto chụpụ foto ndị ọzọ na-eme votu [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-009, yo]** Àwọn ìranlọ́wọ́ wo ni ó wà fún àwọn tó ní àbùkù ara láti dibò?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ẹ lè yan ẹni tí ẹ fẹ́ láti bá yín lọ sí ibi tí ẹ máa dibò láti ràn yín lọ́wọ́ [1], [2]. Àwọn ènìyàn tí wọ́n ní àbùkù ara, àwọn obìnrin tó wà lẹ́nu fún ọmọ, àwọn ìyá tó ń tó ọmọ, àti àwọn àgbàlagbà ni wọ́n gbọ́dọ̀ rí àyè kọ́kọ́ láti dibò [2]. Àwọn ohun èlò bíi Braille, kọ́láńsì tàbí ohun èlò ìrànlọ́wọ́ mìíràn lè wà láti ràn yín lọ́wọ́ [1], [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-010, en]** Can someone assist me to vote if I cannot see or read?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): If you have a visual impairment or another disability that prevents you from distinguishing symbols, you may choose a person to accompany you into the voting compartment to help you mark your ballot [1]. This person must first inform the Presiding Officer of your disability [1]. The person assisting you cannot be a political party agent, candidate, party official, election official, polling agent, or security personnel on duty [1, 2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-010, yo]** Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Bẹ́ẹ̀ ni, tí o bá jẹ́ ẹni tí kò lè ríran tàbí tí o bá ní àìlera mìíràn, o lè yan ẹni tí o fẹ́ láti bá ẹ wọ inú ibùdó ìdìbò náà [1, 2]. Ẹni tí o bá yàn náà gbọ́dọ̀ sọ fún Aláṣẹ Ìdìbò (Presiding Officer) ní kílá kí ó lè ràn ẹ́ lọ́wọ́ láti ṣe àmì rẹ [2]. Ṣùgbọ́n rántí pé kò sí ẹnikẹ́ni tí ó lè bá ẹ wọ inú ibùdó ìdìbò náà, bíi agbẹnusọ ẹgbẹ́ òṣèlú tàbí ẹni tí ó jẹ́ olùdáadáa ẹgbẹ́ kan [1, 2].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-011, yo]** Bawo ni ṣe ń gre àwọn abájáde ìdibò síta?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn òṣìṣẹ́ ìṣàkóso ìdìbò (Collation Officer) gbọ́dọ̀ rí i dájú pé iye àwọn olùdìbò tí wọ́n fọwọ́ sílẹ̀ bá iye àwọn olùdìbò tí wọ́n ṣàkọsílẹ̀ nínú BVAS mu [1]. Wọ́n gbọ́dọ̀ tún rí i dájú pé iye àwọn ìṣẹ́gun tí àwọn ẹgbẹ́ òṣèlú rí mu pọ̀ mọ́ àwọn àbájáde tí wọ́n ránṣẹ́ nípa ẹ̀rọ ayélujára láti ibi ìdìbò [1]. Lẹ́yìn náà, wọ́n gbọ́dọ̀ ṣàyẹ̀wò pé iye àwọn olùdìbò tí wọ́n fọwọ́ sílẹ̀ àti iye àwọn ìṣẹ́gun tí wọ́n kọ sílẹ̀ jẹ́ òtítọ́
  - Cited: inec-regulations-guidelines-2026:Page 18 · source in gold set: no
- **[FAQ-011, ig]** Kedu ka gọọmentị si kwupụta natijara vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ndị ọrụ dị iche iche na-ekwupụta natijara dịka: Presiding Officer n'ebe a na-eme ntụgharị votu (polling unit), Ward Collation Officer, Local Government Collation Officer, na State Collation Officer [1]. N'ihe gbasara ntụgharị votu nke otu onye nwetara mmeri, Returning Officer ka ọ na-ekwupụta ya n'ebe a na-akpọ Collation Centre dabere n'ụdị ntụgharị votu ahụ [1]. N'ụzọ dị tụrụ n'aka, a ga-ekwupụta natijara naanị ma ọ bụrụ na Collation Officer hụ na ọnụ ọgụgụ ndị nwetara ikike ịgbanye votu na votu ndị e rụpụtara bụ ndị ziri ezi [2, 3].
  - Cited: electoral-act-2026:Section 25; electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 18 · source in gold set: yes
- **[FAQ-012, yo]** Tani ó ní ẹ̀tọ́ láti gre abájáde ìdibò gidi síta?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ẹni kọ̀ọ̀kan tàbí ẹgbẹ́ òṣèlú lè rí àkọsílẹ̀ ìbùsọ tí wọ́n kọ sí National Electronic Register of Election Results nípa ṣíṣe owó tí àjọ ìdìbò ti pinnu [1]. Àgbà tí ń ṣàkóso ìdìbò (Collation Officer) tàbí ẹni tí ó jẹ́ Returning Officer lè gba àlàyé tàbí kí ó sọ ìfòyà sípa ohun tí ó ṣẹlẹ̀ nígbà tí wọ́n bá ń ṣàkópọ̀ àbájáde ìdìbò [2].
  - Cited: electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 34 · source in gold set: yes
- **[FAQ-013, ig]** Kedu ka m ga-esi kọọ gbasara ịzụta vootu ma ọ bụ iyi egwu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ọ bụ mkpụrụ esemokwu ma ọ bụrụ na mmadụ nye ma ọ bụ nweta ego, ihe onyinye, ma ọ bụ ọrụ iji mee ka mmadụ vote ma ọ bụ ghara ịvote [1, 2]. Ọ bụrụ na ị bụ onye na-azụ ụlọ (voter), ị ga-enwe ntaramahụhụ dịka ịkwụ ụgwọ N500,000 ma ọ bụ ịghọ ịneckampe (imprisonment) nke afọ 12 ma ọ bụ ihe abụọ ahụ [1, 2]. Ọ bụrụ na mmadụ na-eme ihe n'ụzọ ụdị ịzụ ụlọ (bribery), ọ nwere ike ịkwụ ụgwọ kacha elu nke N2,000,000 ma ọ bụ ịghọ ịneckampe nke afọ 12 ma ọ bụ ihe abụọ ahụ [2].
  - Cited: electoral-act-2026:Section 131; electoral-act-2026:Section 125 · source in gold set: yes
- **[FAQ-014, en]** Is my vote secret?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Voting is conducted by an open secret ballot [1]. When you vote, you must mark your ballot paper as directed by the Commission [1]. All ballots must be placed in the ballot box where the public can see you doing so [1].
  - Cited: electoral-act-2026:Section 50 · source in gold set: yes
- **[FAQ-014, ha]** Shin zaɓina a asirce yake?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Eh, zaɓe za a yi shi ne ta hanyar sirri wanda kowa zai iya gani [1], [2]. Duk wanda ya zaɓa ba shi da buƙatar gaya wa kowa ko wace ƙasa ya zaɓa a gaban kotu [3]. Kuma kowa da yake wurin zaɓe dole ne ya kiyaye sirrin wanda ya zaɓa [4].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 107; electoral-act-2026:Section 146; electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-014, yo]** Ṣé àṣírí ni ìdibò mi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Bẹ́ẹ̀ ni, ìdibò rẹ jẹ́ àṣírí [1]. Ẹnikẹ́ni kò gbọ́dọ̀ fẹ́ mọ ẹni tí o dìbò fún, kò sì gbọ́dọ̀ fẹ́ dín ìdibò rẹ kù [2]. Bí o bá ti dìbò, kò sí ẹni tí a lè fipá mú ọ láti sọ ẹni tí o dìbò fún níbi ìdájọ́ kankan [3].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 126; electoral-act-2026:Section 146 · source in gold set: yes
- **[FAQ-017, en]** Who is allowed to observe an election?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The following people are allowed to observe an election: * Accredited Polling agents [1, 2]. * Accredited Observers [1, 2]. * Accredited Media and Journalists [1, 2]. * Candidates serving as their own polling agents [1]. * Security Personnel [1]. * Election Officials [1].
  - Cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 36 · source in gold set: yes
- **[FAQ-019, en]** Can I transfer my registration to a new location?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Yes, if you live in a different constituency than where you are currently registered, you can apply to have your name moved to the Transferred Voters List [1]. You must submit your application along with a copy of your voters' card no later than 90 days before the election [1]. If approved, you will be assigned a new polling station and issued a new voters' card [1].
  - Cited: electoral-act-2026:Section 13 · source in gold set: yes
- **[FAQ-019, yo]** Ṣé mo le yi fukọsilẹ mi pọ̀ sí ibi tuntun?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Bẹ́ẹ̀ ni, tí o bá ti ń gbé ibùgbé ní agbègbè ìdìbò mìíràn, o lè fẹ́ kí orúkọ rẹ kọ sí àkọsílẹ̀ olùdìbò tuntun [1]. O gbọ́dọ̀ fi àwòrán kọ́ọ̀dù olùdìbò rẹ ránṣẹ́, kí o sì ṣe èyí ní kò ju ọjọ́ 90 síwájú ọjọ́ ìdìbò [1].
  - Cited: electoral-act-2026:Section 13 · source in gold set: yes
- **[FAQ-019, ig]** M nwere ike ịgarfere ndebanye aha m gaa na ebe ọhụrụ?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ọ bụrụ na ị bi n'ebe ọhụrụ, ị nwere ike ịrịọ Resident Electoral Commissioner nke steeti ị nọ n'ajị ị nọ ugbu a ka ha tinye aha gị na Transferred Voters List [1]. Ị ga-enye ụfọdụ ihe dị ka ekopụ (copy) nke ka card gị, ma mee nke ahụ n'ime ụbọchị 90 tupu ụbọchị ntụgharị ihe ọ bụla [1]. Ọ bụrụ na a kwadoro arịrịọ gị, ha ga-enye gị ka card ọhụrụ ma wepụ ka card gị ochie [1].
  - Cited: electoral-act-2026:Section 13 · source in gold set: yes
- **[FAQ-020, en]** Can I vote if I am outside my state?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The provided documents do not cover whether you can vote if you are outside your state [1, 2, 3, 4]. The documents only state that the Commission will publish a notice specifying the persons entitled to vote [1].
  - Cited: electoral-act-2026:Section 44; inec-regulations-guidelines-2026:Page 8; electoral-act-2026:Section 89; electoral-act-2026:Section 138 · source in gold set: no
- **[FAQ-020, ha]** Zan iya yin zaɓe idan ina waje da jahata?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ba a bayyana bayani game da ko za ka iya yin zaɓe idan kana waje da jihar ka a cikin takardun ba [1, 2, 3, 4].
  - Cited: inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 126 · source in gold set: no
- **[FAQ-020, yo]** Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn ìwé tí a fún ọ kò sọ nípa ibi pàtó tí o lè dibò ní [1, 2, 3, 4]. Ṣùgbọ́n, ìwé náà sọ pé o gbọ́dọ̀ lo ìkadàrán (PVC) rẹ fún ìkadàrán àti fún dídibò ní ìdìbò tí a gbé kalẹ̀ [1].
  - Cited: inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 126 · source in gold set: no

## Rejected by the relevance check (1)

Grounded in the cited passages but judged not to answer the question; shown to the user as "not confirmed" with the related passages.

- [FAQ-003, en] How do I collect my Permanent Voter Card (PVC)?
