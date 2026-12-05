# Hausa answers for review (evaluation run 6)

Generated 5 December 2026 by the live evaluation (`docs/evaluation/2026-12-05-gemma4-live-run6.md`), model mode `auto` without N-ATLaS: every answer was written by Gemma 4 through the Google Gemini API. Answers are copied unedited. Questions are the Hausa column of the hackathon starter file (`data/synthetic/voter_info_faq_multilingual.csv`), which has not been reviewed either.

**For the reviewer:** for each answer, check (1) is the Hausa correct and natural, (2) does it say the same as the cited passage (English), (3) is anything missing or misleading (especially numbers, dates and conditions such as "not later than 90 days before"). Record the outcome with `docs/reviews/REVIEW_REPORT_TEMPLATE.md`.

## Flags from the first read (5 December 2026)

- **FAQ-014: flagged for Benedict's review, not edited.** "open secret ballot" is rendered *"ta hanyar sirri wanda kowa zai iya gani"*, which may read as "a secret that everyone can see". Please judge whether this misleads.
- **FAQ-003: fixed in code.** The answer drifted into what voters can present instead of a PVC without the contested-topic framing. Answers like this are now replaced by the contested-topic response (downloadable voter card).
- **FAQ-020: fixed in code.** An answer that only says the documents do not explain the question is now counted as a non-answer, not shown as an answer.

## Answered (5)

### FAQ-002

- **Question (Hausa):** Wadanne takardu nake buƙata don yin rajista?
- **Same question in English:** What documents do I need to register?
- **Answer (gemma-4-26b-a4b-it):** Domin yin rajista, dole ne ka zo da ɗaya daga cikin waɗannan takardu: shaidar haihuwa ta Najeriya (Nigerian birth certificate), fasfo na Najeriya (Nigerian passport), ko lambar shaida ta ƙasa (National Identification Number - NIN) [1].
- **Cited:** electoral-act-2026:Section 10
- **Reviewer verdict:** 

### FAQ-003

- **Question (Hausa):** Ta ya zan karɓi Katina Zaɓe ta Dindindin (PVC)?
- **Same question in English:** How do I collect my Permanent Voter Card (PVC)?
- **Answer (gemma-4-26b-a4b-it):** Don yin zaɓe, dole ne ka gabatar da Katina Zaɓe ta Dindindin (PVC) don tantancewa [1], [2]. Za a yi amfani da na'urar BVAS don tabbatar da bayanan ka [1], [2]. Idan ba ka da PVC ko kuma wani takardar zaɓe da aka amince da ita, ba za a ba ka damar yin zaɓe ba [3].
- **Cited:** inec-election-calendar:Election Day Directives & Polling Information; electoral-act-2026:Section 47; inec-regulations-guidelines-2026:Page 11
- **Reviewer verdict:** 

### FAQ-004

- **Question (Hausa):** Menene zan yi idan katin zaɓena (PVC) ya ɓace ko ya lalace?
- **Same question in English:** What if my PVC is lost or damaged?
- **Answer (gemma-4-26b-a4b-it):** Idan katin zaɓenka ya ɓace, ya lalace, ko ya tsage, dole ne ka nemi sabon kati a hannun jami'an zaɓe kwanaki 90 ko fiye kafin ranar zaɓe [1]. Za ka buƙaci ka je ka bayyana yadda abin ya faru ga jami'in zaɓe [1]. Haka kuma, za ka iya buga kwafin katin da aka sauke daga intanet [1].
- **Cited:** electoral-act-2026:Section 18
- **Reviewer verdict:** 

### FAQ-014

- **Question (Hausa):** Shin zaɓina a asirce yake?
- **Same question in English:** Is my vote secret?
- **Answer (gemma-4-26b-a4b-it):** Eh, zaɓe za a yi shi ne ta hanyar sirri wanda kowa zai iya gani [1], [2]. Duk wanda ya zaɓa ba shi da buƙatar gaya wa kowa ko wace ƙasa ya zaɓa a gaban kotu [3]. Kuma kowa da yake wurin zaɓe dole ne ya kiyaye sirrin wanda ya zaɓa [4].
- **Cited:** electoral-act-2026:Section 50; electoral-act-2026:Section 107; electoral-act-2026:Section 146; electoral-act-2026:Section 126
- **Reviewer verdict:** 

### FAQ-020

- **Question (Hausa):** Zan iya yin zaɓe idan ina waje da jahata?
- **Same question in English:** Can I vote if I am outside my state?
- **Answer (gemma-4-26b-a4b-it):** Ba a bayyana bayani game da ko za ka iya yin zaɓe idan kana waje da jihar ka a cikin takardun ba [1, 2, 3, 4].
- **Cited:** inec-regulations-guidelines-2026:Page 38; inec-regulations-guidelines-2026:Page 8; inec-regulations-guidelines-2026:Page 10; electoral-act-2026:Section 126
- **Reviewer verdict:** 

## Not answered (15)

These show a fixed message (draft Hausa) or official passages only; listed so the reviewer can see what users would get.

| FAQ | Question (Hausa) | Result | Reason |
|---|---|---|---|
| FAQ-001 | Ta ya zan duba ko na yi rajistar zaɓe? | not_confirmed | model_declined |
| FAQ-005 | Zan iya yin zaɓe ba tare da katin PVC ba? | not_confirmed | contested |
| FAQ-006 | Karfe nawa ake bude wuraren zaɓe da kulfe su? | retrieval_only | model unavailable |
| FAQ-007 | Ta ya zan gano wajen da zan yi zaɓe (polling unit)? | retrieval_only | model unavailable |
| FAQ-008 | Zan iya ɗaukar hoto katin zaɓena? | retrieval_only | model unavailable |
| FAQ-009 | Wanne tallafi ne akwai ga masu buƙata ta musamman (nakasassu)? | retrieval_only | model unavailable |
| FAQ-010 | Wani zai iya taimaka mini nayi zaɓe idan ban gani ko ban iya karatu ba? | retrieval_only | model unavailable |
| FAQ-011 | Ta ya ake sanar da sakamakon zaɓe? | retrieval_only | relevance check unavailable |
| FAQ-012 | Waye yake da ikon sanar da sakamakon zaɓe na hukuma? | not_confirmed | grounding_failed |
| FAQ-013 | Ta ya zan kai rahoton siyan ƙuri'a ko firgitarwa? | retrieval_only | model unavailable |
| FAQ-015 | Ta ya zan gane ko saƙon zaɓe da ke yawo na ƙarya ne? | not_confirmed | model_declined |
| FAQ-016 | Ina zan iya samun ingantattun bayanai game da zaɓe? | not_confirmed | model_declined |
| FAQ-017 | Su wane ne aka yarje wa su sa ido a zaɓe? | retrieval_only | relevance check unavailable |
| FAQ-018 | Menene zai faru idan ina kan layi lokacin da aka rufe zaɓe? | not_confirmed | contested |
| FAQ-019 | Zan iya mayar da rajistata zuwa sabon wuri? | retrieval_only | model unavailable |
