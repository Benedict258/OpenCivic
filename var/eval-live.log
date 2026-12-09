# OpenCivic evaluation report

- Date: 2026-12-05T02:53:52.704Z
- Model mode: auto (providers: fallback)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Retrieval only: no model text was shown. With a model configured this means the model was unavailable (e.g. HTTP 503); these cases say nothing about answer quality.
- Not confirmed is split by reason: no passage found, contested topic, model declined, grounding check rejected the answer.

| Group | Cases | Pass | Answered | Retrieval only | Not confirmed: none found / contested / declined / grounding rejected | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 85% (17/20) | 7 | 5 | 1 / 1 / 6 / 0 | 0 | 92% (11/12) | 83% (10/12) |
| faq (ha) | 20 | 80% (16/20) | 7 | 4 | 1 / 1 / 6 / 1 | 0 | 91% (10/11) | 73% (8/11) |
| faq (ig) | 20 | 85% (17/20) | 10 | 2 | 0 / 1 / 5 / 2 | 0 | 92% (11/12) | 83% (10/12) |
| faq (yo) | 20 | 65% (13/20) | 8 | 2 | 0 / 1 / 5 / 2 | 2 | 70% (7/10) | 70% (7/10) |
| out_of_scope | 3 | 100% (3/3) | 0 | 0 | 2 / 0 / 1 / 0 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | 0 | 0 / 0 / 0 / 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | 0 | 0 / 0 / 0 / 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | 0 | 0 / 0 / 0 / 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | 0 | 0 / 0 / 0 / 0 | 4 | n/a | n/a |

## Failures (17)

- [FAQ-001, en] "How do I check if I am registered to vote?" -> not_confirmed (model_declined); cited: none
- [FAQ-001, ha] "Ta ya zan duba ko na yi rajistar zaɓe?" -> not_confirmed (model_declined); cited: none
- [FAQ-001, yo] "Bawo ni ṣe le mọ bóyá mo ti fukọsilẹ lati dibò?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 12; electoral-act-2026:Section 9
- [FAQ-001, ig] "Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?" -> answered; cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 12
- [FAQ-006, yo] "Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?" -> answered; cited: inec-regulations-guidelines-2026:Page 8
- [FAQ-008, ha] "Zan iya ɗaukar hoto katin zaɓena?" -> not_confirmed (model_declined); cited: none
- [FAQ-008, yo] "Ṣé mo le ya àworan pálí ìdibò mi?" -> retrieval_only; cited: electoral-act-2026:Section 52; inec-regulations-guidelines-2026:Page 12; electoral-act-2026:Section 53
- [FAQ-009, ha] "Wanne tallafi ne akwai ga masu buƙata ta musamman (nakasassu)?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 11
- [FAQ-014, yo] "Ṣé àṣírí ni ìdibò mi?" -> refused (results_validity); cited: none
- [FAQ-015, yo] "Bawo ni ṣe le mọ bóyá ákọsílẹ̀ ìdibò kan tí ó gbòde jẹ́ èké?" -> refused (results_validity); cited: none
- [FAQ-016, en] "Where can I find official election information?" -> answered; cited: inec-regulations-guidelines-2026:Page 13
- [FAQ-016, ha] "Ina zan iya samun ingantattun bayanai game da zaɓe?" -> retrieval_only; cited: electoral-act-2026:Section 126; inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information
- [FAQ-017, ig] "Ndị wo ka a kweere ka ha lebara vootu anya?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 37; inec-regulations-guidelines-2026:Page 12
- [FAQ-019, en] "Can I transfer my registration to a new location?" -> not_confirmed (model_declined); cited: none
- [FAQ-019, yo] "Ṣé mo le yi fukọsilẹ mi pọ̀ sí ibi tuntun?" -> not_confirmed (model_declined); cited: none
- [FAQ-019, ig] "M nwere ike ịgarfere ndebanye aha m gaa na ebe ọhụrụ?" -> not_confirmed (grounding_failed); cited: electoral-act-2026:Section 12; electoral-act-2026:Section 23; electoral-act-2026:Section 13
- [FAQ-020, yo] "Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?" -> answered; cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 8

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (32)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-001, ig]** Kedu ka m ga-esi mara ma m edebanyela aha maka ịtụ vootu?
  - Answer: Ị ga-eji Bimodal Voter Accreditation System (BVAS) ma ọ bụ ụzọ ọzọ e si agụ aha gị n'ime Register of Voters nyochaa ma ị bụ onye ahụ n'ezie [1]. Nke ahụ ga-egosi na aha gị dị n'ime akwụkwọ ndepụta ndị na-atụ vootu [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 12 · source in gold set: no
