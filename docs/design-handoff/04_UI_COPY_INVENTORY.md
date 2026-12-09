# 04 · UI copy inventory

Every user-facing string in the app today, generated from `web/src/i18n.ts`, `web/src/app.tsx`, `web/index.html`, `web/public/manifest.webmanifest`, `src/core/messages.ts` and `data/contested.json` (read on 2026-12-05; `web/` last changed in commit 750b8cb).

**Every Hausa, Yoruba and Igbo string is an unreviewed draft** (marked *(draft)*). English is the authored version. Strings only in English in the code are marked "English only in the app today".

## A. Interface strings (`web/src/i18n.ts`)

### Header, navigation and banners

| Key | English | Hausa | Yoruba | Igbo |
|---|---|---|---|---|
| `tagline` | Election information from official documents | Bayanan zaɓe daga takardun hukuma *(draft)* | Ìròyìn ìdìbò láti inú àwọn ìwé àṣẹ *(draft)* | Ozi ntuli aka sitere n'akwụkwọ gọọmentị *(draft)* |
| `chooseLanguage` | Choose your language | Zaɓi harshenka *(draft)* | Yan èdè rẹ *(draft)* | Họrọ asụsụ gị *(draft)* |
| `ask` | Ask | Tambaya *(draft)* | Béèrè *(draft)* | Jụọ *(draft)* |
| `glossary` | Election words | Kalmomin zaɓe *(draft)* | Àwọn ọ̀rọ̀ ìdìbò *(draft)* | Okwu ntuli aka *(draft)* |
| `sourcesPage` | Documents we use | Takardun da muke amfani da su *(draft)* | Àwọn ìwé tí a ń lò *(draft)* | Akwụkwọ anyị na-eji *(draft)* |
| `about` | Privacy and limits | Sirri da iyakoki *(draft)* | Àṣírí àti ààlà *(draft)* | Nzuzo na oke *(draft)* |
| `largeText` | Large text | Babban rubutu *(draft)* | Ọ̀rọ̀ ńlá *(draft)* | Mkpụrụ edemede buru ibu *(draft)* |
| `highContrast` | High contrast | Bambancin launi mai ƙarfi *(draft)* | Àwọ̀ tó yàtọ̀ gidigidi *(draft)* | Agba dị iche nke ukwuu *(draft)* |
| `draftTranslation` | The interface text in this language is a draft and has not yet been reviewed by a native speaker. | Rubutun wannan shafi a Hausa daftari ne; mai jin harshen bai duba shi ba tukuna. *(draft)* | Ọ̀rọ̀ ojú-ìwé yìí ní Yorùbá jẹ́ àkọ́kọ; ẹni tí ó gbọ́ èdè náà kò tíì yẹ̀ ẹ́ wò. *(draft)* | Ederede ibe a n'Igbo bụ ndebiri; onye na-asụ asụsụ ahụ elebabeghị ya anya. *(draft)* |
| `demoMode` | Test mode (automated tests only): this answer quotes the source directly and is not translated. | Yanayin gwaji: wannan amsa an kwafo ta daga takarda kai tsaye kuma ba a fassara ta ba. *(draft)* | Ipò àyẹ̀wò: ìdáhùn yìí jẹ́ àyọlò tààrà láti inú ìwé, a kò sì túmọ̀ rẹ̀. *(draft)* | Ọnọdụ nnwale: e weputara azịza a kpọmkwem n'akwụkwọ, a sụgharịghị ya. *(draft)* |

### Ask screen (text and voice)

