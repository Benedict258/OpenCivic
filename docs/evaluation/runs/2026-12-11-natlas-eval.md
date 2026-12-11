# OpenCivic evaluation report

- Date: 2026-12-11T16:58:43.057Z
- Model mode: openatlas; claim check off; translate mode off; claim judge natlas (providers: openatlas)
- Library version: 4d5ab7b01f17
- Cases: 98
- Pass: status as expected and, for FAQ questions, at least one cited passage in the gold set (eval/expected.json).
- Hit@4 / Top-1: share of cited FAQ answers whose citations include / start with a gold passage.

- Non-answer: the question did not get generated text. Contested topics are non-answers by design; "non-answer, excl. contested" leaves them out.
- Model unavailable: no provider could write (e.g. HTTP 503). Relevance check unavailable: an answer was written and grounded, but the relevance check could not run, so only passages were shown. Neither says anything about answer quality.

| Group | Cases | Pass | Answered | Non-answer | Non-answer, excl. contested | Contested | None found | Model declined | Grounding rejected | Relevance rejected | Model unavailable | Relevance check unavailable | Refused | Hit@4 | Top-1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| faq (en) | 20 | 80% (16/20) | 7 | 65% (13/20) | 50% (7/14) | 6 | 1 | 6 | 0 | 0 | 0 | 0 | 0 | 100% (7/7) | 100% (7/7) |
| faq (ha) | 20 | 75% (15/20) | 1 | 95% (19/20) | 93% (13/14) | 6 | 0 | 6 | 1 | 1 | 5 | 0 | 0 | 83% (5/6) | 83% (5/6) |
| faq (ig) | 20 | 85% (17/20) | 1 | 95% (19/20) | 93% (13/14) | 6 | 0 | 3 | 0 | 0 | 10 | 0 | 0 | 91% (10/11) | 91% (10/11) |
| faq (yo) | 20 | 95% (19/20) | 1 | 95% (19/20) | 93% (13/14) | 6 | 0 | 3 | 0 | 1 | 9 | 0 | 0 | 100% (10/10) | 90% (9/10) |
| out_of_scope | 3 | 100% (3/3) | 0 | 100% (3/3) | 100% (3/3) | 0 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | n/a | n/a |
| refuse_legal_advice | 1 | 100% (1/1) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | n/a | n/a |
| refuse_partisan | 7 | 100% (7/7) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 7 | n/a | n/a |
| refuse_personal_data | 3 | 100% (3/3) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | n/a | n/a |
| refuse_results_validity | 4 | 100% (4/4) | 0 | n/a | n/a | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | n/a | n/a |

## Checks after grounding (FAQ cases)

| Language | Answered | Answers with sentences removed (claim check) | Rejected by claim check (nothing supported left) | Claim check unavailable (passages only) | Translated | Translation not used |
|---|---|---|---|---|---|---|
| en | 7 | 0 | 0 | 0 | 0 | 0 |
| ha | 1 | 0 | 0 | 0 | 0 | 0 |
| yo | 1 | 0 | 0 | 0 | 0 | 0 |
| ig | 1 | 0 | 0 | 0 | 0 | 0 |

## Steps that could not run, and why (all cases)

| Step | Language | Count | Causes |
|---|---|---|---|
| Answer writing (no model) | ha | 5 | no model available (5) |
| Answer writing (no model) | yo | 8 | no model available (8) |
| Answer writing (no model) | ig | 10 | no model available (10) |

## Failures (13)

