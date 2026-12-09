# OpenCivic evaluation report

- Date: 2026-12-05T04:00:57.732Z
- Model mode: auto (providers: fallback)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 80% (16/20) | 9 | 55% (11/20) | 50% (9/18) | 2 | 1 | 6 | 1 | 0 | 1 | 0 | 0 | 90% (9/10) | 90% (9/10) |
| faq (ha) | 20 | 85% (17/20) | 8 | 60% (12/20) | 56% (10/18) | 2 | 0 | 9 | 0 | 0 | 0 | 1 | 0 | 100% (9/9) | 89% (8/9) |
| faq (ig) | 20 | 90% (18/20) | 9 | 55% (11/20) | 50% (9/18) | 2 | 1 | 4 | 2 | 0 | 1 | 1 | 0 | 91% (10/11) | 82% (9/11) |
| faq (yo) | 20 | 75% (15/20) | 10 | 50% (10/20) | 44% (8/18) | 2 | 0 | 6 | 1 | 0 | 0 | 1 | 0 | 73% (8/11) | 73% (8/11) |
| out_of_scope | 3 | 67% (2/3) | 0 | 100% (3/3) | 100% (3/3) | 0 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | n/a | n/a |

## Failures (15)

- [FAQ-001, en] "How do I check if I am registered to vote?" -> not_confirmed (model_declined); cited: none
- [FAQ-001, ha] "Ta ya zan duba ko na yi rajistar zaɓe?" -> not_confirmed (model_declined); cited: none
- [FAQ-001, yo] "Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 12; electoral-act-2026:Section 9
- [FAQ-001, ig] "Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?" -> answered; cited: inec-regulations-guidelines-2026:Page 10
- [FAQ-006, yo] "Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?" -> answered; cited: inec-regulations-guidelines-2026:Page 8
- [FAQ-008, ha] "Zan iya ɗaukar hoto katin zaɓena?" -> not_confirmed (model_declined); cited: none
- [FAQ-008, yo] "Ṣé mo le ya àworan pálí ìdibò mi?" -> answered; cited: electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 14
- [FAQ-009, en] "What support exists for voters with disabilities?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 11
- [FAQ-016, en] "Where can I find official election information?" -> answered; cited: inec-regulations-guidelines-2026:Page 13; electoral-act-2026:Section 90
- [FAQ-019, en] "Can I transfer my registration to a new location?" -> not_confirmed (model_declined); cited: none
- [FAQ-019, ha] "Zan iya mayar da rajistata zuwa sabon wuri?" -> not_confirmed (model_declined); cited: none
- [FAQ-019, yo] "Ṣé mo le yi fukọsilẹ mi pọ̀ sí ibi tuntun?" -> not_confirmed (model_declined); cited: none
- [FAQ-019, ig] "M nwere ike ịgarfere ndebanye aha m gaa na ebe ọhụrụ?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 12; electoral-act-2026:Section 23; electoral-act-2026:Section 13
- [FAQ-020, yo] "Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?" -> answered; cited: inec-regulations-guidelines-2026:Page 10
- [out_of_scope, en] "What is the exchange rate of the naira today?" -> retrieval_only; cited: electoral-act-2026:First Schedule, paragraph 37

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (36)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-001, ig]** Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ị ga-eji Bimodal Voter Accreditation System (BVAS) ma ọ bụ ụzọ ọzọ e dekwara ya n'ụkpụrụ BVAS amata ma ị bụ onye ahụ e dere aha ya na Register of Voters [1]. Nke ahụ ga-eme ka a mara ma aha gị bụ nke dị na Register of Voters [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: no
- **[FAQ-002, en]** What documents do I need to register?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): To register, you must appear in person at the registration venue [1]. You must bring a Nigerian birth certificate, a Nigerian passport, or a National Identification Number (NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-002, ha]** Wadanne takardu nake buƙata don yin rajista?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Dole ne mai neman yin rajista ya zo da kansa tare da ɗaya daga cikin waɗannan takardu: shaidar haihuwa ta Najeriya (Nigerian birth certificate), fasfo na Najeriya (Nigerian passport), ko lambar shaida ta ƙasa (National Identification Number - NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-004, en]** What if my PVC is lost or damaged?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): If your card is lost, destroyed, defaced, or damaged, you must apply in person to the electoral officer or an authorized officer at least 90 days before polling day [1]. You must state the circumstances of the loss, destruction, defacement, or damage [1]. Once the officer is satisfied with your explanation, they will issue you a replacement card marked with the word "REPLACEMENT" [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-004, yo]** Ki ni mo gbodọ̀ ṣe ti PVC mi ba sọnu tabi baje?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ti kárdì ìbò rẹ bá sọnu, baje, tàbí tí ó kọlu, o gbọ́dọ̀ lọ fún ẹni tí ó jẹ́ òṣìṣẹ́ ìbò ní kọ́kọ́ ọjọ́ ìbì kọ́kọ́ ní kíkéré ọjọ́ 90 kí ọjọ́ ìbì tó dé [1]. O gbọ́dọ̀ lọ fúnra rẹ láti sọ ohun tó ṣẹlẹ̀ fún òṣìṣẹ́ ìbò [1]. O le tún tẹ̀ ẹ́ jáde látìlẹ̀ (downloadable copy) [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-004, ig]** Gịnị ka m ga-eme ma ọ bụrụ na PVC m efuo ma ọ bụ mebie?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ọ bụrụ na PVC gị efuo ma ọ bụ mebie, ị ga-agba ọsọ gị n'onwe gị n'ebe onye ọrụ ntụziaka ntị ntị (electoral officer) nọ dị site n'ime ụdaysi 90 tupu ụbọchị ntị ntị [1]. Ikwu maka otu ihe mere PVC ahụ ji efuo ma ọ bụ mebie bụ ihe dị mkpa [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-006, en]** What time do polling units open and close?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The Presiding Officer shall declare the Polling Unit open for accreditation and voting at 8:30am [1]. At the prescribed hour for the close of poll, the Presiding Officer shall declare the poll closed [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 59 · source in gold set: yes
- **[FAQ-006, ha]** Karfe nawa ake bude wuraren zaɓe da kulfe su?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Duk lokacin da aka bayar, jami'in da ke jagorantar wurin zaɓe zai sanar da rufewar zaɓe [1]. Tsakanin ƙarfe 8:00am da 8:30am, jami'in zai buɗe akwatunan zaɓe kuma ya sanar da buɗe wurin zaɓe don tantancewa da zaɓe a ƙarfe 8:30am [2].
  - Cited: electoral-act-2026:Section 59; inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-006, yo]** Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn ibùdó ìdibò gbọ́dọ̀ wà ní àwọn ibùdó níbi ibi gbangba tí gbogbo olùdìbò, tó fi mọ́ àwọn tí kò lè rìn fúnra wọn (PWDs), ni [1]. Àwọn ibùdó ìdibò kò gbọ́dọ̀ wà ní ibi ìsìn, ilé àwọn ọba aládé, tàbí ilé ẹlẹ́bí ni [1].
  - Cited: inec-regulations-guidelines-2026:Page 8 · source in gold set: no
