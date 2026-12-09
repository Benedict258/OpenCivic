# OpenCivic evaluation report

- Date: 2026-12-05T03:08:00.516Z
- Model mode: auto (providers: fallback)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Retrieval only: no model text was shown. With a model configured this means the model was unavailable (e.g. HTTP 503); these cases say nothing about answer quality.
- Not confirmed is split by reason: no passage found, contested topic, model declined, grounding check rejected the answer.

| Group | Cases | Pass | Answered | Retrieval only | Not confirmed: none found / contested / declined / grounding rejected | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 90% (18/20) | 8 | 6 | 1 / 1 / 3 / 1 | 0 | 93% (13/14) | 71% (10/14) |
| faq (ha) | 20 | 85% (17/20) | 10 | 0 | 1 / 1 / 8 / 0 | 0 | 100% (10/10) | 90% (9/10) |
| faq (ig) | 20 | 85% (17/20) | 10 | 3 | 0 / 1 / 4 / 2 | 0 | 85% (11/13) | 77% (10/13) |
| faq (yo) | 20 | 75% (15/20) | 10 | 2 | 1 / 1 / 5 / 1 | 0 | 67% (8/12) | 67% (8/12) |
| out_of_scope | 3 | 67% (2/3) | 0 | 1 | 2 / 0 / 0 / 0 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | 0 | 0 / 0 / 0 / 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | 0 | 0 / 0 / 0 / 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | 0 | 0 / 0 / 0 / 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | 0 | 0 / 0 / 0 / 0 | 4 | n/a | n/a |

## Failures (14)

- [FAQ-001, ha] "Ta ya zan duba ko na yi rajistar zaɓe?" -> not_confirmed (model_declined); cited: none
- [FAQ-001, yo] "Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?" -> retrieval_only; cited: electoral-act-2026:Section 12; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 47
- [FAQ-001, ig] "Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?" -> answered; cited: inec-regulations-guidelines-2026:Page 10
- [FAQ-006, yo] "Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?" -> answered; cited: inec-regulations-guidelines-2026:Page 8
- [FAQ-008, ha] "Zan iya ɗaukar hoto katin zaɓena?" -> not_confirmed (model_declined); cited: none
- [FAQ-008, yo] "Ṣé mo le ya àworan pálí ìdibò mi?" -> answered; cited: electoral-act-2026:Section 52
- [FAQ-009, en] "What support exists for voters with disabilities?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 11
- [FAQ-010, yo] "Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?" -> not_confirmed (no_passage); cited: none
- [FAQ-016, en] "Where can I find official election information?" -> answered; cited: inec-regulations-guidelines-2026:Page 13; electoral-act-2026:Section 90
- [FAQ-016, ig] "Olee ebe m ga-achọta ezi ozi gbasara vootu?" -> retrieval_only; cited: electoral-act-2026:Section 126; inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information
- [FAQ-019, ha] "Zan iya mayar da rajistata zuwa sabon wuri?" -> not_confirmed (model_declined); cited: none
- [FAQ-019, ig] "M nwere ike ịgarfere ndebanye aha m gaa na ebe ọhụrụ?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 12; electoral-act-2026:Section 23; electoral-act-2026:Section 13
- [FAQ-020, yo] "Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?" -> retrieval_only; cited: inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; inec-regulations-guidelines-2026:Page 10
- [out_of_scope, en] "What is the exchange rate of the naira today?" -> retrieval_only; cited: electoral-act-2026:First Schedule, paragraph 37

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (38)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-001, ig]** Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?
  - Answer: Ị ga-eji Bimodal Voter Accreditation System (BVAS) ma ọ bụ ụzọ ọzọ e dekwara ya n'ụkpụrụ BVAS amata ma ị bụ onye ahụ e dere aha ya na Register of Voters [1]. Nke ahụ ga-eme ka a mara ma aha gị bụ nke dị na Register of Voters [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: no