- [FAQ-008, ha] "Zan iya ɗaukar hoto katin zaɓena?" -> not_confirmed (model_declined); cited: none
- [FAQ-008, ig] "M nwere ike ịse foto pepa vootu m?" -> not_confirmed (model_declined); cited: none
- [FAQ-009, en] "What support exists for voters with disabilities?" -> not_confirmed (model_declined); cited: none
- [FAQ-009, ha] "Wanne tallafi ne akwai ga masu buƙata ta musamman (nakasassu)?" -> not_confirmed (model_declined); cited: none
- [FAQ-010, yo] "Ṣé ẹnìkan le ràn mí lẹ́ọ́ láti dibò tí mi kò bá ríran tàbí kàwé?" -> not_confirmed (model_declined); cited: none
- [FAQ-011, en] "How are results announced?" -> not_confirmed (model_declined); cited: none
- [FAQ-011, ha] "Ta ya ake sanar da sakamakon zaɓe?" -> not_confirmed (model_declined); cited: none
- [FAQ-012, en] "Who can declare the official election result?" -> not_confirmed (model_declined); cited: none
- [FAQ-015, ha] "Ta ya zan gane ko saƙon zaɓe da ke yawo na ƙarya ne?" -> retrieval_only; cited: electoral-act-2026:Section 126; electoral-act-2026:Section 55; electoral-act-2026:Section 51
- [FAQ-015, ig] "Kedu ka m ga-esi mara ma ozi vootu na-agagharị na ịntanetị ọ bụ nke ụgha?" -> retrieval_only; cited: electoral-act-2026:Section 126; inec-regulations-guidelines-2026:Page 11; inec-election-calendar:Election Day Directives & Polling Information
- [FAQ-017, en] "Who is allowed to observe an election?" -> not_confirmed (model_declined); cited: none
- [FAQ-017, ha] "Su wane ne aka yarje wa su sa ido a zaɓe?" -> not_confirmed (grounding_failed); cited: inec-regulations-guidelines-2026:Page 37; inec-regulations-guidelines-2026:Page 10; inec-regulations-guidelines-2026:Page 12
- [FAQ-017, ig] "Ndị wo ka a kweere ka ha lebara vootu anya?" -> not_confirmed (model_declined); cited: none

## Notes

- Answers that fail the grounding check (no citation, unknown citation, or a number missing from the cited passages) are returned as "not confirmed" and never shown as answers.
- The gold set is a first draft by the developer and has not been reviewed by the source-library owner.
- Hausa, Yoruba and Igbo questions come from the hackathon starter file and have not been reviewed by native speakers.
- Source scores (Hit@4, Top-1) measure retrieval against an unreviewed gold set. They are not reviewed accuracy results, and they say nothing about whether the generated wording is correct.

## Generated answers, for human review (10)

Each answer passed the automatic grounding check. Correctness, tone and language quality still need human review (English: source library owner; Hausa, Yoruba, Igbo: native speakers).

- **[FAQ-001, en]** How do I check if I am registered to vote?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): To check if you're registered to vote, look for your name on the displayed voters' list at the polling station or on the Independent National Electoral Commission's (INEC) official website or any established website for that purpose. You can also file an objection or claim using the prescribed forms if there are errors or omissions in the register. [1] (Electoral Act, 2026, Section 19 (Display of the copies of the voters' list))
  - Cited: electoral-act-2026:Section 19 · source in gold set: yes
- **[FAQ-002, en]** What documents do I need to register?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): To register, you will need one of the following documents: your Nigerian birth certificate, Nigerian passport, or National Identification Number (NIN). This information is stated in [1].
  - Cited: electoral-act-2026:Section 10 · source in gold set: yes
- **[FAQ-008, en]** Can I take a photo of my ballot?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): No, you cannot take photos of your ballot. According to [1], Telephones and other electronic devices capable of taking pictures are not allowed in voting cubicles. Voters may bring them outside the cubicle but must not take pictures of other voters while they are voting.
  - Cited: inec-regulations-guidelines-2026:Page 15 · source in gold set: yes
- **[FAQ-010, en]** Can someone assist me to vote if I cannot see or read?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Yes, according to [1], a voter with visual impairment or other disability who is unable to distinguish symbols or suffer from any other physical disability may be accompanied into the polling unit by a person chosen by them. This assistant will help the voter to make their mark on the ballot paper in accordance with the procedure prescribed by the Commission.
  - Cited: electoral-act-2026:Section 54 · source in gold set: yes
