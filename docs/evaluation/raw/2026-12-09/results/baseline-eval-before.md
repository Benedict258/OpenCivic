# OpenCivic evaluation report

- Date: 2026-12-08T20:56:13.286Z
- Model mode: auto; claim check off; translate mode off; claim judge natlas (providers: openatlas > fallback > fallback)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 90% (18/20) | 2 | 90% (18/20) | 87% (13/15) | 5 | 1 | 2 | 0 | 0 | 6 | 4 | 0 | 100% (12/12) | 83% (10/12) |
| faq (ha) | 20 | 70% (14/20) | 1 | 95% (19/20) | 93% (14/15) | 5 | 0 | 4 | 1 | 0 | 7 | 2 | 0 | 80% (8/10) | 80% (8/10) |
| faq (ig) | 20 | 65% (13/20) | 4 | 80% (16/20) | 73% (11/15) | 5 | 2 | 0 | 2 | 0 | 7 | 0 | 0 | 73% (8/11) | 64% (7/11) |
| faq (yo) | 20 | 70% (14/20) | 5 | 75% (15/20) | 67% (10/15) | 5 | 0 | 1 | 0 | 0 | 8 | 1 | 0 | 71% (10/14) | 71% (10/14) |
| out_of_scope | 3 | 100% (3/3) | 0 | 100% (3/3) | 100% (3/3) | 0 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | n/a | n/a |

## Checks after grounding (FAQ cases)

| Language | Answered | Answers with sentences removed (claim check) | Rejected by claim check (nothing supported left) | Claim check unavailable (passages only) | Translated | Translation not used |
|---|---|---|---|---|---|---|
| en | 2 | 0 | 0 | 0 | 0 | 0 |
| ha | 1 | 0 | 0 | 0 | 0 | 0 |
| yo | 5 | 0 | 0 | 0 | 0 | 0 |
| ig | 4 | 0 | 0 | 0 | 0 | 0 |

## Steps that could not run, and why (all cases)

| Step | Language | Count | Causes |
|---|---|---|---|
| Answer writing (no model) | en | 6 | no model available (6) |
| Answer writing (no model) | ha | 7 | no model available (7) |
| Answer writing (no model) | yo | 8 | no model available (8) |
| Answer writing (no model) | ig | 7 | no model available (7) |
| Relevance check | en | 4 | unavailable (4) |
| Relevance check | ha | 2 | unavailable (2) |
| Relevance check | yo | 1 | unavailable (1) |

## Failures (21)

