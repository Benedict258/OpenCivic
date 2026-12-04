# PRD: OpenCivic

Product requirements for the #AI4Elections Hackathon, Track 3: Inclusive and Multilingual Electoral/Civic Technology.
Prepared for Benedict Isaac.

## 1. Summary

OpenCivic is a citizen-facing election information assistant. It uses N-ATLaS, Nigeria's open multilingual language and speech models, through the OpenAtlas SDK (`@openatlas/sdk`). A voter asks a question in Hausa, Yoruba, Igbo or Nigerian English, by typing or by speaking, and gets a plain-language answer in the same language, in text and audio, with the official source passage shown. If the sources do not cover the question, or the question is partisan, it says so and declines.

Text and voice are equal first-class ways to use the product. Neither is the default.

## 2. Problem

Nigeria's 2027 general election is close. INEC's revised timetable puts the presidential and National Assembly elections on 16 January 2027 and the governorship elections on 6 February 2027, under the new Electoral Act 2026. The information voters need is mostly published in English text, and it reaches many of them poorly.

- **Late change, conflicting readings.** The Electoral Act 2026 replaced the Electoral Act 2022, and INEC revised the election dates to fit it [1]. Readings differ on details such as whether a downloaded voter card can be used: PLAC reads Section 47 as still requiring the PVC, while INEC's 2026 guidelines refer to a "PVC/downloadable copy" [2].
- **English-first information.** The Electoral Act 2026 and INEC's guidelines are published in English.
- **Misinformation in local languages.** Election misinformation spreads through social media and WhatsApp, including in local languages, and local-language fact-checking capacity has been limited [3]. In October 2026, 50 media practitioners were trained to detect election misinformation in local languages [4].
- **Literacy and access.** The NBS General Household Survey Panel Wave 5 (2023/24) put national literacy at 60.9% (women 56%), as reported in [5]. GSMA survey data put mobile internet use at 67% of urban men, 46% of urban women, 41% of rural men and 24% of rural women [6]. GSMA's 2025 Mobile Gender Gap report found that 40% of Nigerian women use basic phones, against 29% of men [7].
- **Disability.** Reports of INEC's figures for registered voters with disabilities ahead of 2027 differ (232,658 and 264,798), about 0.23% of the register [8].
- **Stakes.** In the 2023 presidential election, 939,278 of 24,965,218 votes cast were rejected (3.76%), and votes cast were 26.7% of registered voters [9].

Sources for this section:
[1] Channels Television, 26 Feb 2026: https://www.channelstv.com/2026/02/26/inec-releases-revised-election-timetable-presidential-poll-to-hold-jan-16/ (to be replaced with INEC's timetable document once it is in the source library)
[2] PLAC, "Downloadable PVC: What the New Electoral Law Really Says": https://placng.org/i/wp-content/uploads/2026/02/Downloadable-PVC_-What-the-New-Electoral-Law-Really-Says.pdf
[3] IJNet, "How false information threatened Nigeria's presidential election": https://ijnet.org/en/story/how-false-information-threatened-nigeria’s-presidential-election
[4] Sahara Reporters, 30 Oct 2026: https://saharareporters.com/2026/10/30/2027-election-journalists-fact-checkers-trained-detect-fake-news-hausa-yoruba-igbo-other
[5] EUAA, Nigeria country focus (citing NBS GHS-Panel Wave 5): https://www.euaa.europa.eu/print/pdf/node/28788
[6] GSMA: https://www.gsma.com/mobilefordevelopment/blog/rural-women-have-so-much-to-gain-from-mobile-but-are-being-left-behind/
[7] The Guardian Nigeria, reporting GSMA Mobile Gender Gap Report 2025: https://guardian.ng/technology/users-want-long-battery-life-devices-as-40-of-women-opt-for-basic-phones/
[8] AllAfrica, 26 Oct 2026: https://allafrica.com/stories/202610260023.html · The Sun: https://thesun.ng/inec-targets-264798-voters-with-disabilities-for-polls/
[9] Nairametrics, 1 Mar 2023: https://nairametrics.com/2023/03/01/inec-declares-tinubu-winner-of-the-2023-presidential-election/

## 3. Users

- **Primary:** voters who do not read English comfortably, including first-time voters and voters in Hausa-speaking communities.
- **Primary:** voters who prefer to listen, or who cannot read print, including blind and low-vision voters.
- **Secondary:** community helpers, journalists and civil society volunteers who explain the process to others.

## 4. Goals and non-goals

### Goals
- Give accurate, cited answers about how the election process works, in four languages, as text and audio.
- Make it clear when something is not confirmed, instead of guessing.
- Work on low-end phones and weak connections.
- Meet the hackathon's responsible-AI, privacy and nonpartisan requirements.

### Non-goals
- No advice on who to vote for, no candidate or party comparisons, and no opinions on results.
- No legal advice and no replacement for INEC's official channels.
- No collection of voter personal data and no connection to INEC systems.
- No model training or fine-tuning in the sprint.

## 5. Features

### Core
1. Question answering over an approved library of public documents (Electoral Act 2026, INEC timetable and published guidelines), answering only from retrieved passages.
2. Four languages: Hausa, Yoruba, Igbo and Nigerian English, for questions and answers.
3. Text and voice in and out, with a simple/detailed toggle on every answer.
4. Source card: the exact passage and document date shown with each answer.
5. Refusals: partisan questions, questions outside the sources, and conflicting sources get a clear "not confirmed" response with a pointer to INEC's official channels.
6. Report a wrong answer, using the SDK's issue-reporting function.
7. Privacy by design: random session IDs and no stored voice recordings.
8. Interpretation note on every answer: it is information drawn from INEC documents, not an official ruling or legal advice, with a pointer to INEC's official channels.
9. Personal-details notice: users are told not to enter personal details such as voter ID numbers, and question text is never stored without consent.