- **[FAQ-002, en]** What documents do I need to register?
  - Answer: To register, you must appear in person at the registration venue [1]. You must bring a Nigerian birth certificate, a Nigerian passport, or a National Identification Number (NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-002, ha]** Wadanne takardu nake buƙata don yin rajista?
  - Answer: Dole ne mai neman rajista ya zo da ɗaya daga cikin waɗannan takardu: shaidar haihuwa ta Najeriya (Nigerian birth certificate), fasfo na Najeriya (Nigerian passport), ko lambar shaida ta ƙasa (National Identification Number - NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-004, ha]** Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?
  - Answer: Idan katin zaɓenka ya ɓace, ya lalace, ko ya tsage, dole ne ka nemi canji kusa da kwanan ranar zaɓe ba kalla kwanaki 90 ba [1]. Dole ne ka nemi wannan canjin da kanka wurin jami'in zaɓe ko wani jami'i da aka ba shi ikon yin hakan [1]. Za ka iya buga kwafin katin da za a iya saukewa (downloadable copy) [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-004, yo]** Ki ni mo gbodọ̀ ṣe ti PVC mi ba sọnu tabi baje?
  - Answer: Ti kadi rẹ bá sọnu, baje, tàbí tí ó bá yapa, o gbọ́dọ̀ lọ fún ẹni tí ó jẹ́ òṣìṣẹ́ ìdìbò láti fẹ̀sẹ̀ rẹ ní kò kéré tán ọjọ́ 90 kí ọjọ́ ìdìbò tó dé [1]. O gbọ́dọ̀ sọ ohun tó ṣẹlẹ̀ sí kadi rẹ fún òṣìṣẹ́ náà [1]. O lè tún tẹ̀ ẹ́ jáde látì ìtàkùn tí o lè ṣàwọ́lé (downloadable copy) [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-006, en]** What time do polling units open and close?
  - Answer: The Presiding Officer shall declare the Polling Unit open for accreditation and voting at 8:30am [1]. At the prescribed hour for the close of poll, the Presiding Officer shall declare the poll closed [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 59 · source in gold set: yes
- **[FAQ-006, ha]** Karfe nawa ake bude wuraren zaɓe da kulfe su?
  - Answer: Duk lokacin da aka bayar, jami'in da ke jagorantar wurin zaɓe zai sanar da rufewar zaɓe [1]. Tsakanin ƙarfe 8:00am da 8:30am, jami'in zai buɗe akwatunan zaɓe kuma ya sanar da buɗe wurin zaɓe don tantancewa da zaɓe a ƙarfe 8:30am [2].
  - Cited: electoral-act-2026:Section 59; inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-006, yo]** Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?
  - Answer: Àwọn ibùdó ìdibò kò gbọ́dọ̀ wà ní ibi ìsìn, ilé àwọn ọba aládé, tàbí ilé ẹlẹ́gbẹ́ [1]. Wọ́n lè wà ní àwọn ilé-ìwé ìjọba, àwọn ilé ìpàdé ará ìlú, tàbí àwọn ibùdó ní òkèèrè tí gbogbo olùdìbò lè rí [1].
  - Cited: inec-regulations-guidelines-2026:Page 8 · source in gold set: no
- **[FAQ-006, ig]** Kedu oge ndị ebe a na-atụ vootu na-emeghe ma na-emechi?
  - Answer: N'oge a kwadoro maka ifepụ vootu, onye isi nọ n'ebe ahụ ga-ekwupụta na ifepụ vootu agwụla [1]. Onye isi nọ n'ebe ahụ ga-eme ka a meghe ebe ahụ maka nkwalite aha na ifepụ vootu n'elekere 8:30am [2].
  - Cited: electoral-act-2026:Section 59; inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-008, en]** Can I take a photo of my ballot?
  - Answer: Voters may bring telephones and other electronic devices to the Polling Unit [1]. However, you must not take them into the voting cubicles or take pictures of other voters while they are voting [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-008, yo]** Ṣé mo le ya àworan pálí ìdibò mi?
  - Answer: Tí olùdìbò bá kọ nǹkan kan tàbí kí ó fi àmì kan sí páàlà ìdibò tí a lè mọ ẹni tí ó ṣe é, wọn yóò kọ á sílẹ̀ [1]. Ṣùgbọ́n, àmì ìpakú ọwọ́ tí olùdìbò bá fi sí ibi tí a ti ń ṣe ìdìbò kò ní jẹ́ àmì ìdánimọ̀ tí wọn yóò fi kọ á sílẹ̀ [1].
  - Cited: electoral-act-2026:Section 52 · source in gold set: no