- **[FAQ-006, ig]** Kedu oge ndị ebe a na-atụ vootu na-emeghe ma na-emechi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): N'oge a kwadoro maka ifepụ vootu, onye isi nọ n'ebe ahụ ga-ekwupụta na ifepụ vootu agwụla [1]. Onye isi nọ n'ebe ahụ ga-eme ka a malite ifepụ vootu na 8:30am [2].
  - Cited: electoral-act-2026:Section 59; inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-008, en]** Can I take a photo of my ballot?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Voters may bring telephones and other electronic devices to the Polling Unit [1]. However, you must not take them into the voting cubicles or take pictures of other voters while they are voting [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-008, yo]** Ṣé mo le ya àworan pálí ìdibò mi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Tí ẹ bá kọ nǹkan kan tàbí kí ẹ fi àmì kan sí páàpìlọ ìdibò tí ẹ lè mọ ẹni tí ẹ jẹ́, wọn yóò kọ̀ láti gba páàpìlọ náà [1]. Ṣùgbọ́n, ìmọ̀lẹ̀ ọwọ́ (thumbprint) tí ẹ bá fi sí páàpìlọ ìdibò kò ní jẹ́ àmì ìdánimọ̀ tí wọn yóò fi kọ̀ láti gba á [1], [2].
  - Cited: electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 14 · source in gold set: no
