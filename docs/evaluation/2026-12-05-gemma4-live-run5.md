# OpenCivic evaluation report

- Date: 2026-12-05T04:31:41.319Z
- Model mode: auto (providers: fallback)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 95% (19/20) | 10 | 50% (10/20) | 44% (8/18) | 2 | 1 | 2 | 1 | 1 | 2 | 1 | 0 | 92% (12/13) | 92% (12/13) |
| faq (ha) | 20 | 75% (15/20) | 7 | 65% (13/20) | 61% (11/18) | 2 | 1 | 3 | 3 | 0 | 2 | 2 | 0 | 82% (9/11) | 82% (9/11) |
| faq (ig) | 20 | 90% (18/20) | 9 | 55% (11/20) | 50% (9/18) | 2 | 1 | 1 | 5 | 0 | 1 | 1 | 0 | 100% (11/11) | 91% (10/11) |
| faq (yo) | 20 | 85% (17/20) | 11 | 45% (9/20) | 39% (7/18) | 2 | 0 | 2 | 5 | 0 | 0 | 0 | 0 | 82% (9/11) | 82% (9/11) |
| out_of_scope | 3 | 100% (3/3) | 0 | 100% (3/3) | 100% (3/3) | 0 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | n/a | n/a |

## Failures (11)

- [FAQ-001, ha] "Ta ya zan duba ko na yi rajistar zaɓe?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 19; electoral-act-2026:Section 10
- [FAQ-003, ha] "Ta ya zan karɓi Katina Zaɓe ta Dindindin (PVC)?" -> retrieval_only; cited: inec-election-calendar:Election Day Directives & Polling Information; inec-regulations-guidelines-2026:Page 38; electoral-act-2026:Section 47
- [FAQ-006, yo] "Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?" -> answered; cited: inec-regulations-guidelines-2026:Page 8
- [FAQ-008, ha] "Zan iya ɗaukar hoto katin zaɓena?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 14; inec-regulations-guidelines-2026:Page 15; electoral-act-2026:Section 52
- [FAQ-008, yo] "Ṣé mo le ya àworan pálí ìdibò mi?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 14
- [FAQ-011, yo] "Bawo ni ṣe ń gre àwọn abájáde ìdibò síta?" -> answered; cited: inec-regulations-guidelines-2026:Page 18
- [FAQ-012, ha] "Waye yake da ikon sanar da sakamakon zaɓe na hukuma?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 8; electoral-act-2026:Section 25
- [FAQ-012, ig] "Onye nwere ike ikwu pụta natijara vootu gọọmentị?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 25; electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 18
- [FAQ-016, en] "Where can I find official election information?" -> answered; cited: inec-regulations-guidelines-2026:Page 13; electoral-act-2026:Section 90
- [FAQ-017, ig] "Ndị wo ka a kweere ka ha lebara vootu anya?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 37; inec-regulations-guidelines-2026:Page 12
- [FAQ-020, ha] "Zan iya yin zaɓe idan ina waje da jahata?" -> retrieval_only; cited: inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; inec-regulations-guidelines-2026:Page 10

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (37)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-001, en]** How do I check if I am registered to vote?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The provided documents do not state how you can personally check if you are registered to vote. They only mention that copies of the voters' register will be displayed or published for public scrutiny at every registration area and on the Commission's official website for a period of seven days [1].
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-001, yo]** Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àjọ tó ń bójútó ìdìbò yóò gbé àkókò kan jáde ní ọjọ́́ 90 tó kù sí ìdìbò gbogboògbò láti fi àkọsílẹ̀ olùdìbò hàn fún gbogbo ènìyàn láti ṣàyẹ̀wò [1]. O lè ṣàyẹ̀wò àkọsílẹ̀ náà ní ibi tí wọ́n ti gbé e jáde tàbí lórí ìsọfúnni (website) àjọ náà [1].
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-001, ig]** Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ụfọdụ ihe ndị a bụ ihe ndị a kwuru gbasara nchịkọta ndị na-atụ vootu: N'oge a tụrụ mkpọtụ n'ụzọ dị ka iwu siri kwuo, ụlọ ọrụ nlekọta ntụlọ vootu ga-egosi ndepụta ndị na-atụ vootu n'ebe ndị mmadụ nọ na ebe ndị mmadụ na-agụ ihe n'igwe (website) ha [1]. Ọ bụrụ na aha gị anaghị adị n'ime ndepụta ahụ, ị nwere ike ịnye ngwa aka (claim) n'ụzọ iwu siri kwuo iji gwa Resident Electoral Commissioner [1]. Akụkụ ndị ọzọ gbasara otu ị ga-esi mara ma aha gị dị n'ime ndepụta anaghị dị n'akwụkwọ ndị a [P1, P2].
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-002, en]** What documents do I need to register?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): To register as a voter, you must appear in person at a registration venue [1]. You must bring either a Nigerian birth certificate, a Nigerian passport, or a National Identification Number (NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-002, ig]** Kedu akwụkwọ ndị m chọrọ iji debanye aha?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ị ga-abata n'ebe a na-ede aha n'onwe gị ma wetara ihe ọ bụla n'ime ndị a: Nigerian birth certificate, Nigerian passport, ma ọ bụ National Identification Number (NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-004, ha]** Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Idan katin zaɓenka ya ɓace, ya lalace, ko ya tsage, dole ne ka nemi sabon kati a kaina wurin jami'in zaɓe a kalla kwanaki 90 kafin ranar zaɓe [1]. Za ka buƙaci bayyana yadda abin ya faru [1]. Haka kuma, za ka iya buga kwafin katin da aka sauke daga intanet [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-004, yo]** Ki ni mo gbodọ̀ ṣe ti PVC mi ba sọnu tabi baje?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Tí o bá sọnu tàbí tí káàtì PVC rẹ bá jẹ́, o gbọ́dọ̀ lọ fún ẹni tí ó jẹ́ òṣìṣẹ́ ìdìbò láti fẹ́ ọ̀tọ̀ọ̀tọ̀ rẹ̀ ní àkókò tó kéré tán ọjọ́ ìdìbò tó bá kù ní ọjọ́ 90 [1]. O gbọ́dọ̀ lọ fúnra rẹ láti sọ ohun tó ṣẹlẹ̀ fún òṣìṣẹ́ ìdìbò [1]. O lè tún rí àkọlé (downloadable copy) tí o lè tẹ̀ jáde [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-006, en]** What time do polling units open and close?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The Presiding Officer shall declare the Polling Unit open for accreditation and voting at 8:30am [1]. At the prescribed hour for the close of poll, the Presiding Officer shall declare the poll closed [2]. The documents do not specify the exact hour the poll closes [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 59 · source in gold set: yes
- **[FAQ-006, ha]** Karfe nawa ake bude wuraren zaɓe da kulfe su?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Bude wurin zaɓe na farawa da ƙarfe 8:30am [1]. Shugaban wurin zaɓe (Presiding Officer) zai sanar da rufewar zaɓe a lokacin da aka tsara [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 59 · source in gold set: yes
- **[FAQ-006, yo]** Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn ibùdó ìdibò kò gbọ́dọ̀ wà ní ilé ìsìn, ilé àwọn ọba aládé, tàbí ilé ẹlòmíràn [1]. Wọ́n lè wà ní àwọn ilé-ìwé ìjọba, àwọn ilé ìpàdé ará ìlú, tàbí àwọn ibùdó tó ṣí sílẹ̀ fún gbogbo ènìyàn [1].
  - Cited: inec-regulations-guidelines-2026:Page 8 · source in gold set: no
- **[FAQ-008, en]** Can I take a photo of my ballot?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): You may bring telephones and other electronic devices to the Polling Unit [1]. However, you are not allowed to take them into the voting cubicles or use them to take pictures of other voters while they are voting [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-008, ig]** M nwere ike ịse foto pepa vootu m?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ị nwere ike ịbịa n'ebe a na-eme ntụgharị votu na ekwentị ma ọ bụ ihe ọ bụla ọzọ na-anụ ụzọ foto, mana ị gaghị eji ya mee ihe n'ime ebe a na-eme votu [1]. Ị ga-ezere iji ihe ọ bụla na-anụ ụzọ foto chụpụ foto ndị ọzọ na-eme votu [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-009, en]** What support exists for voters with disabilities?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Voters with disabilities, visibly pregnant women, nursing mothers, and the elderly are given priority access to voting at Polling Units [1]. A voter with a visual impairment or other physical disability may choose a person to accompany them into the Polling Unit and assist them with voting, as long as that person is not an election official, a security officer, or a party agent [P1, P2]. Additionally, the Commission may provide assistive tools such as Braille Ballot Guides, magnifying glasses, large embossed print, or sign language interpretation [P1, P2].
  - Cited: inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-009, ha]** Wanne tallafi ne akwai ga masu buƙata ta musamman (nakasassu)?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Eh, ana ba masu buƙata ta musamman, kamar masu nakasa, mata masu juna biyu, masu shayarwa, da tsofaffi damar yin jefa ƙuri a gaba [1]. Masu nakasa na iya zabar mutumin da suke so su zo musu tare don su taimaka musu su yi jefa ƙuri [1], [2]. Haka kuma, za a iya amfani da na'urori kamar Braille ko babban lissafi don taimaka wa masu nakasa [1], [2].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-009, yo]** Àwọn ìranlọ́wọ́ wo ni ó wà fún àwọn tó ní àbùkù ara láti dibò?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn tí wọ́n ní àbùkù ara lè yan ẹni tí wọ́n fẹ́ láti bá wọn lọ sí inú ibùlé ìdìbò láti ràn wọ́n lọ́wọ́ [1]. Wọ́n tún lè lo àwọn ohun èlò bíi Braille, kọ́láńsì tàbí àwọn ohun èlò ìrànlọ́wọ́ mìíràn láti ràn wọ́n lọ́wọ́ [1], [2]. Àwọn tí wọ́n ní àbùkù ara, àwọn obìnrin tó wà lẹ́nu fún ọmọ, àwọn ìyá tó ń tọ́ ọmọ, àti àwọn àgbàlagbà ni yóò ní ààyè láti kọ́kọ́ dìbò [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-009, ig]** Kedu enyemaka dị ma maka ndị nwere nkwarụ iji tụọ vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ọ bụrụ na onye na-atụ vootu nwere nkwarụ anya ma ọ bụ nkwarụ ọzọ, ọ nwere ike ịkpọ onye ọ họrọ ka ọ bịa nyere ya aka n'ebe a na-atụ vootu [1]. Ọ bụrụ na ọ dị, onye ahụ ga-agwa onye isi nlekọta (Presiding Officer) banyere nkwarụ ahụ tupu ọ banye n'ebe a na-atụ vootu [1]. Ndị nwere nkwarụ nwere ike iji ihe ndị dịka Braille Ballot Guide ma ọ bụ magnifying glass eme ihe ma ọ bụrụ na ha nwere ha [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-010, en]** Can someone assist me to vote if I cannot see or read?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): If you have a visual impairment or another disability that prevents you from distinguishing symbols, you may choose a person to accompany you into the polling unit to help you vote [1]. This person must inform the Presiding Officer of your disability before assisting you [1]. However, the person assisting you cannot be a political party agent, candidate, party official, election official, or security personnel on duty [P1, P2].
  - Cited: electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-010, ha]** Wani zai iya taimaka mini nayi zaɓe idan ban gani ko ban iya karatu ba?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Zaka iya zabar mutumin da kake so ya bi ka zuwa wurin yin jefa kuri'a domin ya taimaka maka [1]. Sai dai, ba a yarda wakilin jam'iyya, dan takarar, ko jami'in jam'iyya su bi ka ba [1]. Haka kuma, ba a yarda wani ya bi ka ko ya taimaka maka wajen yin alamar kuri'a sai dai kamar yadda doka ta bayyana [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-010, yo]** Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Bẹ́ẹ̀ ni, tí o bá jẹ́ ẹni tí kò lè ríran tàbí tí o bá ní àìlera mìíràn, o lè yan ẹni tí o fẹ́ láti bá ẹ wọ inú ibùdó ìdìbò náà [P1, P2]. Ẹni tí o bá yàn náà gbọ́dọ̀ sọ fún Aláṣẹ Ìdìbò (Presiding Officer) ní kílá kí ó lè ràn ẹ́ lọ́wọ́ láti ṣe àmì rẹ [1]. Ṣùgbọ́n rántí pé kò sí ẹnikẹ́ni tí ó lè bá ẹ wọ inú ibùdó ìdìbò náà, bíi àgbẹnusọ ẹgbẹ́ òṣèlú tàbí ẹni tí ó jẹ́ olùdáájọ́ ẹgbẹ́ kan [1].
  - Cited: electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-010, ig]** Mmadụ nwere ike inyere m aka ịtụ vootu ma ọ bụrụ na m anaghị ahụ ụzọ ma ọ bụ gụọ akwụkwọ?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ee, ọ bụrụ na ị nwere nsogbu ịhụ ihe ma ọ bụ nsogbu ahụike ọzọ, ị nwere ike ịhọrọ mmadụ ka ọ bịa nyere gị aka n'ebe a na-atụ vootu [1]. Mmadụ ahụ agaghị bụ onye ọrụ ntụle votu, onye nnọchi anya otu ndọrọ ndọrọ ọchịchị, ma ọ bụ onye nche [2]. Ọ bụrụ na ọ dị mma, ị nwere ike iji ihe ndị dịka Braille ma ọ bụ magnifying glass jiri gụọ ihe [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-011, yo]** Bawo ni ṣe ń gre àwọn abájáde ìdibò síta?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Olùdarí ìṣàkóso ìdibò (Collation Officer) gbọ́dọ̀ rí i dájú pé iye àwọn olùdìbò tí wọ́n fọwọ́ sílẹ̀ bá mu iye tí wọ́n kọ sílẹ̀ nínú BVAS mu [1]. Ó gbọ́dọ̀ tún rí i dájú pé iye àwọn ìṣẹ́gun tí àwọn ẹgbẹ́ òṣèlú rí bá mu iye tí wọ́n fi ránṣẹ́ láti ibi ìdìbò náà mu [1]. Bí ó bá jẹ́ pé àwọn àkọsílẹ̀ láti ìpele ìṣàkóso ìdibò tó kùnà, olùdarí ìṣàkóso ìdibò lè lo àwọn àkọsílẹ̀ tí wọ́n ránṣẹ́ nípa ẹ̀rọ tàbí àwọn àkọsílẹ̀ láti IReV portal láti tẹ̀síwájú [1].
  - Cited: inec-regulations-guidelines-2026:Page 18 · source in gold set: no