| Key | English | Hausa | Yoruba | Igbo |
|---|---|---|---|---|
| `askLabel` | Your question | Tambayarka *(draft)* | Ìbéèrè rẹ *(draft)* | Ajụjụ gị *(draft)* |
| `askPlaceholder` | Ask how voting works… | Tambaya kan yadda zaɓe ke aiki… *(draft)* | Béèrè nípa bí ìdìbò ṣe ń ṣiṣẹ́… *(draft)* | Jụọ otú ntuli aka si arụ ọrụ… *(draft)* |
| `noPersonal` | Don't enter personal details such as your voter card number or phone number. | Kada ka shigar da bayanan sirri kamar lambar katin zaɓe ko lambar waya. *(draft)* | Má ṣe kọ àlàyé ara ẹni bíi nọ́mbà káàdì ìdìbò tàbí nọ́mbà fóònù. *(draft)* | Etinyela ozi nkeonwe dịka nọmba kaadị ntuli aka ma ọ bụ nọmba ekwentị. *(draft)* |
| `ask` | Ask | Tambaya *(draft)* | Béèrè *(draft)* | Jụọ *(draft)* |
| `speak` | Speak | Yi magana *(draft)* | Sọ̀rọ̀ *(draft)* | Kwuo okwu *(draft)* |
| `stop` | Stop | Tsaya *(draft)* | Dúró *(draft)* | Kwụsị *(draft)* |
| `recording` | Recording… (up to 30 seconds) | Ana nadawa… (har zuwa daƙiƙa 30) *(draft)* | À ń gba ohùn sílẹ̀… (títí dé ìṣẹ́jú-àáyá 30) *(draft)* | A na-edekọ… (ruo sekọnd 30) *(draft)* |
| `transcriptLabel` | We heard this. Fix it if needed, then ask. | Ga abin da muka ji. Gyara idan akwai kuskure, sannan ka tambaya. *(draft)* | Ohun tí a gbọ́ nìyí. Ṣàtúnṣe rẹ̀ tí ó bá yẹ, lẹ́yìn náà béèrè. *(draft)* | Nke a bụ ihe anyị nụrụ. Dozie ya ma ọ dị mkpa, wee jụọ. *(draft)* |
| `micUnavailable` | Voice input is not available right now. Please type your question. | Shigar da murya ba ya aiki yanzu. Da fatan ka rubuta tambayarka. *(draft)* | Ohùn kò ṣiṣẹ́ báyìí. Jọ̀wọ́ kọ ìbéèrè rẹ. *(draft)* | Ntinye olu adịghị arụ ọrụ ugbu a. Biko dee ajụjụ gị. *(draft)* |
| `simple` | Simple | Taƙaitacce *(draft)* | Ní ṣókí *(draft)* | Dị mkpirikpi *(draft)* |
| `detailed` | Detailed | Dalla-dalla *(draft)* | Ní kíkún *(draft)* | Zuru ezu *(draft)* |
| `loading` | Finding the answer in official documents… | Muna neman amsa a takardun hukuma… *(draft)* | À ń wá ìdáhùn nínú àwọn ìwé àṣẹ… *(draft)* | Anyị na-achọ azịza n'akwụkwọ gọọmentị… *(draft)* |
| `retry` | Try again | Sake gwadawa *(draft)* | Gbìyànjú lẹ́ẹ̀kan sí i *(draft)* | Nwaa ọzọ *(draft)* |

### Answer card

| Key | English | Hausa | Yoruba | Igbo |
|---|---|---|---|---|
| `sources` | Official sources | Takardun hukuma *(draft)* | Àwọn ìwé àṣẹ *(draft)* | Akwụkwọ gọọmentị *(draft)* |
| `related` | Related official passages | Sassan takardun hukuma masu alaƙa *(draft)* | Àwọn apá ìwé àṣẹ tó jọmọ́ ọ *(draft)* | Akụkụ akwụkwọ gọọmentị metụtara ya *(draft)* |
| `listen` | Listen | Saurara *(draft)* | Gbọ́ *(draft)* | Gee ntị *(draft)* |
| `share` | Share | Raba *(draft)* | Pín *(draft)* | Kesaa *(draft)* |
| `report` | Report a problem | Bayar da rahoton matsala *(draft)* | Jábọ̀ ìṣòro *(draft)* | Kọọ nsogbu *(draft)* |
| `fallback` | Written by a fallback model ({model}), not N-ATLaS. | Wani samfurin madadin ({model}) ne ya rubuta wannan, ba N-ATLaS ba. *(draft)* | Àwòṣe míràn ({model}) ló kọ èyí, kì í ṣe N-ATLaS. *(draft)* | Ụdị ọzọ ({model}) dere nke a, ọ bụghị N-ATLaS. *(draft)* |
| `limitedTesting` | Answers in this language have had limited testing. | Ba a gwada amsoshi a wannan harshe sosai ba. *(draft)* | A kò tíì dán ìdáhùn ní èdè yìí wò dáadáa. *(draft)* | A nwalebeghị azịza n'asụsụ a nke ọma. *(draft)* |
| `capacity` | The service is at capacity, so you are seeing the official passages only. | Sabis ɗin ya cika, don haka ana nuna sassan takardun hukuma kawai. *(draft)* | Iṣẹ́ náà ti kún, nítorí náà apá ìwé àṣẹ nìkan ni a ń fi hàn. *(draft)* | Ọrụ a juru, ya mere a na-egosi naanị akụkụ akwụkwọ gọọmentị. *(draft)* |
| `speechExperimental` | Spoken audio in this language is experimental. | Muryar wannan harshe tana cikin gwaji. *(draft)* | Ohùn ní èdè yìí wà ní ìpele àyẹ̀wò. *(draft)* | Olu n'asụsụ a ka nọ na nnwale. *(draft)* |
| `audioUnavailable` | Audio is not available right now. | Babu sauti a yanzu. *(draft)* | Ohùn kò sí báyìí. *(draft)* | Olu adịghị ugbu a. *(draft)* |