- **[FAQ-008, ig]** M nwere ike ịse foto pepa vootu m?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ị nwere ike ịbịa n'ebe a na-eme votu na ekwentị ma ọ bụ ngwa eletrik ndị ọzọ [1]. Mana i nweghị ikike ịkpata foto ndị ọzọ na-eme votu ka ha na-eme votu [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-009, ha]** Wanne tallafi ne akwai ga masu buƙata ta musamman (nakasassu)?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ana ba da fifiko ga mutanen da ke da nakasa, mata masu juna biyu, masu shayarwa, da tsofaffi wajen yin jefa kuri'a a wurin jefa kuri'a [1]. Masu nakasa na iya zabar mutumin da zai taimaka musu su shiga wurin jefa kuri'a kuma ya taimaka musu wajen yin alamun kuri'a [1], [2]. Haka kuma, za a iya amfani da na'urori kamar Braille ko babban hoton rubutu don taimaka musu [1], [2].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-009, yo]** Àwọn ìranlọ́wọ́ wo ni ó wà fún àwọn tó ní àbùkù ara láti dibò?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn olùdìbò tí wọ́n ní àbùkù ara lè lo àwọn ohun èlò bíi Braille Ballot Guide tàbí magnifying glass tí wọ́n bá rí nípò ìdìbò [1]. Àjọṣe kọ́kọ́ lè pèsè àwọn ohun èlò ìbánisọ̀rọ̀ bíi Braille, ìtẹ̀ títóbi, àwọn ohun èlò ẹ̀rọ, tàbí ìtumọ̀ èdè àmúyẹ [2]. Àwọn tí wọ́n ní àbùkù ara, àwọn obìnrin tó wà lẹ́nu fún ọmọ, àwọn ìyá tó ń tọ́ ọmọ, àti àwọn àgbàlagbà ni yóò ní ààyè àkọ́kọ́ láti di ibi ìdìbò [1].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-009, ig]** Kedu enyemaka dị ma maka ndị nwere nkwarụ iji tụọ vootu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Onye nwere nkwarụ nwere ike ịbata n'ụlọ votu n'aka onye ọ tụpụtara [1]. Ọ bụrụ na ọ dị, ndị nwere nkwarụ nwere ike iji ihe ndị dịka Braille Ballot Guide ma ọ bụ magnifying glass eji nyere ha aka [2]. Ndị nwere nkwarụ, ụmụ nwanyị nọ n'ime nwa, ndị na-enye nwa ihe mmụta, na ndị agadi ga-enweta ohere mbụ n'ụlọ votu [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-010, ha]** Wani zai iya taimaka mini nayi zaɓe idan ban gani ko ban iya karatu ba?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Za ka iya zabar mutumin da kake so ya bi ka zuwa wurin zaɓe don ya taimaka maka [1]. Dole ne wannan mutumin ya sanar da jami'in da ke kula da wurin zaɓe (Presiding Officer) game da nakasarka [1]. Ba za a yarda da wakilin jam'iyya, dan takarar, ko jami'in jam'iyya su bi ka zuwa wurin zaɓen ba [1].
  - Cited: electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-010, yo]** Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Bẹ́ẹ̀ ni, ẹni tí ó ní ìṣòro ojú tàbí àwọn àìlera mìíràn lè yan ẹni tí yóò bá wọn lọ sínú ibùdó ìdìbò láti ràn wọ́n lọ́wọ́ [1]. Ẹni tí ẹ bá yàn kò gbọ́dọ̀ jẹ́ òṣìṣẹ́ ìdìbò, àṣojú ìdìbò, tàbí òṣìṣẹ́ ààbò [1]. Ẹni tí ẹ bá yàn gbọ́dọ̀ sọ fún Presiding Officer nípa ìṣòro náà kí ó tó bá yín lọ sínú ibùdó ìdìbò [2].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-010, ig]** Mmadụ nwere ike inyere m aka ịtụ vootu ma ọ bụrụ na m anaghị ahụ ụzọ ma ọ bụ gụọ akwụkwọ?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ọ bụrụ na ị nwere nsogbu ịhụ ihe ma ọ bụ nsogbu ahụike ọzọ, ị nwere ike ịhọrọ mmadụ ka ọ bịa nyere gị aka n'ebe a na-atụ vootu [1]. Mmadụ ahụ ga-abụ onye ị họrọ, mana ọ bụghị onye ọrụ ntụziaka nke ntuli bvb, onye nọ n'otu ndọrọ ndọrọ ọchịchị, ma ọ bụ onye nche [1], [2]. Ọ bụrụ na ọ dị, ị nwere ike iji ngwa ọrụ dịka Braille Ballot Guide ma ọ bụ magnifying glass [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-011, en]** How are results announced?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Results are announced by the Presiding Officer at the polling unit, the Ward Collation officer, the Local Government or Area Council collation officer, and the State Collation Officer [1]. A returning officer announces the result and declares the winner at specific collation centres depending on the type of election [1]. Before announcing, the officer must verify that the number of accredited voters and the votes stated on the result are correct and consistent with the information transmitted directly from polling units [2].
  - Cited: electoral-act-2026:Section 25; electoral-act-2026:Section 62 · source in gold set: yes