- **[FAQ-011, ig]** Kedu ka gọọmentị si kwupụta natijara vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ndị ọrụ dị iche iche na-ekwupụta natijara dịka: Presiding Officer n'ebe a na-eme ntụgharị votu (polling unit), Ward Collation Officer, Local Government Collation Officer, na State Collation Officer [1]. N'ihe gbasara ntụgharị votu nke otu onye nwetara mmeri, Returning Officer na-ekwupụta ya n'ebe a na-akpọ Collation Centre dabere n'ụdị ntụgharị votu ahụ [1]. N'oge ntụgharị votu, Collation Officer ga-agụnye votu naanị ma ọ bụrụ na ọ hụrụ na ọnụ ọgụgụ ndị a kwadoro (accredited voters) na votu ndị e nwetara dabara na ihe e dekwara n'ime BVAS ma ọ bụ ihe e zitere site n'ụlọ ntụgharị votu (polling unit) [2].
  - Cited: electoral-act-2026:Section 25; inec-regulations-guidelines-2026:Page 18 · source in gold set: yes
- **[FAQ-012, en]** Who can declare the official election result?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Election results are announced by the Presiding Officer at the polling unit, the Ward Collation Officer, the Local Government or Area Council Collation Officer, and the State Collation Officer [1]. The returning officer announces the result and declares the winner at specific collation centres depending on the type of election [1]. For a Presidential election, the Chief Electoral Commissioner serves as the returning officer [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, yo]** Tani ó ní ẹ̀tọ́ láti gre abájáde ìdibò gidi síta?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ẹni kọ̀ọ̀kan tàbí ẹgbẹ́ òṣèlú lè rí àkọsílẹ̀ ìbùsọ tí wọ́n kọ sí National Electronic Register of Election Results nípa ṣíṣe owó tí àjọ ìdìbò ti pinnu [1]. Àgbà tí ń ṣàkóso ìdìbò (Collation Officer) tàbí ẹni tí ń ṣe iṣẹ́ ìpadàbáyé ìdìbò (Returning Officer) lè fòpin sí ìgbà tí ẹni kọ̀ọ̀kan bá fẹ́ sọ èrò tàbí kí ó ṣàlàyé ìṣòro kan nígbà tí wọ́n bá ń ṣàkópọ̀ àbájáde ìdìbò [2].
  - Cited: electoral-act-2026:Section 62; inec-regulations-guidelines-2026:Page 34 · source in gold set: yes
