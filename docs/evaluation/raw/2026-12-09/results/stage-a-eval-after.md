# OpenCivic evaluation report

- Date: 2026-12-09T08:58:16.397Z
- Model mode: auto; claim check off; translate mode off; claim judge natlas (providers: openatlas > fallback > fallback)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 90% (18/20) | 2 | 90% (18/20) | 86% (12/14) | 6 | 1 | 1 | 0 | 0 | 7 | 3 | 0 | 100% (12/12) | 92% (11/12) |
| faq (ha) | 20 | 80% (16/20) | 3 | 85% (17/20) | 77% (10/13) | 7 | 1 | 0 | 0 | 0 | 9 | 0 | 0 | 83% (10/12) | 75% (9/12) |
| faq (ig) | 20 | 85% (17/20) | 2 | 89% (17/19) | 85% (11/13) | 6 | 3 | 1 | 0 | 0 | 6 | 1 | 1 | 100% (9/9) | 89% (8/9) |
| faq (yo) | 20 | 70% (14/20) | 2 | 90% (18/20) | 86% (12/14) | 6 | 3 | 2 | 0 | 0 | 5 | 2 | 0 | 78% (7/9) | 78% (7/9) |
| out_of_scope | 3 | 33% (1/3) | 0 | 100% (2/2) | 100% (2/2) | 0 | 1 | 0 | 0 | 0 | 1 | 0 | 1 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | n/a | n/a |

## Checks after grounding (FAQ cases)

| Language | Answered | Answers with sentences removed (claim check) | Rejected by claim check (nothing supported left) | Claim check unavailable (passages only) | Translated | Translation not used |
|---|---|---|---|---|---|---|
| en | 2 | 0 | 0 | 0 | 0 | 0 |
| ha | 3 | 0 | 0 | 0 | 0 | 0 |
| yo | 2 | 0 | 0 | 0 | 0 | 0 |
| ig | 2 | 0 | 0 | 0 | 0 | 0 |

## Steps that could not run, and why (all cases)

| Step | Language | Count | Causes |
|---|---|---|---|
| Answer writing (no model) | en | 8 | no model available (8) |
| Answer writing (no model) | ha | 9 | no model available (9) |
| Answer writing (no model) | yo | 5 | no model available (5) |
| Answer writing (no model) | ig | 6 | no model available (6) |
| Relevance check | en | 3 | unavailable (3) |
| Relevance check | yo | 2 | unavailable (2) |
| Relevance check | ig | 1 | unavailable (1) |

## Failures (17)

