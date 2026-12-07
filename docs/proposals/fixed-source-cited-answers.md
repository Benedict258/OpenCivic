# Proposal: fixed, source-cited handling for two known unsupported-sentence failures (DRAFT, not built)

**For Benedict's approval before anything is implemented.** Nothing in this proposal has been added to `data/contested.json` or the code.

## What this does, and what it does not
- **It fixes only two known cases:** (1) the polling-unit answer that cited s.58 for "Voter's Card or local electoral officials", and (2) the s.13 transfer answer that added "provide proof of residency" (and the 90-day wording).
- **It does not fix the general problem.** Any other unsupported sentence, in any other topic, is still not stopped while the claim-support check is off (decision D-032).
- **It is a different use of the contested-topic mechanism.** These are not topics where sources disagree. They are questions where the model has twice added content the sources do not state. For a matching question, the model is not called to write the answer; the fixed text below is shown with its cited passages, as for the two existing contested topics. If a drafted answer to another question strays into the same ground, the answer-side patterns replace it.
- **Cost:** every matching question gets the same fixed text, in place of an answer that is sometimes fine. It cannot adapt to the details of someone's question.

## Case 1: finding your polling unit

**The sources do not say how a voter looks up their own polling unit.** That is why the model improvised. The fixed text says so, and gives what the sources do say.

**Cited passages** (the passages shown with the answer):
- Electoral Act 2026, **Section 40** (Establishment of polling units), subsection (2)
- Electoral Act 2026, **Section 56** (Voting at appropriate polling unit)
- Electoral Act 2026, **Section 44** (Notice of poll)
- INEC Regulations and Guidelines 2026, **Page 10** (the passage with "Each Voter shall cast his/her vote in person at the Polling Unit where he/she registered or was assigned"; the text is OCR)

**Triggers (question side):** English patterns for finding or locating a polling unit, for example `find (my|your) polling unit`, `where (is|do i find) my polling unit`, `which polling unit`; plus the local-language equivalents of those, to be supplied with the translations. **Answer-side patterns:** a drafted answer that mentions a "Voter's Card" or "local electoral officials" together with "polling unit". [Exact patterns to be written and tested if you approve.]

**English wording (exact):**

> The documents we have do not say how a voter can look up their own polling unit. What they do say:
> • Electoral Act 2026, section 40(2): INEC sets up polling units in each registration area or ward and allots voters to them.
> • Section 56: nobody may vote at a polling unit other than the one they are allotted to.
> • Section 44: not later than 14 days before the day of the election, INEC must publish a notice stating the day and hours of the poll, the persons entitled to vote, and the location of the polling units.
> • INEC Regulations and Guidelines 2026, page 10: each voter casts their vote in person at the polling unit where they registered or were assigned.
> We can't tell you where your polling unit is. Please confirm with INEC: inecnigeria.org or your local INEC office.

## Case 2: transferring your registration (the "proof of residency" and 90-day case)

**What the section says.** Section 13 does not mention "proof of residency". It does require the Resident Electoral Commissioner to be **satisfied that the applicant is resident in a polling area in the constituency** (s.13(3)). So the model's sentence was not a flat invention; it named a document the section does not name. The fixed text therefore does not say that no proof is needed. It says what the section says and that it does not name a document.

**Cited passages:** Electoral Act 2026, **Section 13** (Transfer of registered voters), subsections (1) to (4).

**Triggers (question side):** English patterns for transferring or moving registration, for example `transfer (my )?(voter'?s? )?registration`, `move my registration`, `change (my )?registration to`, plus the glossary term for transfer (`transfer`) and local-language equivalents. **Answer-side patterns:** a drafted answer containing "proof of residency" or "proof of address", or a transfer answer that states the deadline as "within 90 days" without "before". [Exact patterns to be written and tested if you approve.]

**English wording (exact):**

> Section 13 of the Electoral Act 2026 covers moving your registration to another constituency.
> • A person who, before the election, lives in a constituency other than the one where they were registered may apply to the Resident Electoral Commissioner of the State where they now live, to have their name entered on the Transferred Voters List for that constituency (s.13(1)).
> • The application must come with a copy of the applicant's voter's card and be made not later than 90 days before the date of an election in the constituency where the applicant lives (s.13(2)).
> • The Resident Electoral Commissioner enters the name if satisfied that the applicant lives in a polling area in the constituency and is registered in another constituency (s.13(3)).
> • If the name is entered, the applicant is assigned to a polling station or polling area, is issued a new voter's card, and the previous card is taken back (s.13(4)).
> The section does not name any other document, and it does not say what the Commissioner accepts as showing that you live in the area. Please ask INEC: inecnigeria.org or your local INEC office.