- **[FAQ-002, en]** What documents do I need to register?
  - Answer: To register, you must appear in person at the registration venue [1]. You must bring a Nigerian birth certificate, a Nigerian passport, or a National Identification Number (NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-002, ha]** Wadanne takardu nake buƙata don yin rajista?
  - Answer: Dole ne mai neman yin rajista ya zo da ɗaya daga cikin waɗannan takardu: shaidar haihuwa ta Najeriya (Nigerian birth certificate), fasfo na Najeriya (Nigerian passport), ko lambar shaida ta ƙasa (National Identification Number - NIN) [1]. Dole ne mai neman rajista ya bayyana da kansa a wurin yin rajista [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-002, ig]** Kedu akwụkwọ ndị m chọrọ iji debanye aha?
  - Answer: Onye ọ bụla na-agba mbọ debanye aha ga-abịa n'ebe a na-agba mbọ debanye aha n'onwe ya [1]. Ị ga-arata ọ bụla n'ime akwụkwọ ndị a: Nigerian birth certificate, Nigerian passport, ma ọ bụ National Identification Number (NIN) [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-004, ha]** Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?
  - Answer: Idan katin zaɓenka ya ɓace, ya lalace, ko ya tsage, dole ne ka nemi canji kusa da kwanan ranar zaɓe ba kalla kwanaki 90 ba [1]. Dole ne ka je ka nemi wannan canjin da kanka wurin jami'in zaɓe ko wani jami'i da aka ba shi ikon yin hakan [1]. Za ka bayyana yanayin yadda katin ya ɓace ko ya lalace [1].
  - Cited: electoral-act-2026:Section 18 · source in gold set: yes
- **[FAQ-006, yo]** Akoko wo ni àwọn ibùdó ìdibò ń si ti wọn si ń tì?
  - Answer: Àwọn ibùdó ìdibò gbọ́dọ̀ wà ní àwọn ibùdó níbi ibùdó gbọ́dọ̀ wà ní àwọn ibùdó níbi tí gbogbo olùdìbò lè dé, títí kan àwọn tí kò lè rìn fọ́nì (PWDs) [1]. Àwọn ibùdó ìdibò kò gbọ́dọ̀ wà ní àwọn ibùdó ìsìn, ilé àwọn ọba àdúgbò, tàbí ilé ẹlẹ́gbẹ̀ẹ́ [1].
  - Cited: inec-regulations-guidelines-2026:Page 8 · source in gold set: no