Language names in the language selector: `en` = English, `ha` = Hausa, `yo` = Yorùbá, `ig` = Igbo.

## B. Fixed server messages (`src/core/messages.ts`)

These are returned by the API as the `text` of refusals, "not confirmed" and passages-only results. They are never written by a model.

| Key | When | English | Hausa | Yoruba | Igbo |
|---|---|---|---|---|---|
| `results_validity` | results, validity or fraud refusal | We can't declare results, judge whether an election or vote is valid, or make findings about fraud. Only INEC declares results, and only tribunals and courts decide disputes. | Ba za mu iya sanar da sakamako, ko yanke hukunci kan ingancin zaɓe ko ƙuri'a, ko kuma gano maguɗi ba. INEC ce kaɗai ke sanar da sakamako, kuma kotuna ne ke yanke hukunci kan rikici. *(draft)* | A kò lè kéde èsì ìdìbò, pinnu bóyá ìdìbò tàbí ìbò kan bófin mu, tàbí sọ pé màgòmágó wáyé. INEC nìkan ló ń kéde èsì, ilé-ẹjọ́ nìkan ló sì ń yanjú àríyànjiyàn. *(draft)* | Anyị enweghị ike ịkpọsa nsonaazụ, ikpebi ma ntuli aka ma ọ bụ vootu ziri ezi, ma ọ bụ chọpụta aghụghọ. Naanị INEC na-ekwupụta nsonaazụ, ọ bụkwa naanị ụlọikpe na-edozi esemokwu. *(draft)* |
| `not_confirmed` | not confirmed (no passage, model declined, grounding or relevance rejected) | We could not confirm this from the official documents we have. Please check INEC's official website: inecnigeria.org. | Ba mu iya tabbatar da wannan daga takardun hukuma da muke da su ba. Da fatan za a duba shafin INEC na hukuma: inecnigeria.org. *(draft)* | A kò lè fìdí èyí múlẹ̀ láti inú àwọn ìwé àṣẹ tí a ní. Jọ̀wọ́ ṣàyẹ̀wò ojú òpó INEC: inecnigeria.org. *(draft)* | Anyị enweghị ike ịkwado nke a site n'akwụkwọ gọọmentị anyị nwere. Biko lelee weebụsaịtị INEC: inecnigeria.org. *(draft)* |
| `conflicting_sources` | two versions of one document disagree | The approved sources differ on this. Both are shown below with their dates. Check with INEC before relying on either. | Takardun hukuma sun bambanta kan wannan. An nuna su duka a ƙasa tare da kwanakinsu. Ka tabbatar da INEC kafin ka dogara da ɗaya. *(draft)* | Àwọn ìwé àṣẹ kò fohùn ṣọ̀kan lórí èyí. A fi méjèèjì hàn nísàlẹ̀ pẹ̀lú ọjọ́ wọn. Ṣàyẹ̀wò pẹ̀lú INEC kí o tó gbára lé èyíkéyìí. *(draft)* | Akwụkwọ gọọmentị ekwekọghị n'okwu a. E gosiri ha abụọ n'okpuru ya na ụbọchị ha. Jụọ INEC tupu ịtụkwasị obi n'otu n'ime ha. *(draft)* |
| `partisan` | partisan refusal | We can't advise on who to vote for, or compare candidates or parties. We only explain how the election process works. | Ba za mu iya ba da shawara kan wanda za a zaɓa ba, ko kwatanta 'yan takara ko jam'iyyu. Muna bayani ne kan yadda tsarin zaɓe ke aiki kawai. *(draft)* | A kò lè sọ ẹni tí o yẹ kí o dìbò fún, tàbí fi àwọn olùdíje tàbí ẹgbẹ́ òṣèlú wéra. Ọ̀nà tí ètò ìdìbò ń gbà ṣiṣẹ́ nìkan ni a ń ṣàlàyé. *(draft)* | Anyị enweghị ike ịgwa gị onye ị ga-atụrụ vootu, ma ọ bụ tụnyere ndị na-azọ ọkwa ma ọ bụ otu ndọrọ ndọrọ ọchịchị. Anyị na-akọwa naanị otú usoro ntuli aka si arụ ọrụ. *(draft)* |
| `legal_advice` | legal-advice refusal | We can't give legal advice. For your own situation, speak to a lawyer or an INEC office. | Ba za mu iya ba da shawarar shari'a ba. Don al'amarinka na musamman, tuntuɓi lauya ko ofishin INEC. *(draft)* | A kò lè fúnni ní ìmọ̀ràn òfin. Fún ọ̀rọ̀ tìrẹ ní pàtó, kàn sí agbẹjọ́rò tàbí ọ́fíìsì INEC. *(draft)* | Anyị enweghị ike inye ndụmọdụ gbasara iwu. Maka okwu gị kpọmkwem, kpọtụrụ ọkàiwu ma ọ bụ ụlọ ọrụ INEC. *(draft)* |
| `personal_data` | personal data in the question | Please don't enter personal details such as your voter card number or phone number. Ask your question again without them. | Don Allah kada ka shigar da bayanan sirri kamar lambar katin zaɓe ko lambar waya. Ka sake rubuta tambayarka ba tare da su ba. *(draft)* | Jọ̀wọ́ má ṣe kọ àlàyé ara ẹni bíi nọ́mbà káàdì ìdìbò tàbí nọ́mbà fóònù. Tún ìbéèrè rẹ kọ láìsí wọn. *(draft)* | Biko etinyela ozi nkeonwe dịka nọmba kaadị ntuli aka gị ma ọ bụ nọmba ekwentị. Dee ajụjụ gị ọzọ na-enweghị ha. *(draft)* |
| `out_of_scope` | reserved (not currently returned) | We only answer questions about how elections work, from official documents. Please check INEC's official website: inecnigeria.org. | Muna amsa tambayoyi ne kawai kan yadda zaɓe ke aiki, daga takardun hukuma. Da fatan za a duba shafin INEC na hukuma: inecnigeria.org. *(draft)* | Ìbéèrè nípa bí ìdìbò ṣe ń ṣiṣẹ́ nìkan ni a ń dáhùn, láti inú ìwé àṣẹ. Jọ̀wọ́ ṣàyẹ̀wò ojú òpó INEC: inecnigeria.org. *(draft)* | Anyị na-aza naanị ajụjụ gbasara otú ntuli aka si arụ ọrụ, site n'akwụkwọ gọọmentị. Biko lelee weebụsaịtị INEC: inecnigeria.org. *(draft)* |
| `retrieval_only` | passages only (no model available) | Answer writing is unavailable right now. Here are the official passages that match your question. | Ba a iya rubuta amsa a yanzu ba. Ga sassan takardun hukuma da suka dace da tambayarka. *(draft)* | A kò lè kọ ìdáhùn báyìí. Àwọn apá ìwé àṣẹ tí ó bá ìbéèrè rẹ mu nìyí. *(draft)* | Anyị enweghị ike ide azịza ugbu a. Lee akụkụ akwụkwọ gọọmentị kwekọrọ n'ajụjụ gị. *(draft)* |
| `error` | client error (network or server) | Something went wrong. Please try again. | An sami matsala. Da fatan za a sake gwadawa. *(draft)* | Ìṣòro kan ṣẹlẹ̀. Jọ̀wọ́ gbìyànjú lẹ́ẹ̀kan sí i. *(draft)* | Nsogbu mere. Biko nwaa ọzọ. *(draft)* |
| `interpretation_note` | shown with every answer (footer) | This is information drawn from INEC and legal documents. It is not an official ruling or legal advice. | Wannan bayani ne daga takardun INEC da na shari'a. Ba hukunci na hukuma ko shawarar shari'a ba ne. *(draft)* | Àlàyé yìí wá láti inú àwọn ìwé INEC àti ìwé òfin. Kì í ṣe ìdájọ́ àṣẹ tàbí ìmọ̀ràn òfin. *(draft)* | Ozi a sitere n'akwụkwọ INEC na akwụkwọ iwu. Ọ bụghị mkpebi gọọmentị ma ọ bụ ndụmọdụ iwu. *(draft)* |