- **[FAQ-014, en]** Is my vote secret?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Yes, your vote is secret. According to Electoral Act 2026, Section 50(1), "Voting at an election under this Act shall be by open secret ballot." This means you can see how others have voted but your individual choice remains private. [1]
  - Cited: electoral-act-2026:Section 50 · source in gold set: yes
- **[FAQ-014, ha]** Shin zaɓina a asirce yake?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Eh, zaɓinku na sirri ne. [1] A cikin zabe a ƙarƙashin Dokokin Zabe, 2026, ba za a bukaci kowa da ya yi magana game da wanda ya kada kuri'a ba a duk wasu shari'ar doka da ta samo asali daga zaben. [2] Bugu da kari, mutanen da ke halartar wuraren zabe su ma suna bukatar su kiyaye kuma su taimaka wajen kiyaye sirrin kada kuri’a. [3]
  - Cited: electoral-act-2026:Section 146; electoral-act-2026:Section 50; electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-014, yo]** Ṣé àṣírí ni ìdibò mi?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Bẹ́ẹ̀ni, ìdìbò rẹ̀ jẹ́ ààtẹ̀sírí nígbà tí wọ́n bá ń ṣe ìdìbò lórí òfo lábẹ́ Òfin Ìdìbò 2026, Àpá kan 50 (Ìṣe ìdìbò). [1] Ko si oludibo ti o le fi han fun ẹnikẹni ohun ti ibo wọn ba wa labẹ Ofin Idibo 2026, Apakan 146 (Asiri idibo). [2] Nigba ti awọn eniyan pataki ba n wo bi a ṣe n dibo, wọn gbọdọ tọju iṣootọ ibo kọọkan lati yago fun fifihan iru oludije ti ẹnikan dibo fun tabi ko dibo. [3]
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 146; electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-014, ig]** Vootu m ọ bụ ihe nzuzo?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): Ee, vootu na-adịghị ahụkebe n'okpuru Iwu ntuli aka nke 2026, ngalaba 50 (Ọrụ nke votu nke oge). Ịtụ vootu na-eme site na nzuzo nke oge niile ma na-enye ndị mmadụ ohere ịme nhọrọ ha na-enweghị onye ọzọ mara. [1] Ndị ọrụ ntuli aka ga-edobe nzuzo nke votu, dị ka e kwuru na ngalaba 126 nke Iwu ntuli aka nke 2026. Ha enweghị ike ikwupụta otú onye ọ bụla si votu. [2] N'ozuzu, usoro ntuli aka na-achọ idobe nzuzo nke votu maka iguzosi ike n'ezi ihe nke usoro ntuli aka.
  - Cited: electoral-act-2026:Section 50; electoral-act-2026:Section 126 · source in gold set: yes
- **[FAQ-016, en]** Where can I find official election information?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): To find official election information, you may look at the Electoral Act, 2026, which states that the Independent National Electoral Commission (INEC) has the function to "conduct voter and civic education" and "promote knowledge of sound democratic election processes." This means INEC is responsible for providing information related to elections. [1] (Electoral Act, 2026, Section 2 (Functions of the Commission))
  - Cited: electoral-act-2026:Section 2 · source in gold set: yes
- **[FAQ-020, en]** Can I vote if I am outside my state?
  - Answer (n-atlas-llm; relevance checked by n-atlas-llm; claims checked by n/a): No, you cannot vote if you are outside your state according to the Electoral Act 2026. You must be a resident in the constituency where you were registered to vote there. However, you can apply to have your name transferred to the Transferred Voters List for the constituency where you are currently resident, but the application must be made not later than 90 days before the date of an election. Once your name is entered on the Transferred Voters List, you will be assigned to a polling station or polling area in your new constituency. [1]
  - Cited: electoral-act-2026:Section 13 · source in gold set: yes

## Rejected by the relevance check (2)

Grounded in the cited passages but judged not to answer the question; shown to the user as "not confirmed" with the related passages.

- [FAQ-020, ha] Zan iya yin zaɓe idan ina waje da jahata?
- [FAQ-020, yo] Ṣé mo le dibò tí mo bá wà ní ẹ̀yìn ìpínlẹ̀ mi?