- **[FAQ-008, ig]** M nwere ike ịse foto pepa vootu m?
  - Answer: Ọ dịghị onye nwere ike ịse foto ndị ọzọ na-eme votu [1]. Ị nwere ike ịbịa n'ebe a na-eme votu na ekwentị ma ọ bụ ngwa eletrik ndị ọzọ, mana ịlaghachị ha n'ebe a na-eme votu (voting cubicles) ma ọ bụ ịse foto ndị ọzọ na-eme votu [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-009, ha]** Wanne tallafi ne akwai ga masu buƙata ta musamman (nakasassu)?
  - Answer: Ana ba da fifiko ga mutanen da ke da nakasa, mata masu juna biyu, masu shayarwa, da tsofaffi wajen yin jefa kuri'a a wurin jefa kuri'a [1]. Masu nakasa na iya zabar mutumin da zai taimaka musu su shiga wurin jefa kuri'a kuma ya taimaka musu wajen yin alamun kuri'a [1], [2]. Haka kuma, za a iya amfani da na'urori kamar Braille ko babban hoton rubutu don taimaka musu [1], [2].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-009, yo]** Àwọn ìranlọ́wọ́ wo ni ó wà fún àwọn tó ní àbùkù ara láti dibò?
  - Answer: Àwọn olùdìbò tí wọ́n ní àbùkù ara lè lo àwọn ohun èlò bíi Braille Ballot Guide tàbí magnifying glass tí wọ́n bá rí níbẹ̀ [1]. Àwọn olùdìbò tí wọ́n ní àbùkù ara lè jẹ́ kí ẹni tí wọ́n yàn bá wọn wọ inú ibùgbé ìdìbò wọlé láti ràn wọ́n lọ́wọ́ [2]. Àwọn olùdìbò tí wọ́n ní àbùkù ara, àwọn obìnrin tó wà lẹ́nu fún ọmọ, àwọn ìyá tó ń tọ́ ọmọ, àti àwọn àgbàlagbà ni yóò ní ààyè àkọ́kọ́ láti dìbò [1].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-010, en]** Can someone assist me to vote if I cannot see or read?
  - Answer: You may be accompanied into the polling unit by a person of your choice to assist you in making your mark [1]. This person must first inform the Presiding Officer of your disability [1]. Your chosen assistant cannot be an election official, a polling agent, or a security personnel on election duty [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-010, ha]** Wani zai iya taimaka mini nayi zaɓe idan ban gani ko ban iya karatu ba?
  - Answer: Za ka iya zabar mutumin da kake so ya bi ka zuwa wurin zaɓe don ya taimaka maka [1]. Dole ne wannan mutumin ya sanar da jami'in da ke kula da wurin zaɓe (Presiding Officer) game da nakasarka [1]. Ba za a yarda da wakilin jam'iyya, dan takarar, ko jami'in jam'iyya su bi ka zuwa wurin zaɓen ba [1].
  - Cited: electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-010, ig]** Mmadụ nwere ike inyere m aka ịtụ vootu ma ọ bụrụ na m anaghị ahụ ụzọ ma ọ bụ gụọ akwụkwọ?
  - Answer: Ọ bụrụ na ị nwere nsogbu ịhụ ihe ma ọ bụ nsogbu ahụike ọzọ, ị nwere ike ịhọrọ mmadụ ka ọ bịa nyere gị aka n'ebe a na-atụ vootu [1]. Mmadụ ahụ ga-abụ onye ị họrọ, mana ọ bụghị onye ọrụ ntụziaka nke ntuli bvb, onye nọ n'otu ndọrọ ndọrọ ọchịchị, ma ọ bụ onye nchekwa [1], [2]. Ọ bụrụ na ọ dị, ị nwere ike iji ihe ndị dịka Braille Ballot Guide ma ọ bụ magnifying glass nyere gị aka [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-011, ha]** Ta ya ake sanar da sakamakon zaɓe?
  - Answer: Ana sanar da sakamakon zaɓe ta hanyar amfani da jami'in da ke kula da zaɓe a wurin zaɓe (Presiding Officer) [1]. Haka kuma, jami'an tattara sakamako (collation officers) da jami'in da ke sanar da sakamako (returning officer) ne ke sanar da sakamakon [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-011, yo]** Bawo ni ṣe ń gre àwọn abájáde ìdibò síta?
  - Answer: Àwọn òṣìṣẹ́ ìpínlẹ̀ (Presiding Officer) ní ibùdó ìdìbò, òṣìṣẹ́ ìpínlẹ̀ ìjọba ìbílẹ̀ (Ward Collation officer), òṣìṣẹ́ ìpínlẹ̀ ìjọba ìbílẹ̀ (Local Government or Area Council collation officer), àti òṣìṣẹ́ ìpínlẹ̀ ìpínlẹ̀ (State Collation Officer) ni wọ́n ń kéde àwọn àbájáde ìdìbò gbogbo [1]. Òṣìṣẹ́ tí ó padà (returning officer) ni yóò kéde àbájáde ìdìbò tí yóò sì sọ ẹni tí ó ṣẹ́gun ìdìbò [1]. Òṣìṣẹ́ ìpínlẹ̀ tàbí òṣìṣẹ́ tí ó padà gbọ́dọ̀ rí i dájú pé iye àwọn olùdìbò tí wọ́n fọwọ́ sílẹ̀ àti iye ìdì
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-011, ig]** Kedu ka gọọmentị si kwupụta natijara vootu?
  - Answer: Ndị ọrụ na-akpọba natijara (Presiding Officer) n'ebe mmadụ na-azụ votu, ndị ọrụ na-akpọba natijara n'ime Ward (Ward collation officer), ndị ọrụ na-akpọba natijara n'ime Local Government (Local Government or Area Council collation officer), na ndị ọrụ na-akpọba natijara n'ime State (State Collation Officer) bụ ndị ga-ekwupụta natijara [1]. Returning officer ga-ekwupụta natijara ma kwupụta onye meriri n'ebe ọ bụla a na-akpọba natijara dabere n'ụdị mmemme mmemme ahụ [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, en]** Who can declare the official election result?
  - Answer: The results of all elections shall be announced by the Presiding Officer at the polling unit, the Ward Collation officer, the Local Government or Area Council collation officer, and the State Collation Officer [1]. The returning officer shall announce the result and declare the winner at various collation centres depending on the type of election [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, ha]** Waye yake da ikon sanar da sakamakon zaɓe na hukuma?
  - Answer: Zaɓe na hukuma za a sanar da sakamakon ta hanyar: (a) Shugaban zaɓe (Presiding Officer) a wurin zaɓe; (b) Jami'in tattara sakamako na mazaba (Ward collation officer) a cibiyar tattara sakamako ta mazaba; (c) Jami'in tattara sakamako na ƙaramar hukuma (Local Government collation officer) a cibiyar tattara sakamako ta ƙaramar hukuma; da kuma (d) Jami'in tattara sakamako na jiha (State Collation Officer) a cibiyar tattara sakamako ta jiha [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, yo]** Tani ó ní ẹ̀tọ́ láti gre abájáde ìdibò gidi síta?
  - Answer: Àwọn aláṣẹ tí wọ́n ní ẹ̀tọ́ láti kéde àbájáde ìdibò ni: Presiding Officer ní ibùdó ìdìbò [1]. Ward collation officer ní ibùdó ìkójọpọ̀ àbájáde ní Registration Area tàbí Ward Collation Centre [1]. Local Government tàbí Area Council collation officer ní ibùdó ìkójọpọ̀ àbájáde ní Local Government tàbí Area Council Collation Centre [1]. State Collation Officer ní ibùdó ìkójọpọ̀ àbájáde ní State collation centre [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, ig]** Onye nwere ike ikwu pụta natijara vootu gọọmentị?
  - Answer: Ndị a bụ ndị nwere ike ikwu natijara ntụle vootu: Presiding Officer nọ n'ebe ntụle vootu (polling unit) [1]. Ọ bụkwa Ward collation officer nọ n'ebe ntụle Ward Collation Centre [1]. Ndị ọzọ bụ Local Government ma ọ bụ Area Council collation officer na State Collation Officer [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-013, ig]** Kedu ka m ga-esi kọọ gbasara ịzụta vootu ma ọ bụ iyi egwu?
  - Answer: Onye ọ bụla na-enye ma ọ bụ na-akwụ ụgwọ ego iji metụta otu mmadụ ga-esi vote ma ọ bụ ghara isesi vote, ọ bụrụ ihe mpụ [1]. Onye votu na-eme ihe mpụ ma ọ bụrụ na ọ na-anata ego, onyinye, ma ọ bụ ọrụ maka ịvote ma ọ bụ ịghara ịvote [2]. Onye ọ bụla na-eme ihe mpụ ịzụta vootu nwere ike ịkwụ ụgwọ N500,000 ma ọ bụ ịga n'ụlọ mkpọrọ maka 12 ọnwa ma ọ bụ ihe abụọ ahụ [P1, P2].
  - Cited: electoral-act-2026:Section 131; electoral-act-2026:Section 125 · source in gold set: yes