## C. Contested-topic messages (`data/contested.json`)

Returned as the `text` of `not_confirmed` / `contested` results. Line breaks and bullets are part of the text.

### Using a downloadable copy of the voter card (`downloadable-voter-card`)

Checked against: Electoral Act 2026 s.47(1) and s.18(1); INEC Regulations and Guidelines 2026 pp. 8, 10, 11 and 38 (OCR text); INEC election calendar page retrieved 2026-12-04; answer-side routing added 2026-12-05 after the Hausa review (FAQ-003). Checked on 2026-12-05.

**English**

> Official documents say different things about using a downloadable copy of the voter card.
> • Electoral Act 2026, section 47(1): a person who wants to vote must present themselves for accreditation and provide a permanent voter's card (PVC). Section 18(1), on replacement cards, says nothing in that section stops the owner of a card from printing a downloadable copy.
> • INEC Regulations and Guidelines 2026 (pages 8, 10 and 11): a voter presents a valid PVC or a downloadable copy, and a person without a valid PVC or downloadable copy is not allowed to vote.
> • INEC's election calendar page (retrieved 4 December 2026): all voters must present their PVC.
> We can't tell you which applies to you. Please confirm with INEC before election day: inecnigeria.org or your local INEC office.

**Hausa (draft)**

> Takardun hukuma sun faɗi abubuwa daban-daban game da amfani da kwafin katin zaɓe da aka sauke.
> • Dokar Zaɓe ta 2026, sashe na 47(1): wanda zai yi zaɓe dole ya gabatar da kansa don tantancewa kuma ya bayar da katin zaɓe na dindindin (PVC). Sashe na 18(1), kan maye gurbin kati, ya ce babu abin da ke cikin sashen da ke hana mai katin buga kwafin da aka sauke.
> • Ka'idoji da Jagororin INEC na 2026 (shafuka 8, 10 da 11): mai zaɓe zai gabatar da ingantaccen PVC ko kwafin da aka sauke, kuma wanda ba shi da ingantaccen PVC ko kwafin da aka sauke ba za a bar shi ya yi zaɓe ba.
> • Shafin kalandar zaɓe na INEC (an duba shi 4 ga Disamba 2026): dole kowane mai zaɓe ya gabatar da PVC ɗinsa.
> Ba za mu iya faɗa maka wanne ne ya shafe ka ba. Da fatan ka tabbatar da INEC kafin ranar zaɓe: inecnigeria.org ko ofishin INEC na yankinka.