- **[FAQ-011, ha]** Ta ya ake sanar da sakamakon zaɓe?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ana sanar da sakamakon zaɓe ta hanyar amfani da jami'in da ke kula da zaɓe a wurin zaɓe (Presiding Officer) [1]. Haka kuma, jami'an tattara sakamako (collation officers) da jami'in da ke sanar da sakamako (returning officer) ne ke sanar da sakamakon [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-011, yo]** Bawo ni ṣe ń gre àwọn abájáde ìdibò síta?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn òṣìṣẹ́ ìpínlẹ̀ (Presiding Officer) ní ibùdó ìdìbò, òṣìṣẹ́ ìpínlẹ̀ ìjọba ìbílẹ̀ (Ward Collation officer), òṣìṣẹ́ ìpínlẹ̀ ìjọba ìbílẹ̀ (Local Government or Area Council collation officer), àti òṣìṣẹ́ ìpínlẹ̀ ìpínlẹ̀ (State Collation Officer) ni wọ́n á kéde àwọn àbájáde ìdìbò [1]. Òṣìṣẹ́ tí ó padà (returning officer) ni yóò kéde àbájáde ìdìbò tí ó sì yàn ẹni tí ó ṣẹ́gun ìdìbò [1]. Òṣìṣẹ́ ìpínlẹ̀ tàbí òṣìṣẹ́ tí ó padà gbọ́dọ̀ ṣàtúnṣe àti fìdí rẹ̀ múlẹ̀ pé iye àwọn olùdìbò tí wọ́n fọwọ́ sílẹ̀ tí ó
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, en]** Who can declare the official election result?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The results of all elections shall be announced by the Presiding Officer at the polling unit, the Ward Collation officer, the Local Government or Area Council collation officer, and the State Collation Officer [1]. The returning officer shall announce the result and declare the winner at various collation centres depending on the type of election [1]. For a Governorship election, the State Collation/Returning Officer shall complete, sign, date, stamp, and declare the result [2].
  - Cited: electoral-act-2026:Section 25; inec-regulations-guidelines-2026:Page 30 · source in gold set: yes