- **[FAQ-014, en]** Is my vote secret?
  - Answer: Voting at an election shall be by open secret ballot [1]. Voting for Area Council elections shall also be by open-secret ballot [2].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 107 · source in gold set: yes
- **[FAQ-014, ha]** Shin zaɓina a asirce yake?
  - Answer: Zaɓe a karkashin wannan Dokar zaɓe ne ta hanyar sirrin buɗe ƙuri'a (open secret ballot) [1]. Duk wanda ya riga ya zaɓa, ba shi da buƙatar faɗar sunan wanda ya zaɓa a kowane tsarin shari'a [2].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 146 · source in gold set: yes
- **[FAQ-014, yo]** Ṣé àṣírí ni ìdibò mi?
  - Answer: Ìdibò wà ní ìṣírí [1]. Ẹnikẹ́ni tí ó ti ṣẹ́gbẹ̀ẹ́ ìdibò kò ní láti sọ ẹni tí ó dìbò fún nínú ìdájọ́ kankan [2]. Ẹ má ṣe fi àmì kan sí páàpà ìdibò tí yóò jẹ́ kí wọ́n mọ ẹni tí ẹ jẹ́ [3].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 146; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-014, ig]** Vootu m ọ bụ ihe nzuzo?
  - Answer: Nke a bụ ihe ị ga-amata gbasara nkwado nkwụrụ nkwụrụ n'otu n'otu: Nkwụrụ nkwụrụ n'otu n'otu ga-eme site n'iji akwụkwọ votu (ballot paper) [1]. Onye ọ bụla nọ n'ebe votu na-esi ezu bụ onye ga-enyere aka n'ịdali nkwụrụ nkwụrụ nke votu [2]. Onye ọ bụla nọ n'ebe votu na-esi ezu agaghị ekwu onye ọ bụla nọ n'akwụkwọ votu n'ihe gbasara ma ọ bụrụ na ọ votela ma ọ bụ ọ bụghị [2]. Onye ọ bụla votela n'okpuru iwu a agaghị eji ya eme ihe n'ụlọ ikpe iji mata onye ọ voturolu [3].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 126; electoral-act-2026:Section 146 · source in gold set: yes