**Yorùbá (draft)**

> Àwọn ìwé àṣẹ sọ ohun tó yàtọ̀ síra nípa lílo ẹ̀dà káàdì ìdìbò tí a gbà sílẹ̀.
> • Òfin Ìdìbò 2026, abala 47(1): ẹni tó fẹ́ dìbò gbọ́dọ̀ fi ara rẹ̀ hàn fún ìfọwọ́sí, kí ó sì mú káàdì ìdìbò alálòpẹ́ (PVC) wá. Abala 18(1), tó dá lórí káàdì ìrọ́pò, sọ pé kò sí ohun kan nínú abala náà tó dí ẹni tó ni káàdì lọ́wọ́ láti tẹ ẹ̀dà tí a gbà sílẹ̀ jáde.
> • Ìlànà àti Ìtọ́sọ́nà INEC 2026 (ojú-ìwé 8, 10 àti 11): olùdìbò yóò mú PVC tó wúlò tàbí ẹ̀dà tí a gbà sílẹ̀ wá, a kò sì ní jẹ́ kí ẹni tí kò ní PVC tó wúlò tàbí ẹ̀dà tí a gbà sílẹ̀ dìbò.
> • Ojú-ìwé kàlẹ́ńdà ìdìbò INEC (tí a yẹ̀wò ní 4 Oṣù Kejìlá 2026): gbogbo olùdìbò gbọ́dọ̀ mú PVC wọn wá.
> A kò lè sọ èwo ló kàn ọ́. Jọ̀wọ́ fìdí rẹ̀ múlẹ̀ pẹ̀lú INEC ṣáájú ọjọ́ ìdìbò: inecnigeria.org tàbí ọ́fíìsì INEC tó sún mọ́ ọ.