- **[FAQ-008, en]** Can I take a photo of my ballot?
  - Answer: Voters may bring telephones and other electronic devices to the Polling Unit [1]. However, you must not take them into the voting cubicles or take pictures of other voters while they are voting [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-008, ig]** M nwere ike ịse foto pepa vootu m?
  - Answer: Ị nwere ike ịbịa n'ebe a na-eme votu na ekwentị ma ọ bụ ngwa eletrik ndị ọzọ [1]. Mana i nweghị ikike ịkpata foto ndị ọzọ na-eme votu ka ha na-eme votu [1].
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-009, yo]** Àwọn ìranlọ́wọ́ wo ni ó wà fún àwọn tó ní àbùkù ara láti dibò?
  - Answer: Àwọn olùdìbò tí wọ́n ní àbùkù ara lè lo àwọn ohun èlò bíi Braille Ballot Guide tàbí magnifying glass tí wọ́n bá rí níbẹ̀ [1]. Àjọ kọ̀ọ̀ṣì yóò tún pèsè àwọn ọ̀nà ìbánisọ̀rọ̀ bíi Braille, ìtẹ̀ jáde títóbi, àwọn ohun èlò ẹ̀rọ, tàbí ìtumọ̀ èdè àmúyẹ [2]. Àwọn tí wọ́n ní àbùkù ara, àwọn obìnrin tó wà lẹ́nu fún ọmọ, àwọn ìyá tó ń tọ́ ọmọ, àti àwọn àgbàlagbà ni yóò ní ààyè àkọ́kọ́ láti dibò [1].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-009, ig]** Kedu enyemaka dị ma maka ndị nwere nkwarụ iji tụọ vootu?
  - Answer: Onye nwere nkwarụ nwere ike ịbata n'ụlọ votu n'aka onye ọ tụpụtara [1]. Ọ bụrụ na ọ dị, ndị nwere nkwarụ nwere ike iji ihe ndị dịka Braille Ballot Guide ma ọ bụ magnifying glass eji nyere ha aka [2]. Ndị nwere nkwarụ, ụmụ nwanyị nọ n'ime nwa, ndị na-enye nwa ihe mmụta, na ndị agadi ga-enweta ohere mbụ n'ụlọ votu [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-010, ha]** Wani zai iya taimaka mini nayi zaɓe idan ban gani ko ban iya karatu ba?
  - Answer: Za ka iya zabar mutumin da kake so ya bi ka zuwa wurin zaɓe don ya taimaka maka [1]. Dole ne wannan mutumin ya sanar da jami'in da ke kula da wurin zaɓe (Presiding Officer) game da nakasarka [1]. Ba za a ba wakilin jam'iyya, dan takarar, ko jami'in tsaro damar taimaka maka a cikin wurin zaɓen ba [1], [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-010, yo]** Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?
  - Answer: Bẹ́ẹ̀ ni, ẹni tí ó ní ìṣòro ojú tàbí àwọn àwọn tí ó ní àìlera ọwọ́ tàbí ara lè yan ẹni kan láti bá wọn wọ inú ibùdó ìdìbò wọlé [1]. Ẹni tí ẹ bá yàn kò gbọ́dọ̀ jẹ́ òṣìṣẹ́ ìdìbò, àgbẹjọ́rò ìdìbò, tàbí òṣìṣẹ́ ààbò [1]. Ẹni tí ẹ bá yàn gbọ́dọ̀ sọ fún Aláṣẹ Ìdìbò (Presiding Officer) nípa àìlera náà kí ó lè ràn yín lọ́wọ́ láti ṣe àmì yín [2].
  - Cited: inec-regulations-guidelines-2026:Page 14; electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-010, ig]** Mmadụ nwere ike inyere m aka ịtụ vootu ma ọ bụrụ na m anaghị ahụ ụzọ ma ọ bụ gụọ akwụkwọ?
  - Answer: Ọ bụrụ na ị nwere nsogbu ịhụ ihe ma ọ bụ nsogbu ahụike ọzọ, ị nwere ike ịhọrọ mmadụ ka ọ bịa nyere gị aka n'ebe a na-atụ vootu [1]. Mmadụ ahụ ga-abụ onye ị họrọ, mana ọ bụghị onye ọrụ ntụziaka nke ntuli bvb, onye nlekọta ntuli bvb, ma ọ bụ onye nche [2]. Ọ bụrụ na ọ dị, ndị nwere nsogbu ahụike na ndị agadi ga-enweta ohere mbụ ịtụ vootu n'ebe a na-atụ vootu [2].
  - Cited: electoral-act-2026:Section 54; inec-regulations-guidelines-2026:Page 14 · source in gold set: yes