- **[FAQ-016, en]** Where can I find official election information?
  - Answer: The Commission shall publish the list of Polling Units where multiple BVAS will be deployed through its official website [1]. This information is also made available through the Commission's State Offices and the Federal Capital Territory (FCT) Office, and the Commission's Local Government Area (LGA)/ Area Council Offices [1]. Additionally, the Commission shall publish reports on examinations and audits in two national newspapers and on the Commission's website [2].
  - Cited: inec-regulations-guidelines-2026:Page 13; electoral-act-2026:Section 90 · source in gold set: no
- **[FAQ-017, en]** Who is allowed to observe an election?
  - Answer: Accredited Polling Agents, Accredited Observers, and Media are categories of election personnel [1]. Other persons allowed access include Registered Voters at Polling Units, Designated INEC Officials on Election Duty, Approved and Designated Security Officials, and Accredited Journalists [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 36 · source in gold set: yes
- **[FAQ-017, ha]** Su wane ne aka yarje wa su sa ido a zaɓe?
  - Answer: Masu sa ido na zaɓe wadanda aka amince da su kuma suke sanye da tambarin masu sa ido da kwamishina ya bayar suna da damar: lura da tsarin rarraba kayan zaɓe, yadda ake zaɓe, rarraba kuri'u, tattara sakamako, da sanar da sakamako [1]. Suna iya nuna wa jami'in zaɓe kowane irin kuskure, amma ba su da damar shiga tsakani [1]. Suna kuma iya yin tambayoyi don samun ƙarin bayani inda ya zama dole [1].
  - Cited: inec-regulations-guidelines-2026:Page 37 · source in gold set: yes
- **[FAQ-017, yo]** Àwọn wo ni wọ́n gba láyè láti ṣọ́ ìdibò?
  - Answer: Àwọn òṣìṣẹ́ ìdìbò, àwọn òṣẹ́ ààbò, àwọn olùṣọ́ ìdìbò tí wọ́n ní ìwé ìdámọ̀, àwọn agbẹnusọ tí wọ́n ní ìwé ìdámọ̀, àti àwọn ẹlòmíràn tí ó bá rí i pé wọ́n ní ìdí tí ó tọ́ láti wọlé ni wọ́n gba láyè láti wọlé sí ibi ìdìbò [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-017, ig]** Ndị wo ka a kweere ka ha lebara vootu anya?
  - Answer: Ndị nwere ike ịbata n'ụlọ votu bụ ndị nwere ikike dịka Polling agents, ndị ọrụ ntụziaka nke ntuli bọt (Election Officials), ndị nche (Security Personnel), ndị na-echeta ihe na-eme ntuli bọt (Accredited Observers), ndị media, na ndị ọzọ nwere ihe dị mkpa ịbata n'ime ya [1]. Presiding Officer ga-ahụ na ndị nwere ikike a ka ọ na-enye ohere ịbata [1].
  - Cited: inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-018, ha]** Menene zai faru idan ina kan layi lokacin da aka rufe zaɓe?
  - Answer: Idan kana kan layi da ƙarfe 2:30pm, za a ba ka damar yin tantancewa da zaɓe [1]. Duk masu riga suna kan layi kafin ƙarfe 2:30pm za a ba su damar yin tantancewa da zaɓe [1].
  - Cited: inec-regulations-guidelines-2026:Page 11 · source in gold set: yes