### Next
- Election glossary layer: terms such as BVAS, accreditation and collation explained in each language, shown beside the English term and labelled as a draft that improves with corrections.
- Accessibility modes: screen-reader-friendly layout, large text, high contrast, and a fully audio path.
- "What changed" explainer for the Electoral Act 2026 and the new dates.
- Shareable answer card with audio, for WhatsApp.

### Dropped
- "Check what I received" was dropped from scope (decision, 2026-12-03). It overlaps Track 1 (information integrity).

### Planned, not supported
- Nigerian Pidgin. The Track 3 brief lists it, but N-ATLaS chat and speech recognition do not support it, and no native-speaker reviewer has signed off. It is listed as planned and will only be added if a native speaker can sign off.

## 6. Core user journey

1. The voter opens the app and picks a language.
2. They type or speak a question.
3. Speech is transcribed and the text is cleaned.
4. The system retrieves relevant passages from the approved library.
5. The model writes a short answer in the voter's language, using only those passages.
6. The app shows the answer and the source passage, and can read the answer aloud.
7. The voter can switch to simple or detailed, share the answer, or flag it as wrong.
8. If nothing relevant is found, or the question is partisan, the app declines and points to official channels.

## 7. Requirements

### Functional
- Every factual answer carries at least one source passage and date.
- The assistant must not answer from model memory when no passage is retrieved.
- Language of the answer matches the language of the question unless the user changes it.
- Audio output is available for every answer where the speech model supports the language, and clearly labelled where it is experimental.
- Partisan, persuasive or candidate-comparison requests are refused.

### Non-functional
- Usable on low-end browsers and weak connections, with lightweight pages and replayable audio.
- Keyboard and screen-reader accessible.
- No personal data stored. Anonymous session IDs only.

## 8. Responsible AI, privacy and data

- Data: only public INEC and legal documents, plus synthetic test data, as the hackathon requires.
- Neutrality: the system describes procedure and never persuades.
- Transparency: answers are traceable to a source, and uncertainty is stated.
- Feedback: a visible way to report errors, reviewed during testing.
- Privacy: voice is processed for transcription and not retained.
- Law: the system follows the Nigeria Data Protection Act 2023 through data minimisation, no accounts, and a stated retention and deletion rule for the only stored user data (consented feedback text).
- Interpretation: every answer tells the user how to read it (information from INEC documents, not a ruling or legal advice).
- Human oversight: named people review flagged answers, manage errors, handle complaints and address harms. No answer triggers any consequential action, and the system never declares results or the validity of votes.
  - Named reviewers to be confirmed before submission.

## 9. Testing and evidence

- A fixed test set of questions per language, checked against the source documents for accuracy.
- Hausa and English tested fully. Yoruba and Igbo tested more lightly, and the limits stated openly.
- Test cases for refusals, conflicting sources and out-of-scope questions.
- Accessibility checks with a screen reader and at large text sizes.
- A small round of testing with representative users (for example Hausa speakers with limited English), assessed for usability, accessibility and unintended exclusion. The number and kind of testers will be reported honestly.
- Results and known errors reported honestly in the final submission.

## 10. Constraints and risks

- The N-ATLaS models are non-commercial and limited to 1,000 active users per 30 days. The post-hackathon path has to be described with that in mind.
- Speech output for Hausa, Yoruba and Igbo is experimental and may vary in quality. First calls may be slow.
- Sources may conflict or change, so the approved library needs a clear update process.
- Native-speaker reviewers for Hausa, Yoruba and Igbo are being arranged. Until a sign-off is recorded (`docs/reviews/`), all non-English text is labelled as a draft in the app.
- A basic-phone user without a data connection is not reached by a web app. SMS or USSD is a documented next step, not part of the sprint.
- Eligibility: projects that have already received any grant, award or recognition elsewhere are ineligible. Confirm with the organisers that OpenAtlas's NAIC participation does not affect OpenCivic, including if OpenAtlas is recognised before the finale.
- Team category: academia teams need a faculty lead and an HOD approval letter; startup teams need a CAC certificate, at least 60% Nigeria-resident members and Government ID for all members. Every member must be Nigerian-origin, 18 or over, and register individually.

## 11. Sustainability and path beyond the hackathon

The scoring includes scalability, sustainability and feasibility, and the licence cap is the main limit, so this is stated plainly.

- The N-ATLaS licence is non-commercial with a 1,000 active users per 30 days limit. OpenCivic is a non-commercial civic tool, which fits the licence, but it cannot claim national scale on this basis.
- The honest path is a pilot at that scale, with the limit raised only through arrangements with the model owners or partners.
- Documented next steps, not built in the sprint: SMS or USSD for basic phones, more languages and reviewers, and a source library update process owned by named people.
- The #AI4Elections Development Hub is the intended route for further validation and any institutional pilot, which would need written agreements and approvals.
- Hosting may use the Azure credits the programme offers, if awarded.

## 12. Open decisions

- Final list of approved source documents.
- How much Yoruba and Igbo testing the team can support.
- Human oversight roles.
- Team category (academia or startup) and the documents it needs.
- Retention period for consented feedback text.