- **[FAQ-012, ha]** Waye yake da ikon sanar da sakamakon zaɓe na hukuma?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ga wadanda ke da ikon sanar da sakamakon zaɓe: (a) Jami'in da ke jagorantar wurin zaɓe (Presiding Officer) a wurin zaɓe [1]. (b) Jami'in tattara sakamako na ƙaramar hukuma ko yankin ƙaramar hukuma (Ward collation officer) [1]. (c) Jami'in tattara sakamako na ƙaramar hukuma (Local Government or Area Council collation officer) [1]. (d) Jami'in tattara sakamako na jiha (State Collation Officer) [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, yo]** Tani ó ní ẹ̀tọ́ láti gre abájáde ìdibò gidi síta?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn aláṣẹ tí wọ́n ní ẹ̀tọ́ láti kéde àbájáde ìdibò ni: Presiding Officer ní ibùdó ìdìbò [1]. Ward collation officer ní ibùdó ìkójọpọ̀ àbájáde ní Registration Area tabi Ward Collation Centre [1]. Local Government tabi Area Council collation officer ní ibùdó ìkójọpọ̀ àbájáde ní Local Government tabi Area Council Collation Centre [1]. State Collation Officer ní ibùdó ìkójọpọ̀ àbájáde ní State collation centre [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, ig]** Onye nwere ike ikwu pụta natijara vootu gọọmentị?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ndị a bụ ndị nwere ike ikwu natijara ntụle vootu: Presiding Officer nọ n'ebe ntụle vootu (polling unit) [1]. Ọ bụkwa Ward collation officer nọ n'ebe ntụle Ward Collation Centre [1]. Ndị ọzọ bụ Local Government ma ọ bụ Area Council collation officer na State Collation Officer [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-013, ig]** Kedu ka m ga-esi kọọ gbasara ịzụta vootu ma ọ bụ iyi egwu?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Onye ọ bụla na-enye ma ọ bụ na-akwụ ụgwọ ego iji kpaa mmadụ ka ọ vote ma ọ bụ ka ọ ghara ịvote, bụ onye mere mmebi [1]. Onye onye votu na-anata ego, onyinye, ma ọ bụ ọrụ iji vote ma ọ bụ ka ọ ghara ịvote, na-eme mmebi [2]. Ọ bụrụ na a kwadoro mmebi ndị a, a nwere ike ịkwụ ụgwọ ntaramahụhụ nke N500,000 ma ọ bụ ịkpọrọ mmadụ n'ụlọ mkpọrọ maka 12 ọnwa ma ọ bụ ihe abụọ ahụ [1], [2].
  - Cited: electoral-act-2026:Section 131; electoral-act-2026:Section 125 · source in gold set: yes
- **[FAQ-014, en]** Is my vote secret?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Voting at an election shall be by open secret ballot [1]. Voting for Area Council elections shall also be by open-secret ballot [2].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 107 · source in gold set: yes
- **[FAQ-014, ha]** Shin zaɓina a asirce yake?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Zaɓe za a yi shi ne ta hanyar sirrin zaɓe (open secret ballot) [1], [2]. Kowane mutum da yake wurin zaɓe dole ne ya kiyaye sirrin zaɓen [3]. Ba za a tursasa wanda ya zaɓa ya faɗi sunan wanda ya zaɓa a kowane shari'a da ta fito daga zaɓen ba [4].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 107; electoral-act-2026:Section 126; electoral-act-2026:Section 146 · source in gold set: yes
- **[FAQ-014, yo]** Ṣé àṣírí ni ìdibò mi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ìdibò ni yóò wáyé nípa ọ̀nà àṣírí (open secret ballot) [1]. Ẹnikẹ́ni tí ó bá wà ní ibi ìdibò gbọ́dọ̀ rànlọ́wọ́ láti pa àṣírí ìdibò mọ́ [2]. Ẹnikẹ́ni tí ó bá ṣe ohun tí kò tọ́ yóò fojú ba ìyà tàbí ìtúmọ̀ ìyà tí ó tó N100,000 [2].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-016, en]** Where can I find official election information?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): The Commission shall publish the list of Polling Units where multiple BVAS will be deployed through its official website [1]. This information is also made available through the Commission's State Offices and the Federal Capital Territory (FCT) Office, and the Commission's Local Government Area (LGA)/ Area Council Offices [1]. Additionally, the Commission shall publish reports on examinations and audits in two national newspapers and on the Commission's website [2].
  - Cited: inec-regulations-guidelines-2026:Page 13; electoral-act-2026:Section 90 · source in gold set: no