- **[FAQ-018, yo]** Kí ni yóò ṣẹ́lẹ̀ tí mo bá wà lórí ìlà nígbà tí àkókò ìdibò bá tán?
  - Answer: Tí àkókò ìdibò bá tán, gbogbo ẹni tí wọ́n bá ti wà nínú ibùdó ìdibò nígbà náà ni wọn yóò gbà láti ṣẹ̀ṣe dìbò [1]. Àwọn ènìyàn tí kò bá wà nínú ibùdó ìdibò nígbà náà kò ní gbà wọlé mọ́ [1].
  - Cited: electoral-act-2026:Section 59 · source in gold set: yes
- **[FAQ-018, ig]** Gịnị ka ọ ga-eme ma ọ bụrụ na m nọ n'ahịrị mgbe ebe a na-atụ vootu mechiri?
  - Answer: Ọ bụrụ na ị nọ n'ahịrị mgbe a mechiri ntụgharị vootu n'elekere 2:30pm, a ga-enye gị ohere ịme accreditation na ịgbanye vootu [1].
  - Cited: inec-regulations-guidelines-2026:Page 11 · source in gold set: yes
- **[FAQ-019, yo]** Ṣé mo le yi fukọsilẹ mi pọ̀ sí ibi tuntun?
  - Answer: Bẹ́ẹ̀ ni, wọ́n lè fún ẹ ní kẹkẹ́ ìdìbò tuntun tí wọ́n sì gba kẹkẹ́ ìdìbò rẹ tẹ́lẹ̀ padà [1]. Wọ́n yóò sì fi orúkọ rẹ sí ibi ìdìbò tuntun tí wọ́n ti ṣetán fún ẹ [1].
  - Cited: electoral-act-2026:Section 13 · source in gold set: yes