**Igbo (draft)**

> Akwụkwọ gọọmentị na-ekwu ihe dị iche iche gbasara iji mbipụta kaadị ntuli aka e budatara.
> • Iwu Ntuli Aka 2026, nkebi 47(1): onye chọrọ ịtụ vootu ga-egosi onwe ya maka nnabata ma wetara kaadị ntuli aka na-adịgide adịgide (PVC). Nkebi 18(1), gbasara kaadị nnọchi, kwuru na ọ dịghị ihe dị na nkebi ahụ na-egbochi onye nwe kaadị ibipụta mbipụta e budatara.
> • Iwu na Ntụziaka INEC 2026 (peeji 8, 10 na 11): onye ntuli aka ga-eweta PVC ziri ezi ma ọ bụ mbipụta e budatara, a gaghị ekwe ka onye na-enweghị PVC ziri ezi ma ọ bụ mbipụta e budatara tụọ vootu.
> • Ibe kalenda ntuli aka INEC (e lere ya na 4 Disemba 2026): onye ntuli aka ọ bụla ga-eweta PVC ya.
> Anyị enweghị ike ịgwa gị nke metụtara gị. Biko jụọ INEC tupu ụbọchị ntuli aka: inecnigeria.org ma ọ bụ ụlọ ọrụ INEC dị gị nso.

### Voters still queuing when the poll closes (`queue-at-close-of-poll`)

Checked against: Electoral Act 2026 s.59; INEC Regulations and Guidelines 2026 pp. 11 and 15 (OCR text). Checked on 2026-12-05.

**English**

> Official documents describe who may still vote at closing time in different words.
> • Electoral Act 2026, section 59: at the time fixed for the close of poll, the Presiding Officer declares the poll closed, no more persons are admitted into the polling unit, and only those already inside the polling unit are allowed to vote.
> • INEC Regulations and Guidelines 2026, page 11: accreditation and voting close at 2:30pm (or as the Commission decides), and all voters already on the queue by 2:30pm are allowed to accredit and vote.
> • INEC Regulations and Guidelines 2026, page 15: at 2.30pm security personnel stand behind the last voter on the queue, and voting is declared closed after every voter on the queue has voted.
> We can't tell you how these apply to you. Please confirm with INEC before election day: inecnigeria.org or your local INEC office.

**Hausa (draft)**

> Takardun hukuma sun bayyana waɗanda za su iya yin zaɓe lokacin rufewa da kalmomi daban-daban.
> • Dokar Zaɓe ta 2026, sashe na 59: a lokacin da aka ƙayyade don rufe zaɓe, Shugaban wurin zaɓe (Presiding Officer) zai bayyana rufe zaɓe, ba za a sake shigar da kowa cikin wurin zaɓe ba, kuma waɗanda suka riga suka kasance a cikin wurin zaɓe ne kaɗai za a bar su su yi zaɓe.
> • Ka'idoji da Jagororin INEC na 2026, shafi na 11: tantancewa da zaɓe za su rufe da ƙarfe 2:30 na rana (ko yadda Hukumar ta ƙayyade), kuma duk masu zaɓe da suka riga suka kasance a kan layi kafin 2:30 za a bar su su tantance kuma su yi zaɓe.
> • Ka'idoji da Jagororin INEC na 2026, shafi na 15: da ƙarfe 2.30 jami'an tsaro za su tsaya a bayan mai zaɓe na ƙarshe a kan layi, kuma za a bayyana rufe zaɓe bayan kowane mai zaɓe a kan layi ya yi zaɓe.
> Ba za mu iya faɗa maka yadda waɗannan suka shafe ka ba. Da fatan ka tabbatar da INEC kafin ranar zaɓe: inecnigeria.org ko ofishin INEC na yankinka.