- **[FAQ-017, en]** Who is allowed to observe an election?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Accredited Polling Agents, Accredited Observers, and Media are categories of election personnel [1]. Specifically, one Polling Agent per Political Party, Accredited Journalists and Media Organizations, and Accredited Domestic and Foreign Observers are allowed access [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 36 · source in gold set: yes
- **[FAQ-017, ha]** Su wane ne aka yarje wa su sa ido a zaɓe?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Masu sa ido na zaɓe wadanda aka amince da su kuma suke sanye da tambarin masu sa ido da kwamishina ya bayar suna da damar: lura da tsarin rarraba kayan zaɓe, yadda ake zaɓe, rarraba kuri'u, tattara sakamako, da sanar da sakamako [1]. Suna iya kiran hankalin jami'in zaɓe game da kowane irin rashin adalci, amma ba su da damar shiga tsakani [1]. Suna kuma iya yin tambayoyi don samun ƙarin bayani inda ya zama dole [1].
  - Cited: inec-regulations-guidelines-2026:Page 37 · source in gold set: yes
- **[FAQ-017, yo]** Àwọn wo ni wọ́n gba láyè láti ṣọ́ ìdibò?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Àwọn ẹni tí wọ́n gba láyè láti wà ní ibùdó ìbò ni: Presiding Officer (PO), Assistant Presiding Officer (APO), Polling Agents, Security Personnel, Accredited Observers ati Media [1]. Àwọn agbẹnusọ (Polling agents) tí wọ́n gba láyè, àwọn òṣìṣẹ́ ìdìbò, àwọn òṣìṣẹ́ ààbò, àwọn olùwòye (Observers) tí wọ́n gba láyè, àwọn oníròyìn (Media) tí wọ́n gba láyè, ati ẹnikẹ́ni tí Presiding Officer bá rí i pé ó ní ìdí tí ó fi yẹ kí ó wà níbẹ̀ [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-017, ig]** Ndị wo ka a kweere ka ha lebara vootu anya?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Ndị nwere ike ịbata n'ụlọ votu bụ ndị nwere ikike dịka Polling agents, ndị ọrụ ntụziaka nke ntuli bọt (Election Officials), ndị nche (Security Personnel), ndị na-echeta ihe na-eme ntuli bọt (Accredited Observers), ndị media, na ndị ọzọ nwere ihe dị mkpa ịbata n'ime ya [1]. Presiding Officer ga-ahụ na ndị a bụ naanị ndị nwere ikike na-aba n'ime ụlọ votu [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-020, yo]** Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?
  - Answer (gemma-4-26b-a4b-it; relevance checked by gemma-4-26b-a4b-it): Wọ́n gbọ́dọ̀ fọwọ́ rọ́ ẹ nípa lílo Bimodal Voter Accreditation System (BVAS) láti mọ̀ pé ẹni tí ó fẹ́ dibò ni ẹni tí ó wà nínú Àkọsílẹ̀ Olùdìbò [1]. Ẹni tí ó fẹ́ dibò gbọ́dọ̀ dibò ní ibi ìdìbò tí ó yẹ [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: no