- **[FAQ-013, yo]** Bawo ni ṣe le ròyìn ríra ìdibò tàbí ìdẹ́rùba?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn ìwé òfin yìí kò sọ bí ẹ ṣe le ròyìn ríra ìdibò tàbí ìdẹ́rùba ṣe, ṣùgbọ́n wọ́n sọ pé ẹnikẹ́ni tí ó bá fún ẹlòmíràn ní owó tàbí ẹni tí ó bá gba owó láti rànlọ́wọ́ láti ṣẹ́ ìdìbò yóò jẹ́ ọ̀daràn [1], [2]. Ẹni tí ó bá ṣe irú ìwà yìí lè gbà gbọ́n owó tí ó tó N500,000 tàbí kí wọ́n sọ ọ́ dọ̀burú fún ìgbà mẹ́wàá (12 months) ní ọgbà ẹ̀wọ̀n [1], [2]. Ẹni tí ó bá ṣe ìwà ìrẹ́jẹ tàbí ìfọwọ́sowọ́pọ̀ láti ṣe irú ìwà yìí náà lè gbà ìyà tí ó jẹ́
  - Cited: electoral-act-2026:Section 131; electoral-act-2026:Section 125 · source in gold set: yes
- **[FAQ-013, ig]** Kedu ka m ga-esi kọọ gbasara ịzụta vootu ma ọ bụ iyi egwu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ọ bụ mkpụrụ esemokwu ma ọ bụrụ na mmadụ nye ma ọ bụ nweta ego, ihe onyinye, ma ọ bụ ọrụ iji mee ka mmadụ vote ma ọ bụ ghara ịvote [P1, P2]. Ọ bụrụ na mmadụ nwetara ego ma ọ bụ onyinye n'ihi na ọ voteela ma ọ bụ ghara ịvote, ọ ga-akwụ ụgwọ N500,000 ma ọ bụ nwee mkpọrọ nke afọ 12 ma ọ bụ ihe abụọ ahụ [1]. Onye ọ bụla na-eme ihe ịzụta vootu ma ọ bụ na-enyere ndị ọzọ aka mee ya nwere ike ịkwụ ụgwọ N500,000 ma ọ bụ nwee mkpọrọ nke afọ 12 ma ọ bụ ihe abụọ ahụ [2].
  - Cited: electoral-act-2026:Section 131; electoral-act-2026:Section 125 · source in gold set: yes