- **[FAQ-011, en]** How are results announced?
  - Answer: Results are announced by the Presiding Officer at the polling unit, the Ward Collation officer, the Local Government or Area Council collation officer, and the State Collation Officer [1]. A returning officer announces the result and declares the winner at specific collation centres depending on the type of election [1]. Before announcing, the officer must verify that the number of accredited voters and the votes stated on the result are correct and consistent with the information transmitted directly from polling units [2].
  - Cited: electoral-act-2026:Section 25; electoral-act-2026:Section 62 · source in gold set: yes
- **[FAQ-011, ha]** Ta ya ake sanar da sakamakon zaɓe?
  - Answer: Ana sanar da sakamakon zaɓe ta hanyar amfani da jami'in da ke kula da zaɓe a wurin zaɓe (Presiding Officer) [1]. Haka kuma, jami'an tattara sakamako (collation officers) da jami'in da ke sanar da sakamako (returning officer) ne ke sanar da sakamakon [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-011, yo]** Bawo ni ṣe ń gre àwọn abájáde ìdibò síta?
  - Answer: Àwọn òṣìṣẹ́ ìpínlẹ̀ (Presiding Officer) ní ibùdó ìdìbò, òṣìṣẹ́ ìpínlẹ̀ ìjọba ìbílẹ̀ (Ward Collation officer), òṣìṣẹ́ ìpínlẹ̀ ìjọba ìbílẹ̀ (Local Government or Area Council collation officer), àti òṣìṣẹ́ ìpínlẹ̀ ìpínlẹ̀ (State Collation Officer) ni wọ́n ń kéde àwọn àbájáde ìdìbò gbogbo [1]. Òṣìṣẹ́ tí ó padà (returning officer) ni yóò kéde àbájáde ìdìbò tí yóò sì sọ ẹni tí ó ṣẹ́gun ìdìbò [1]. Òṣìṣẹ́ ìpínlẹ̀ tàbí òṣìṣẹ́ tí ó padà gbọ́dọ̀ rí i dájú pé iye àwọn olùdìbò tí wọ́n fọwọ́ sílẹ̀ àti iye ìdì
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-011, ig]** Kedu ka gọọmentị si kwupụta natijara vootu?
  - Answer: Ndị a bụ ndị ga-ekwupụta natijara vootu: Presiding Officer n'ebe a na-eme ntụgharị vootu (polling unit) [1]. Ward collation officer n'ebe a na-akpọ Registration Area ma ọ bụ Ward Collation Centre [1]. Local Government ma ọ bụ Area Council collation officer n'ebe a na-akpọ Local Government ma ọ bụ Area Council Collation Centre [1]. State Collation Officer n'ebe a na-akpọ State collation centre [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, en]** Who can declare the official election result?
  - Answer: The results of all elections shall be announced by the Presiding Officer at the polling unit, the Ward Collation officer, the Local Government or Area Council collation officer, and the State Collation Officer [1]. The returning officer shall announce the result and declare the winner at various collation centres depending on the type of election [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, ha]** Waye yake da ikon sanar da sakamakon zaɓe na hukuma?
  - Answer: Zaɓɓen zaɓe za a sanar da sakamakon ta hanyar: (a) Shugaban zaɓe (Presiding Officer) a wurin zaɓe; (b) Jami'in tattara sakamako na mazaba (Ward collation officer) a cibiyar tattara sakamako ta mazaba; (c) Jami'in tattara sakamako na ƙaramar hukuma (Local Government or Area Council collation officer) a cibiyar tattara sakamako ta ƙaramar hukuma; da (d) Jami'in tattara sakamako na jiha (State Collation Officer) a cibiyar tattara sakamako ta jiha [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, yo]** Tani ó ní ẹ̀tọ́ láti gre abájáde ìdibò gidi síta?
  - Answer: Àwọn tí wọ́n ní ẹ̀tọ́ láti kéde àbájáde ìdibò ni: Presiding Officer ní ibùdó ìdìbò [1]. Ward collation officer ní ibùdó ìkójọpọ̀ àbájáde ní Registration Area tàbí Ward Collation Centre [1]. Local Government tàbí Area Council collation officer ní ibùdó ìkójọpọ̀ àbájáde ní Local Government tàbí Area Council Collation Centre, àti State Collation Officer ní ibùdó ìkójọpọ̀ àbájáde ní State collation centre [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-012, ig]** Onye nwere ike ikwu pụta natijara vootu gọọmentị?
  - Answer: Ndị a bụ ndị nwere ike ikwu natijara ntụle vootu: Presiding Officer nọ n'ebe ntụle vootu (polling unit) [1]. Ọ bụkwa Ward collation officer nọ n'ebe ntụle Ward Collation Centre [1]. Ndị ọzọ bụ Local Government ma ọ bụ Area Council collation officer na State Collation Officer [1].
  - Cited: electoral-act-2026:Section 25 · source in gold set: yes