## Hausa, Yoruba and Igbo versions

**Status of all three: unreviewed, needs native speaker.** They were drafted by the developer assistant from the English above and have not been checked by anyone who speaks the language. Section numbers, "INEC" and the website are kept as in English.

**Check these first, with the reviewer:** "not later than 14 days before" and "not later than 90 days before" mean *at least* that many days before. In the Igbo review this phrase was the point of doubt (an Igbo wording that may mean "within 90 days before"). The drafts below use "at least … before" wording; a native speaker must confirm it is not read the other way.

### Case 1: polling unit

**Hausa (unreviewed, needs native speaker)**
> Takardun da muke da su ba su faɗi yadda mai zaɓe zai gano rumfar zaɓensa ba. Abin da suka faɗa:
> • Dokar Zaɓe ta 2026, sashe na 40(2): INEC tana kafa rumfunan zaɓe a kowane yankin rajista ko mazaɓa, kuma tana raba masu zaɓe zuwa gare su.
> • Sashe na 56: ba a yarda wani ya yi zaɓe a rumfar da ba wadda aka ware masa ba.
> • Sashe na 44: aƙalla kwana 14 kafin ranar zaɓe, INEC za ta buga sanarwa da ta bayyana ranar da lokutan zaɓe, mutanen da suka cancanci yin zaɓe, da wuraren rumfunan zaɓe.
> • Ƙa'idoji da Jagororin INEC na 2026, shafi na 10: kowane mai zaɓe zai kaɗa ƙuri'arsa da kansa a rumfar zaɓen da ya yi rajista ko aka ware masa.
> Ba za mu iya gaya maka inda rumfar zaɓenka take ba. Don Allah ka tabbatar da INEC: inecnigeria.org ko ofishin INEC na yankinka.

**Yoruba (unreviewed, needs native speaker)**
> Àwọn ìwé tí a ní kò sọ bí olùdìbò ṣe lè mọ ibùdó ìdìbò rẹ̀. Ohun tí wọ́n sọ nìyí:
> • Òfin Ìdìbò 2026, abala 40(2): INEC ń dá àwọn ibùdó ìdìbò sílẹ̀ ní agbègbè ìforúkọsílẹ̀ tàbí wọ́ọ̀dù kọ̀ọ̀kan, ó sì ń yan àwọn olùdìbò sí wọn.
> • Abala 56: a kò gba ẹnikẹ́ni láàyè láti dìbò ní ibùdó ìdìbò mìíràn yàtọ̀ sí èyí tí a yàn fún un.
> • Abala 44: ó kéré tán ọjọ́ 14 ṣáájú ọjọ́ ìdìbò, INEC gbọ́dọ̀ tẹ ìkéde jáde tó sọ ọjọ́ àti wákàtí ìdìbò, àwọn tí ó ní ẹ̀tọ́ láti dìbò, àti ibi tí àwọn ibùdó ìdìbò wà.
> • Àwọn Ìlànà àti Ìtọ́sọ́nà INEC 2026, ojú ìwé 10: olùdìbò kọ̀ọ̀kan yóò dìbò fúnra rẹ̀ ní ibùdó ìdìbò tí ó forúkọ sílẹ̀ sí tàbí tí a yàn án sí.
> A kò lè sọ ibi tí ibùdó ìdìbò rẹ wà fún ọ. Jọ̀wọ́ jẹ́rìísí pẹ̀lú INEC: inecnigeria.org tàbí ọ́fíìsì INEC àdúgbò rẹ.

**Igbo (unreviewed, needs native speaker)**
> Akwụkwọ anyị nwere anaghị agwa onye na-atụ vootu otú o ga-esi chọpụta ebe ọ ga-atụ vootu. Ihe ha kwuru bụ:
> • Iwu Ntuli Aka 2026, nkebi 40(2): INEC na-ewu ebe a na-atụ vootu n'ógbè ndebanye aha ọ bụla ma ọ bụ ward, ma kenye ndị na-atụ vootu ha.
> • Nkebi 56: a naghị ekwe ka onye ọ bụla tụọ vootu n'ebe ọzọ ma ọ bụghị nke e kenyere ya.
> • Nkebi 44: ọ dịkarịa ala ụbọchị 14 tupu ụbọchị ntuli aka, INEC ga-ebipụta ọkwa na-ekwu ụbọchị na oge ntuli aka, ndị nwere ikike ịtụ vootu, na ebe ebe a na-atụ vootu dị.
> • Ụkpụrụ na Ntụziaka INEC 2026, peeji nke 10: onye ọ bụla na-atụ vootu ga-atụ vootu ya n'onwe ya n'ebe a na-atụ vootu ebe o debara aha ma ọ bụ ebe e kenyere ya.
> Anyị enweghị ike ịgwa gị ebe ebe a na-atụ vootu gị dị. Biko jide n'aka site na INEC: inecnigeria.org ma ọ bụ ụlọ ọrụ INEC dị nso gị.