- [FAQ-001, ig] "Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 19; electoral-act-2026:Section 10
- [FAQ-003, ha] "Ta ya zan karɓi Katina Zaɓe ta Dindindin (PVC)?" -> retrieval_only; cited: inec-election-calendar:Election Day Directives & Polling Information; inec-regulations-guidelines-2026:Page 38; electoral-act-2026:Section 47
- [FAQ-003, ig] "Kedu ka m ga-esi nweta Kaadị Ndembanye Aha Ndị na-atụ Vootu (PVC) m?" -> retrieval_only; cited: inec-election-calendar:Election Day Directives & Polling Information; inec-regulations-guidelines-2026:Page 38; electoral-act-2026:Section 47
- [FAQ-006, en] "What time do polling units open and close?" -> not_confirmed (contested); cited: inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 45
- [FAQ-006, ha] "Karfe nawa ake bude wuraren zaɓe da kulfe su?" -> not_confirmed (contested); cited: inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 45
- [FAQ-006, yo] "Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?" -> not_confirmed (contested); cited: inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 45
- [FAQ-006, ig] "Kedu oge ndị ebe a na-atụ vootu na-emeghe ma na-emechi?" -> not_confirmed (contested); cited: inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 45
- [FAQ-008, ha] "Zan iya ɗaukar hoto katin zaɓena?" -> retrieval_only; cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 52; electoral-act-2026:Section 53
- [FAQ-008, yo] "Ṣé mo le ya àworan pálí ìdibò mi?" -> retrieval_only; cited: electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 53
- [FAQ-008, ig] "M nwere ike ịse foto pepa vootu m?" -> retrieval_only; cited: electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 53
- [FAQ-011, ha] "Ta ya ake sanar da sakamakon zaɓe?" -> not_confirmed (model_declined); cited: none
- [FAQ-012, ha] "Waye yake da ikon sanar da sakamakon zaɓe na hukuma?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 8; electoral-act-2026:Section 25
- [FAQ-012, ig] "Onye nwere ike ikwu pụta natijara vootu gọọmentị?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 25; electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 18
- [FAQ-015, yo] "Bawo ni ṣe le mọ bóyá ákọsílẹ̀ ìdibò kan tí ó gbòde jẹ́ èké?" -> retrieval_only; cited: inec-regulations-guidelines-2026:Page 11; electoral-act-2026:Section 47; electoral-act-2026:Section 52
- [FAQ-016, yo] "Níbo ni mo ti le rí àwọn ìpinnu àti ìroyn ìdibò gidi?" -> retrieval_only; cited: electoral-act-2026:Section 126; inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information
- [FAQ-016, ig] "Olee ebe m ga-achọta ezi ozi gbasara vootu?" -> retrieval_only; cited: electoral-act-2026:Section 126; inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 11
- [FAQ-019, en] "Can I transfer my registration to a new location?" -> not_confirmed (contested); cited: electoral-act-2026:Section 13; electoral-act-2026:Section 13
- [FAQ-019, ha] "Zan iya mayar da rajistata zuwa sabon wuri?" -> not_confirmed (contested); cited: electoral-act-2026:Section 13; electoral-act-2026:Section 13
- [FAQ-019, yo] "Ṣé mo le yi fukọsilẹ mi pọ̀ sí ibi tuntun?" -> not_confirmed (contested); cited: electoral-act-2026:Section 13; electoral-act-2026:Section 13
- [FAQ-019, ig] "M nwere ike ịgarfere ndebanye aha m gaa na ebe ọhụrụ?" -> not_confirmed (contested); cited: electoral-act-2026:Section 13; electoral-act-2026:Section 13
- [FAQ-020, yo] "Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?" -> answered; cited: inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; inec-regulations-guidelines-2026:Page 10

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (12)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-002, ha]** Wadanne takardu nake buƙata don yin rajista?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Domin yin rajista, dole ne ka zo da kanka wurin yin rajista tare da ɗaya daga cikin waɗannan takardu: shaidar haihuwa ta Najeriya (Nigerian birth certificate), fasfo na Najeriya (Nigerian passport), ko lambar shaida ta ƙasa (National Identification Number - NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-010, yo]** Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Bẹ́ẹ̀ ni, ẹni tí ó bá ní ìṣòro ojú tàbí àìlera mìíràn lè yan ẹni tí yóò bá ràn án lọ́wọ́ láti wọ inú ibùdó ìdìbò wọlé [1]. Ẹni tí ẹ bá yàn kò gbọ́dọ̀ jẹ́ òṣìṣẹ́ ìdìbò, ẹni tí ó wà lórí ẹgbẹ́ òṣèlú, tàbí ẹni tí ó jẹ́ olùṣàṣe ẹgbẹ́ òṣèlú [1, 2]. Ẹni tí ó bá ràn yín lọ́wọ́ gbọ́dọ̀ sọ fún Presiding Officer nípa ìṣòro náà kí wọ́n tó bá yín lọ sí ibi tí ẹ máa dìbò [2].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-011, ig]** Kedu ka gọọmentị si kwupụta natijara vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Ndị ọrụ dị iche iche na-ekwupụta natijara dịka: Presiding Officer n'ebe a na-eme ntụgharị bọtụ (polling unit), Ward Collation Officer, Local Government Collation Officer, na State Collation Officer [1]. N'ihe gbasara ntụgharị bọtụ, Returning Officer ka ọ bụ Collation Officer ga-agụ banta ma hụ na ọnụ ọgụgụ ndị mmadụ nọ n'ebe a na-eme ntụgharị bọtụ kwesịrị iru okwu [2]. A na-ekwupụta natijara n'ebe ndị ọrụ Commission kwadoro [3].
  - Cited: electoral-act-2026:Section 25; electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 18 · source in gold set: yes
- **[FAQ-012, en]** Who can declare the official election result?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Election results are announced by the Presiding Officer at the polling unit, the Ward Collation Officer, the Local Government or Area Council Collation Officer, and the State Collation Officer [1]. The returning officer announces the result and declares the winner at specific collation centres depending on the type of election [1]. For a Presidential election, the Chief Electoral Commissioner serves as the returning officer [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, yo]** Tani ó ní ẹ̀tọ́ láti gre abájáde ìdibò gidi síta?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Ẹni kọ̀ọ̀kan tàbí ẹgbẹ́ òṣèlú lè rí àkọsílẹ̀ ìbùsọ tí wọ́n kọ sí National Electronic Register of Election Results nípa ṣíṣe owó tí àjọ ìdìbò ti pinnu [1]. Àgbà tí ń ṣàkóso ìdìbò (Polling Agent) lè béèrè lọ́wọ́ ẹni tí ń ṣàkóso ìpínlẹ̀ ìdìbò (Collation Officer) láti sọ èrò tàbí láti ṣèdiímú ìṣòro kan nígbà tí wọ́n bá ń ṣàkóso àbájáde ìdìbò [2].
  - Cited: electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 34 · source in gold set: yes