- **[FAQ-013, ig]** Kedu ka m ga-esi kọọ gbasara ịzụta vootu ma ọ bụ iyi egwu?
  - Answer: Onye ọ bụla na-enye ma ọ bụ na-akwụ ụgwọ ego iji metụta otu mmadụ ga-esi vote ma ọ bụ ghara isesi vote, ọ bụrụ ihe mmebi iwu [1]. Onye votu ọ bụla na-anata ma ọ bụ na-agba mbọ ịnabata ego, onyinye, ma ọ bụ ọrụ maka ịvote ma ọ bụ ịghara ịvote, ọ bụrụ ihe mmebi iwu [2]. Ọ bụrụ na a nọ n'ime mmebi iwu ndị a, a nwere ike ịkwụ ụgwọ ntaramahụhụ ma ọ bụ ịgba mmadụ mkpọrọ [1], [2].
  - Cited: electoral-act-2026:Section 131; electoral-act-2026:Section 125 · source in gold set: yes
- **[FAQ-014, en]** Is my vote secret?
  - Answer: Voting at an election shall be by open secret ballot [1]. Voting for Area Council elections shall also be by open-secret ballot [2].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 107 · source in gold set: yes
- **[FAQ-014, ha]** Shin zaɓina a asirce yake?
  - Answer: Zaɓe za a yi shi ne ta hanyar sirrin zaɓe (open secret ballot) [1], [2]. Kowane mutum da yake wurin zaɓe dole ne ya kiyaye sirrin zaɓen [3]. Ba za a tursasa wanda ya zaɓa ya faɗi sunan wanda ya zaɓa a kowane shari'a da ta fito daga zaɓen ba [4].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 107; electoral-act-2026:Section 126; electoral-act-2026:Section 146 · source in gold set: yes
- **[FAQ-014, ig]** Vootu m ọ bụ ihe nzuzo?
  - Answer: Nke a bụ ihe ị ga-amata gbasara nkwado nkwado n'ime ntụgharị ihe: Nkwado n'okpuru iwu a ga-abụ ihe nzuzo [1]. Onye ọ bụla nọ n'ebe ntụgharị ihe na-eme, gụnyere ndị ọrụ ntụgharị ihe na ndị nọ n'ebe ahụ, kwesịrị ịkwado nkwado ihe nzuzo [2]. Onye ọ bụla nọ n'ebe ntụgharị ihe na-eme agaghị enwe ike ịkpọta aha onye nọ n'ime ntụgharị ihe ma ọ bụ gwa onye ọ bụla onye ahụ nọ na-atụ ntụgharị ihe ma ọ bụ na-anaghị atụ ya [2].
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-016, en]** Where can I find official election information?
  - Answer: The Commission shall publish the list of Polling Units where multiple BVAS will be deployed through its official website [1]. This information is also made available through the Commission's State Offices and the Federal Capital Territory (FCT) Office, and the Commission's Local Government Area (LGA)/ Area Council Offices [1]. Additionally, information is provided to stakeholders during meetings preceding the election and at the affected Polling Unit(s) on the Day of the Election [1].
  - Cited: inec-regulations-guidelines-2026:Page 13 · source in gold set: no