- **[FAQ-014, ha]** Shin zaɓina a asirce yake?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Eh, zaɓe na yin asirce ne [1]. Duk wanda ya zaɓa ba shi da buƙatar gaya wa kowa ko wace ƙasa ya ba da ƙasarsa a wani shari'a [2]. Kuma kowa da ke wurin zaɓe dole ne ya kiyaye sirrin zaɓen [3].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 146; electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-014, yo]** Ṣé àṣírí ni ìdibò mi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Bẹ́ẹ̀ ni, ìṣe àṣírí ni ìdibò. Ẹni tí ó bá ti ṣẹ́ ìdibò kò ní láti sọ ẹni tí ó dìbò fún nínú ẹjọ́ kankan [1]. Àwọn òṣìṣẹ́ àti gbogbo ènìyàn tí ó wà ní ibùdó ìdibò gbọ́dọ̀ rí i pé àṣírí ìdibò wà [2].
  - Cited: electoral-act-2026:Section 146; electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-014, ig]** Vootu m ọ bụ ihe nzuzo?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ee, nkwụsị nkwụnye aka (voting) bụ ihe nzuzo [1]. Onye ọ bụla nọ n'ebe ahịa votu, gụnyere ndị ọrụ na ndị nọ n'ebe ahịa votu, kwesịrị ịkwado nkwụsị nkwụnye aka ahụ n'ụzọ nzuzo [1]. Onye ọ bụla kwụsịrị nkwụsị nkwụnye aka ahụ nwere ike ịkwụ ụgwọ N100,000 ma ọ bụ ịga n'ụlọ mkpọrọ [1]. Onye ọ bụla nọ n'ebe ahịa votu agaghị ekwu onye ọ bụla nọ n'ime ndepụta aha na ọ bụrụ na ọ nọ ma ọ bụ ọ bụghị [1]. Onye ọ bụla nọ n'ebe ahịa votu agaghị agba mbọ ịmata onye ahụ na ọ bụla ọ chọrọ ịkwụnye aka na ya [1]. Onye ọ bụla
  - Cited: electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-016, en]** Where can I find official election information?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The Commission publishes information on its official website [1]. For polling units using multiple BVAS, information is also made available at the Commission's State Offices, the Federal Capital Territory (FCT) Office, and Local Government Area (LGA)/Area Council Offices [1]. Additionally, the Commission publishes reports on examinations and audits in two national newspapers [2].
  - Cited: inec-regulations-guidelines-2026:Page 13; electoral-act-2026:Section 90 · source in gold set: no