### Case 2: transferring registration

**Hausa (unreviewed, needs native speaker)**
> Sashe na 13 na Dokar Zaɓe ta 2026 ya shafi mayar da rajistarka zuwa wata mazaɓa.
> • Mutumin da kafin zaɓe yake zaune a mazaɓa dabam da wadda ya yi rajista a ciki zai iya aika buƙata ga Kwamishinan Zaɓe na Jihar da yake zaune yanzu (Resident Electoral Commissioner), don a saka sunansa a Jerin Masu Zaɓe da aka Mayar (Transferred Voters List) na mazaɓar (sashe na 13(1)).
> • Dole ne a haɗa kwafin katin zaɓensa da buƙatar, kuma a aika ta aƙalla kwana 90 kafin ranar zaɓe a mazaɓar da yake zaune (sashe na 13(2)).
> • Kwamishinan zai saka sunan idan ya gamsu cewa mai buƙatar yana zaune a yankin zaɓe a mazaɓar kuma ya yi rajista a wata mazaɓa (sashe na 13(3)).
> • Idan aka saka sunan, za a ware wa mutumin rumfa ko yankin zaɓe, a ba shi sabon katin zaɓe, a karɓi tsohon (sashe na 13(4)).
> Sashen bai ambaci wata takarda ba, kuma bai faɗi abin da Kwamishinan yake karɓa a matsayin shaidar cewa kana zaune a yankin ba. Don Allah ka tambayi INEC: inecnigeria.org ko ofishin INEC na yankinka.

**Yoruba (unreviewed, needs native speaker)**
> Abala 13 ti Òfin Ìdìbò 2026 ń sọ nípa gbígbé ìforúkọsílẹ̀ rẹ lọ sí agbègbè ìdìbò mìíràn.
> • Ẹni tí ó ń gbé ní agbègbè ìdìbò tí kì í ṣe èyí tí ó forúkọ sílẹ̀ sí lè béèrè lọ́wọ́ Kọmíṣọ́nà Ìdìbò ní Ìpínlẹ̀ tí ó ń gbé nísinsìnyí (Resident Electoral Commissioner) pé kí a kọ orúkọ rẹ̀ sínú Àtòjọ Àwọn Olùdìbò tí a Gbé Lọ (Transferred Voters List) fún agbègbè náà (abala 13(1)).
> • Ìbéèrè náà gbọ́dọ̀ wá pẹ̀lú ẹ̀dà káàdì olùdìbò rẹ̀, a sì gbọ́dọ̀ fi ránṣẹ́ ó kéré tán ọjọ́ 90 ṣáájú ọjọ́ ìdìbò ní agbègbè tí ó ń gbé (abala 13(2)).
> • Kọmíṣọ́nà yóò kọ orúkọ náà bí ó bá dá a lójú pé olùbéèrè ń gbé ní agbègbè ìdìbò nínú agbègbè náà, tí ó sì ti forúkọ sílẹ̀ ní agbègbè mìíràn (abala 13(3)).
> • Bí a bá kọ orúkọ náà, a óò yan án sí ibùdó ìdìbò tàbí agbègbè ìdìbò kan, a óò fún un ní káàdì olùdìbò tuntun, a óò sì gba èyí àtijọ́ (abala 13(4)).
> Abala náà kò dárúkọ ìwé mìíràn, kò sì sọ ohun tí Kọmíṣọ́nà gbà gẹ́gẹ́ bí ẹ̀rí pé o ń gbé ní agbègbè náà. Jọ̀wọ́ béèrè lọ́wọ́ INEC: inecnigeria.org tàbí ọ́fíìsì INEC àdúgbò rẹ.