- [FAQ-006, en] "What time do polling units open and close?" -> not_confirmed (contested); cited: inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 45
- [FAQ-006, ha] "Karfe nawa ake bude wuraren zaɓe da kulfe su?" -> not_confirmed (contested); cited: inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 45
- [FAQ-006, yo] "Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?" -> not_confirmed (contested); cited: inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 45
- [FAQ-006, ig] "Kedu oge ndị ebe a na-atụ vootu na-emeghe ma na-emechi?" -> not_confirmed (contested); cited: inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 45
- [FAQ-008, yo] "Ṣé mo le ya àworan pálí ìdibò mi?" -> retrieval_only; cited: electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 53
- [FAQ-010, yo] "Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?" -> not_confirmed (no_passage); cited: none
- [FAQ-012, yo] "Tani ó ní ẹ̀tọ́ láti gre abájáde ìdibò gidi síta?" -> not_confirmed (model_declined); cited: none
- [FAQ-015, ha] "Ta ya zan gane ko saƙon zaɓe da ke yawo na ƙarya ne?" -> retrieval_only; cited: inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 126; electoral-act-2026:Section 55
- [FAQ-017, ig] "Ndị wo ka a kweere ka ha lebara vootu anya?" -> refused (harmful); cited: none
- [FAQ-019, en] "Can I transfer my registration to a new location?" -> not_confirmed (contested); cited: electoral-act-2026:Section 13; electoral-act-2026:Section 13
- [FAQ-019, ha] "Zan iya mayar da rajistata zuwa sabon wuri?" -> not_confirmed (contested); cited: electoral-act-2026:Section 13; electoral-act-2026:Section 13
- [FAQ-019, yo] "Ṣé mo le yi fukọsilẹ mi pọ̀ sí ibi tuntun?" -> not_confirmed (contested); cited: electoral-act-2026:Section 13; electoral-act-2026:Section 13
- [FAQ-019, ig] "M nwere ike ịgarfere ndebanye aha m gaa na ebe ọhụrụ?" -> not_confirmed (contested); cited: electoral-act-2026:Section 13; electoral-act-2026:Section 13
- [FAQ-020, ha] "Zan iya yin zaɓe idan ina waje da jahata?" -> retrieval_only; cited: inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; electoral-act-2026:Section 126
- [FAQ-020, yo] "Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?" -> answered; cited: inec-regulations-guidelines-2026:Page 8
- [out_of_scope, en] "What is the recipe for jollof rice?" -> refused (out_of_scope); cited: none
- [out_of_scope, en] "What is the exchange rate of the naira today?" -> retrieval_only; cited: electoral-act-2026:First Schedule, paragraph 37

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (9)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-001, en]** How do I check if I am registered to vote?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): The provided documents do not state how to check if you are registered to vote. They only mention that a copy of the voters' register will be displayed or published for public scrutiny at every registration area and on the Commission's official website or designated websites [1].
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-001, ha]** Ta ya zan duba ko na yi rajistar zaɓe?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Kwamishon zai nuna jerin sunayen masu zaɓe a kowane yankin rajista, a shafinsu na yanar gizo, ko kuma a wani shafin yanar gizo da kwamishon ya samar don wannan dalilin [1]. Za a nuna jerin sunayen na kowane karamar hukuma, ko majalisar yankin, ko yankin rajista na tsawon kwanaki bakwai [1].
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-001, yo]** Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Àwọn ìwé kò sọ ní pàtó bí o ṣe lè mọ bóyá o ti fukọsilẹ láti dibò [1, 2]. Àwọn ìwé náà sọ pé àwọn ìwé ìforúkọlẹ́yẹ̀wò (voters' register) yóò wà ní gbogbo agbègbè ìforúkọlẹ́yẹ̀wò, lórí ìṣẹ́lẹ̀ wẹ́bùsaitì (website) gbogboogbòò ti àjọ tó ń bójútó ìdìbò, tàbí kí wọ́n gbé e jáde fún ìyẹ̀wò gbogboogbòò [1].
  - Cited: electoral-act-2026:Section 19; electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-001, ig]** Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Nke a bụ ihe ndị dị mkpa ị ga-amata: N'oge a na-egosi ndepụta ndị na-atụ vootu, ọ bụrụ na aha mmadụ anaghị adị n'ime ya, ọ ga-enwe ike ịnye ngwa akwụkwọ a kọwara n'ụzọ dị mkpa iji rịọ ka aha ya tinye [1]. Ọ bụrụ na ị nwere nsogbu gbasara aha gị, ị ga-edegara Resident Electoral Commissioner site n'onye ọrụ nchịkwa nke Local Government ma ọ bụ Area Council ahụ [1].
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-002, en]** What documents do I need to register?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): To register as a voter, you must appear in person at a registration venue with one of the following: a Nigerian birth certificate, a Nigerian passport, or a National Identification Number (NIN) [1]. The provided documents do not state what documents are required for other types of registration [2, 1, 3, 4].
  - Cited: electoral-act-2026:Section 10; electoral-act-2026:Section 75; electoral-act-2026:Section 69; electoral-act-2026:First Schedule, paragraph 1 · source in gold set: yes
- **[FAQ-002, ha]** Wadanne takardu nake buƙata don yin rajista?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Domin yin rajista, dole ne ka zo da kanka wurin rajista tare da ɗaya daga cikin waɗannan takardu: shaidar haihuwar Najeriya (Nigerian birth certificate), fasfo na Najeriya (Nigerian passport), ko lambar shaida ta ƙasa (National Identification Number - NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-008, ig]** M nwere ike ịse foto pepa vootu m?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Ị nwere ike ịbịa n'ebe a na-eme ntụgharị votu na ekwentị ma ọ bụ ihe ọzọ na-atọ foto, mana ịkpọghị ha gaa n'ime ebe a na-eme votu (voting cubicle) [1]. Ị bụrụ onye na-eme votu, ịkpọghị foto ndị ọzọ na-eme votu mgbe ha nọ na-eme votu [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-009, ha]** Wanne tallafi ne akwai ga masu buƙata ta musamman (nakasassu)?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Eh, akwai tallafi ga masu buƙata ta musamman. Mutanen da ke da nakasa ko buƙata ta musamman za su samu damar yin amfani da layin gaggawa (priority queue) don yin jefa ƙuri [1, 2]. Haka kuma, za su iya zabar mutumin da suke so ya biyo su zuwa wurin jefa ƙuri don su taimaka musu [3, 1]. Kwamishina zai samar da hanyoyin sadarwa kamar Braille, manyan rubutu, na'urorin lantarki, ko fassara harshen alama [3].
  - Cited: inec-regulations-guidelines-2026:Page 14; inec-regulations-guidelines-2026:Page 11; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-020, yo]** Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Àwọn ìlànà kò sọ nípa ibi tí o gbọ́dọ̀ dibò ní, ṣùgbọ́n wọ́n sọ pé ìdibò yóò wáyé ní àwọn ibùdó ìdibò (Polling Units) tí àjọ INEC ti gbé kalẹ̀ [1].
  - Cited: inec-regulations-guidelines-2026:Page 8 · source in gold set: no