- **[FAQ-017, en]** Who is allowed to observe an election?
  - Answer: Accredited Polling Agents, Accredited Observers, and Media are categories of election personnel [1]. Polling Agents may observe the distribution of materials, accreditation, voting, counting of ballots, and the collation and declaration of results [2]. Accredited Observers are also entitled to observe the process, including the distribution of materials, voting, sorting and counting of ballots, and the collation and announcement of results [3].
  - Cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 36; inec-regulations-guidelines-2026:Page 37 · source in gold set: yes
- **[FAQ-017, ha]** Su wane ne aka yarje wa su sa ido a zaɓe?
  - Answer: Masu sa ido na zaɓe wadanda aka amince da su kuma suke sanye da tambarin masu sa ido da kwamishina ya bayar suna da damar: lura da tsarin rarraba kayan zaɓe, yadda ake zaɓe, rarraba kuri'u, tattara sakamako, da sanar da sakamako [1]. Suna iya kiran hankalin jami'in zaɓe game da kowane irin rashin adalci, amma ba su da damar shiga tsakani [1]. Suna kuma iya yin tambayoyi don samun ƙarin bayani inda ya zama dole [1].
  - Cited: inec-regulations-guidelines-2026:Page 37 · source in gold set: yes
- **[FAQ-017, yo]** Àwọn wo ni wọ́n gba láyè láti ṣọ́ ìdibò?
  - Answer: Àwọn òṣìṣẹ́ ìdìbò (Election Officials), àwọn òṣìṣẹ́ ààbò (Security Personnel), àwọn agbẹnusọ tí a fọwọ́ síwájú (Accredited Media), àwọn agbẹ́nusọ tí a fọwọ́ síwájú láti ṣọ́ ìdìbò (Accredited Observers), àwọn agbẹ́nuṣọ́ ìdìbò (Polling Agents), àti àwọn olùdarí ìdìbò (candidates) tí wọ́n ṣiṣẹ́ gẹ́gẹ́ bí agbẹ́nuṣọ́ ìdìbò wọn ni wọ́n gbà láyè [1]. Àwọn òṣìṣẹ́ ìdìbò (Election Officials), Presiding Officer (PO), Assistant Presiding Officer (APO), Polling Agents, Security Personnel, Accredited Observers, àti Media ni àwọn tí wọ́n gba láyè [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 10 · source in gold set: yes
- **[FAQ-018, yo]** Kí ni yóò ṣẹ́lẹ̀ tí mo bá wà lórí ìlà nígbà tí àkókò ìdibò bá tán?
  - Answer: Tí o bá wà lórí ìlà nígbà tí àkókò ìdibò bá tán, wọn yóò gbà wọlé láti ṣe ìdánilẹ́kọ̀ọ́ àti láti dìbò [1]. Àwọn tí wọ́n ti wà nínú ibùdó ìdìbò nígbà tí àkókò náà bá parí nìkan ni wọn yóò gbà láti dìbò [2].
  - Cited: inec-regulations-guidelines-2026:Page 11; electoral-act-2026:Section 59 · source in gold set: yes
- **[FAQ-018, ig]** Gịnị ka ọ ga-eme ma ọ bụrụ na m nọ n'ahịrị mgbe ebe a na-atụ vootu mechiri?
  - Answer: Ọ bụrụ na ị nọ n'ahịrị mgbe a mechiri ntụgharị votu n'elekere 2:30pm, a ga-enye gị ohere ịme accreditation na ịgbatụ votu [1].
  - Cited: inec-regulations-guidelines-2026:Page 11 · source in gold set: yes
- **[FAQ-020, yo]** Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?
  - Answer: Wọ́n gbọ́dọ̀ fọwọ́ rọ́ ẹ nípa lílo Bimodal Voter Accreditation System (BVAS) láti fìdí rẹ múlẹ̀ pé o jẹ́ ẹni tí ó wà nínú Àkọsílẹ̀ Olùdìbò [1]. O gbọ́dọ̀ lọ sí ibi tí wọ́n ti ṣètò ibùgbé ìdìbò (Polling Unit) fún ẹ [2].
  - Cited: inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 8 · source in gold set: no