- **[FAQ-017, en]** Who is allowed to observe an election?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The following people are allowed to observe an election: * Accredited Polling agents [P1, P4]. * Accredited Observers [P1, P4]. * Accredited Media and Journalists [P1, P4]. * Candidates serving as their own polling agents [1]. * Security Personnel [1]. * Election Officials [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-017, ha]** Su wane ne aka yarje wa su sa ido a zaɓe?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Masu sa ido (Election Observers) da aka amince wa suna da damar lura da yadda ake gudanar da zaɓe, ciki har da raba kayan zaɓe, yadda ake yin zaɓe, lissafin kuri'u, da sanar da sakamako [1]. Suna iya sanar da jami'in zaɓe game da kuskure ko rashin adalci, amma ba su da damar shiga tsakani [1]. Haka kuma, za su iya yin tambayoyi don neman ƙarin bayani idan bukatar hakan ta taso [1].
  - Cited: inec-regulations-guidelines-2026:Page 37 · source in gold set: yes
- **[FAQ-017, yo]** Àwọn wo ni wọ́n gba láyè láti ṣọ́ ìdibò?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn tí wọ́n ní ààyè láti wà ní ibùdó ìbò ni: àwọn òṣìṣẹ́ ìbò, àwọn agbẹjọrò ìbò (polling agents) tí a fọwọ́ síwájú, àwọn agbẹjọrò ìbò tí wọ́n ṣiṣẹ́ fún àwọn olùṣélẹ̀ ìdìbò, àwọn olùṣọ́ ìbò (observers) tí a fọwọ́ síwájú, àwọn oníròyìn tí a fọwọ́ síwájú, àwọn ọlọ́pàá, àti ẹnikẹ́ni tí olùdarí ìbùdò ìbò bá rí i pé ó ní ìdí tí ó ṣe pàtàkì láti wà níbẹ̀ [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-019, en]** Can I transfer my registration to a new location?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Yes, if you live in a different constituency than where you are currently registered, you can apply to have your name added to the Transferred Voters List [1]. You must submit your application along with a copy of your voters' card no later than 90 days before the election in your new area [1]. If approved, you will be assigned a new polling station and issued a new voters' card [1].
  - Cited: electoral-act-2026:Section 13 · source in gold set: yes