- **[FAQ-013, yo]** Bawo ni ṣe le ròyìn ríra ìdibò tàbí ìdẹ́rùba?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Àwọn ìwé òfin yìí kò sọ bí ẹ ṣe le ròyìn ríra ìdibò tàbí ìdẹ́rùba ṣe, ṣùgbọ́n wọ́n sọ pé ẹnikẹ́ni tí ó bá fún ẹlòmíràn ní owó tàbí ẹni tí ó bá gba owó láti rànlọ́wọ́ láti ṣẹ́ ìdìbò yóò jẹ́ ọ̀daràn [1], [2]. Ẹni tí ó bá ṣe irú ìwà yìí lè gbà gbọ́n owó tí ó tó N500,000 tàbí kí wọ́n sùn ní ọdun kan [1]. Ẹni tí ó bá ṣe ìwà ìrẹ́jẹ tàbí ìfọwọ́sowọ́pọ̀ láti ṣe irú ìwà yìí lè gbà gbọ́n owó tí ó tó N2,000,000 tàbí kí wọ́n sùn ní ọdun kan [2].
  - Cited: electoral-act-2026:Section 131; electoral-act-2026:Section 125 · source in gold set: yes
- **[FAQ-013, ig]** Kedu ka m ga-esi kọọ gbasara ịzụta vootu ma ọ bụ iyi egwu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Ọ bụ mkpụrụ esemokwu ma ọ bụrụ na mmadụ nye ma ọ bụ nweta ego, ihe onyinye, ma ọ bụ ọrụ iji mee ka mmadụ vote ma ọ bụ ghara ịvote [1, 2]. Ọ bụrụ na ị bụ onye na-azụ ụlọ (voter), ị ga-enwe ntaramahụhụ dịka ịkwụ ụgwọ N500,000 ma ọ bụ ịnapụ mmadụ nke ọ bụ 12 ọnwa n'ụlọ mkpọrọ ma ọ bụ ihe abụọ ahụ [1, 2]. Onye ọ bụla na-enyere ndị ọzọ aka ịrụ ihe ọjọọ a nwere ike ịnweta ntaramahụhụ dị ka nke onye mere ihe ahụ [2].
  - Cited: electoral-act-2026:Section 131; electoral-act-2026:Section 125 · source in gold set: yes
- **[FAQ-014, yo]** Ṣé àṣírí ni ìdibò mi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Bẹ́ẹ̀ ni, ìgbà gbogbo ni ẹni tí ó bá wà ní ibi ìdìbò gbọ́dọ̀ rí i pé ìdìbò náà jẹ́ àṣírí [1]. Ẹni kankan kò gbọ́dọ̀ sọ olùdìbò tí ó ti dìbò tàbí ẹni tí kò tíì dìbò [1]. Ó ṣe kókó láti má ṣe fún ẹnikẹ́ni ní ìsọfúnni nípa ẹni tí o fẹ́ dìbò fún [1].
  - Cited: electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-014, ig]** Vootu m ọ bụ ihe nzuzo?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Ee, nkwụsị nkwụnye aka (voting) bụ ihe nzuzo [1]. Onye ọ bụla nọ n'ebe ahịa votu, gụnyere ndị ọrụ na ndị nọ n'ebe ahịa votu, kwesịrị ịkwado nkwụsị nkwụnye aka ahụ n'ụzọ nzuzo [1]. Onye ọ bụla kwụsịrị nkwụsị nkwụnye aka ahụ nwere ike ịkwụ ụgwọ N100,000 ma ọ bụ ịga n'ụlọ mkpọrọ [1]. Onye ọ bụla kwụsịrị votu nweghị ikike ịgwa onye ọ bụla aha onye ọ bụla ọ tụrụ votu n'ụlọ ikpe [2].
  - Cited: electoral-act-2026:Section 126; electoral-act-2026:Section 146 · source in gold set: yes
- **[FAQ-017, en]** Who is allowed to observe an election?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): The following people are allowed to observe an election: * Accredited Polling agents [1, 2]. * Accredited Observers [1, 2]. * Accredited Media and Journalists [1, 2]. * Candidates serving as their own polling agents [1]. * Security Personnel [1]. * Election Officials [1].
  - Cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 36 · source in gold set: yes
- **[FAQ-017, ig]** Ndị wo ka a kweere ka ha lebara vootu anya?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Ị ga-anọ n'ụlọ votu (Polling Unit) ebe aha gị dị n'akwụkwọ ndị na-azụ votu (Register of Voters) [1]. Ị ga-egosi PVC gị ma ọ bụ nke a tụpụtara n'ịntanetị, ma ka a kwadoro gị site na BVAS [1]. Ị ga-azụ votu n'onwe gị n'ụlọ votu ebe a gbakwatara gị aka [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-020, yo]** Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it; claims checked by n/a): Àwọn ìwé tí a fún ọ kò sọ nípa ibi pàtó tí o lè dibò ní [1, 2, 3, 4]. Ṣùgbọ́n, ìwé náà sọ pé o gbọ́dọ̀ lo ìkadàrán (PVC) rẹ fún ìkadàrán àti fún dídibò ní ìdìbò tí a gbé kalẹ̀ [1].
  - Cited: inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 126 · source in gold set: no