**Igbo (unreviewed, needs native speaker)**
> Nkebi 13 nke Iwu Ntuli Aka 2026 na-ekwu maka ibufe ndebanye aha gị gaa n'ógbè ntuli aka ọzọ.
> • Onye bi n'ógbè ntuli aka na-abụghị nke o debara aha n'ime tupu ntuli aka nwere ike ịrịọ Kọmishọna Ntuli Aka bi na steeti ebe ọ bi ugbu a (Resident Electoral Commissioner) ka e tinye aha ya na Ndepụta Ndị Na-atụ Vootu e Bufere (Transferred Voters List) maka ógbè ahụ (nkebi 13(1)).
> • Arịrịọ ahụ ga-eso ya mkpụrụ akwụkwọ kaadị onye na-atụ vootu ya, ma e nyefee ya ọ dịkarịa ala ụbọchị 90 tupu ụbọchị ntuli aka n'ógbè ọ bi (nkebi 13(2)).
> • Kọmishọna ga-etinye aha ahụ ma ọ bụrụ na o kwenyesiri ike na onye ahụ bi n'ógbè ntuli aka ahụ ma debara aha n'ógbè ọzọ (nkebi 13(3)).
> • Ọ bụrụ na e tinye aha ahụ, a ga-ekenye ya ebe a na-atụ vootu, nye ya kaadị ọhụrụ, were nke mbụ (nkebi 13(4)).
> Nkebi ahụ akpọghị akwụkwọ ọzọ aha, ọ kwughịkwa ihe Kọmishọna na-anabata dị ka ihe àmà na ị bi n'ógbè ahụ. Biko jụọ INEC: inecnigeria.org ma ọ bụ ụlọ ọrụ INEC dị nso gị.

## If you approve, what would be built
1. Two new topics in `data/contested.json` (`find-polling-unit`, `transfer-registration`) with these messages, the cited sources above, question-side and answer-side patterns, and `checkedOn` set to the check date. The messages in ha, yo and ig carry a draft marker like the existing ones.
2. Regression tests: the recorded s.58 and s.13 drafts are replaced by the fixed text; unrelated questions (for example "What time do polling units open?", "How do I register?") are not caught; each language's trigger patterns match their own wording.
3. A before/after on the starter questions that mention polling units and transfers (FAQ-007, FAQ-019, FAQ-006 and the others touching those words), so we can see nothing else changes.
4. Update D-025 notes, `docs/DECISIONS.md`, `Development.md`, the datasheet and the limitations text.

## Open questions for you
- Should "proof of residency" in a drafted answer to *any* question trigger the replacement, or only transfer questions? (Proposed: only when the question is about transfer, plus the answer-side pattern.)
- The polling-unit message tells voters the documents don't say how to look up their unit. Is that the message you want, or should it point to a specific INEC channel? Only inecnigeria.org and the local INEC office are in the sources we have; nothing else is added.

## Added 2026-12-07: opening and closing times (approved by Benedict, built)

**Why.** On the first Fly deploy, "What time do polling units open and close?" came back as "open at 8:00 AM and close at 8:30 AM" in English and Hausa. Both times appear in the cited passages, but not as the voting hours.

**Exact passages the fixed text is written from** (OCR text for the Guidelines):
- INEC Regulations and Guidelines 2026, **Page 11**: "On election day, accreditation and voting shall commence at 8.30am and close at 2:30pm or as maybe determined by the Commission, provided that all voters already on the queue by 2:30pm shall be allowed to accredit and vote."
- INEC election calendar page (retrieved 4 December 2026), **Election Day Directives & Polling Information**: "Accreditation and voting proceed simultaneously from 8:30 AM to 2:30 PM on scheduled election days."
- Electoral Act 2026, **Section 45** (Hour of poll): "Voting in any particular election under this Act shall take place on the date and time appointed by the Commission."
- Electoral Act 2026, **Section 59** (Closing of poll): "At the prescribed hour for the close of poll, the Presiding Officer shall declare the poll closed and no more person shall be admitted into the Polling unit and only those already inside the polling unit shall be allowed to vote."
- Guidelines **Page 10**: "At 8:00am or at a time prescribed by the Commission, the Presiding Officer of a Polling Unit shall introduce himself/herself, to the Poll Officials, Polling Agents ..." and "Between 8:00am and 8:30am or at a time prescribed by the Commission, the Presiding Officer shall: ... Open and display the empty ballot box and confirm ...".

**What the fixed text leaves out on purpose.** The queue rule at closing time. The Act (s.59) and the Guidelines (p.11) word it differently; that is the existing `queue-at-close-of-poll` topic, which keeps priority for queue questions.

**The fixed text** is the `voting-hours` topic in `data/contested.json` (English, Hausa, Yoruba, Igbo; the last three are unreviewed, needs native speaker). Only the sources above are used; the text says the Commission can determine other times and that the documents do not state any.