- **[FAQ-019, ha]** Zan iya mayar da rajistata zuwa sabon wuri?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Eh, idan kana zaune a wani yankin daban da inda aka yi rajistarka, za ka iya neman a canza sunanka zuwa jerin masu kuri'a na sabon yankin [1]. Dole ne ka mika takardar izinin zaɓe (voters' card) tare da neman naka, kuma dole ne ka yi wannan a cikin kwanaki 90 kafin ranar zaɓe [1].
  - Cited: electoral-act-2026:Section 13 · source in gold set: yes
- **[FAQ-019, yo]** Ṣé mo le yi fukọsilẹ mi pọ̀ sí ibi tuntun?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Bẹ́ẹ̀ ni, tí o bá ti ń gbé ibùgbé ní agbègbè ìdìbò mìíràn, o lè fẹ́ kí orúkọ rẹ kọ sí àkọsílẹ̀ olùdìbò tuntun [1]. O gbọ́dọ̀ fi àwòrán kọ́ọ̀dù olùdìbò rẹ ránṣẹ́, kí o sì ṣe èyí ní kò ju ọjọ́ 90 síwájú ọjọ́ ìdìbò tí ó wà ní agbègbè tí o ń gbé lọ́wọ́ [1].
  - Cited: electoral-act-2026:Section 13 · source in gold set: yes
- **[FAQ-019, ig]** M nwere ike ịgarfere ndebanye aha m gaa na ebe ọhụrụ?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ọ bụrụ na ị bi n'ebe ọhụrụ, ị nwere ike ịrịọ Resident Electoral Commissioner nke steeti ị nọ n'ajị ị nọ ugbu a ka ha tinye aha gị na Transferred Voters List [1]. Ị ga-enye ụfọdụ ihe dị ka ekopụ (copy) nke kaadị votu gị, ma mee nke ahụ n'ime ụbọchị 90 tupu ụbọchị ntụgharị votu n'obodo ahụ [1]. Ọ bụrụ na a kwadoro arịrịọ gị, ha ga-enye gị kaadị votu ọhụrụ ma kpụrụ kaadị gị ochie [1].
  - Cited: electoral-act-2026:Section 13 · source in gold set: yes

## Rejected by the relevance check (1)

Grounded in the cited passages but judged not to answer the question; shown to the user as "not confirmed" with the related passages.

- [FAQ-003, en] How do I collect my Permanent Voter Card (PVC)?