**Yorùbá (draft)**

> Àwọn ìwé àṣẹ ṣàlàyé àwọn tó ṣì lè dìbò ní àkókò ìparí ní ọ̀nà tó yàtọ̀ síra.
> • Òfin Ìdìbò 2026, abala 59: ní àkókò tí a yàn fún ìparí ìdìbò, Aláṣẹ Ìdìbò (Presiding Officer) yóò kéde pé ìdìbò ti parí, a kò ní gba ẹnikẹ́ni mọ́ wọ inú ibùdó ìdìbò, àwọn tó ti wà nínú ibùdó ìdìbò nìkan ni a ó jẹ́ kí wọ́n dìbò.
> • Ìlànà àti Ìtọ́sọ́nà INEC 2026, ojú-ìwé 11: ìfọwọ́sí àti ìdìbò yóò parí ní agogo 2:30 ọ̀sán (tàbí bí Àjọ náà bá ṣe pinnu), gbogbo olùdìbò tó ti wà lórí ìlà kí ó tó di agogo 2:30 ni a ó jẹ́ kí wọ́n gba ìfọwọ́sí kí wọ́n sì dìbò.
> • Ìlànà àti Ìtọ́sọ́nà INEC 2026, ojú-ìwé 15: ní agogo 2.30, àwọn òṣìṣẹ́ ààbò yóò dúró lẹ́yìn olùdìbò tó kẹ́yìn lórí ìlà, a ó sì kéde pé ìdìbò ti parí lẹ́yìn tí gbogbo olùdìbò tó wà lórí ìlà bá ti dìbò.
> A kò lè sọ bí èyí ṣe kàn ọ́. Jọ̀wọ́ fìdí rẹ̀ múlẹ̀ pẹ̀lú INEC ṣáájú ọjọ́ ìdìbò: inecnigeria.org tàbí ọ́fíìsì INEC tó sún mọ́ ọ.

**Igbo (draft)**

> Akwụkwọ gọọmentị na-akọwa ndị ka nwere ike ịtụ vootu mgbe a na-emechi n'okwu dị iche iche.
> • Iwu Ntuli Aka 2026, nkebi 59: n'oge a kara aka maka imechi ntuli aka, Presiding Officer ga-ekwupụta na e mechiela ntuli aka, a gaghị anabatakwa onye ọ bụla n'ime ebe ntuli aka, ọ bụ naanị ndị nọlarị n'ime ebe ntuli aka ka a ga-ekwe ka ha tụọ vootu.
> • Iwu na Ntụziaka INEC 2026, peeji 11: nnabata na ntuli aka ga-emechi n'elekere 2:30 nke ehihie (ma ọ bụ dịka Kọmịshọn kpebiri), a ga-ekwe ka ndị ntuli aka niile nọlarị n'ahịrị tupu elekere 2:30 nweta nnabata ma tụọ vootu.
> • Iwu na Ntụziaka INEC 2026, peeji 15: n'elekere 2.30, ndị nche ga-eguzo n'azụ onye ntuli aka ikpeazụ n'ahịrị, a ga-ekwupụta na e mechiela ntuli aka mgbe onye ọ bụla nọ n'ahịrị tụchara vootu.
> Anyị enweghị ike ịgwa gị otú ndị a si metụta gị. Biko jụọ INEC tupu ụbọchị ntuli aka: inecnigeria.org ma ọ bụ ụlọ ọrụ INEC dị gị nso.

## D. Strings written directly in `web/src/app.tsx` (English only in the app today)

| Screen | Text |
|---|---|
| Every page | Skip to content |
| Header | OpenCivic |
| Footer | Official channel: inecnigeria.org |
| Banner (no library) | The source library has not been built yet, so no questions can be answered. |
| Language picker | Choose your language · Zaɓi harshenka · Yan èdè rẹ · Họrọ asụsụ gị *(non-English parts draft)* |
| Answer card, N-ATLaS attribution | N-ATLaS · {provenance.attribution} (→ "N-ATLaS · Powered by Awarri") |
| Answer card, audio credit | Audio: {speech model} · {speech attribution} |
| Source item | {document title} · {section} · p. {page} · {publisher}, {date} |
| Source item, OCR note | Text read by OCR from a scanned document. Check the original page before relying on exact wording or numbers. |
| Source list footer | Library {version} |
| Report form, problem options | The answer is wrong · The answer is unclear · The language or translation is poor · The audio is wrong · Something else |
| Report form, note label | What should it say? (optional, no personal details) |
| Report form, consent | Save my question and this answer with the report so a reviewer can check it. If the answer came from N-ATLaS, they are also shared with the OpenAtlas correction dataset. |
| Report form, sent | Thank you. Report {id} will be reviewed by a person. Saved text is deleted after {retentionDays} days. · OK |
| Election words page | Draft: local-language terms have not been reviewed by native speakers. Corrections are welcome through "Report a problem". |
| Documents page | Documents we use · Answers come only from these public documents. Nothing else is used. · {title} · {publisher} · {date} · retrieved {date} · Library version {version}, built {date} |

### Privacy and limits page (`AboutView`), verbatim

- **h2**: Privacy and limits
- **h3**: What OpenCivic is
- **p**: A nonpartisan tool that explains how elections work, using only approved public documents. It is not part of INEC, it is not an official ruling, and it is not legal advice. It never tells you who to vote for.
- **h3**: What we keep
- **li**: No accounts. Your browser keeps one random ID; it contains nothing about you. The server only uses a scrambled (hashed) version of it, to count users against the model licence limit.
- **li**: Questions and answers are not stored, unless you report a problem and tick the box to include them. Those reports are deleted after the retention period.
- **li**: Voice recordings are sent once to be turned into text and are not stored by OpenCivic.
- **h3**: Who processes your question
- **p**: Answers are written by N-ATLaS through the OpenAtlas SDK. If N-ATLaS is unavailable or at capacity, a fallback model run by Google (Gemma, via the Gemini API) may be used: your question and the official passages are then sent to Google, and the answer is labelled with that model's name. Voice is never sent to the fallback. If no model is available, you see the official passages only. Spoken audio is made by a separate speech engine, named under the audio player. Full details: docs/PRIVACY.md in the project repository.
- **h3**: Limits
- **li**: Answers can be wrong. Always check important details with INEC.
- **li**: Yoruba and Igbo answers have had limited testing. Spoken audio outside English is experimental.
- **li**: Nigerian Pidgin is planned, not supported yet.
- **li**: If the documents do not cover your question, or they disagree, we say so instead of guessing.

**Out of date (for the UI owner):** this page names Google's Gemma as the fallback but does not mention OpenRouter (the second fallback) or that, on the free tiers used, Google's human reviewers may read questions and passages. `docs/PRIVACY.md` says both (decision of 5 Dec 2026: the in-app notice must say it too).

## E. Page metadata

| Where | Text |
|---|---|
| `<title>` | OpenCivic |
| meta description | Election information from official documents, in English, Hausa, Yoruba and Igbo, by text or voice. |
| `<noscript>` | OpenCivic needs JavaScript. For official election information, visit inecnigeria.org. |
| PWA manifest description | Election information from official documents, by text or voice. |

## F. Labels the API asks the UI to show (from `docs/API.md`)

| When | Label (English) | Exists in the app today? |
|---|---|---|
| N-ATLaS answer | N-ATLaS · Powered by Awarri | Yes |
| Fallback answer | Written by a fallback model ({model}, {host}), not N-ATLaS. | Yes (`fallback`) |
| Speech audio | Audio: {speech model} · {credit} | Yes |
| Contested topic | Official documents disagree on this | **No** (proposed in docs/API.md) |
| Related passages | Related official passages | Yes (`related`) |
| Relevance check unavailable | We couldn't check the answer, so here are the official passages. | **No** (proposed in docs/API.md) |
| Yoruba and Igbo answers | Answers in this language have had limited testing. | Yes (`limitedTesting`) |
