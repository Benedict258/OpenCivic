# PRD: OpenAtlas Civic (working title)

*Product requirements for the #AI4Elections Hackathon, Track 3: Inclusive and Multilingual Electoral/Civic Technology. Prepared for Benedict Isaac.*

## 1. Summary

OpenAtlas Civic is a citizen-facing election information assistant built on the OpenAtlas layer. A voter asks a question in Hausa, Yoruba, Igbo or Nigerian English, by typing or by speaking, and gets a plain-language answer in the same language, in text and audio, with the official source passage shown. If the sources do not cover the question, or the question is partisan, it says so and declines.

Text and voice are equal first-class ways to use the product. Neither is the default.

## 2. Problem

Nigeria's 2027 general election is close: INEC's revised timetable puts the presidential and National Assembly elections on 16 January 2027 and the governorship elections on 6 February 2027, under the new Electoral Act 2026. The information voters need is mostly published in English text, and it reaches many of them poorly.

- **Late change, conflicting readings.** The Electoral Act 2022 was replaced in 2026 and the election dates moved. Analysts disagree on details such as whether voters can use a downloaded voter card.
- **English-first information.** Laws and election material are mainly in English. Translation of laws is only now being planned, and election vocabulary in Hausa, Yoruba and Igbo is still being drafted.
- **Misinformation in local languages.** Political information travels mostly on social media and WhatsApp, while fact-checking and moderation remain largely English-focused.
- **Literacy and access.** Nigeria's 2024 household survey put national literacy at 60.9% (women 56%). Only about a third of rural adults use mobile internet against two thirds of urban adults, and 40% of Nigerian women use basic phones.
- **Disability gaps.** Over 19 million Nigerians live with disabilities, but only about 55,000 were registered as voters with disabilities in 2023.
- **Stakes.** In 2023, 939,278 of 24,965,218 votes were rejected (3.8%), and turnout was just under 27%.

## 3. Users

- **Primary:** voters who do not read English comfortably, including first-time voters and voters in Hausa-speaking communities.
- **Primary:** voters who prefer to listen, or who cannot read print, including blind and low-vision voters.
- **Secondary:** community helpers, journalists and civil society volunteers who explain the process to others.

## 4. Goals and non-goals

**Goals**

- Give accurate, cited answers about how the election process works, in four languages, as text and audio.
- Make it clear when something is not confirmed, instead of guessing.
- Work on low-end phones and weak connections.
- Meet the hackathon's responsible-AI, privacy and nonpartisan requirements.

**Non-goals**

- No advice on who to vote for, no candidate or party comparisons, and no opinions on results.
- No legal advice and no replacement for INEC's official channels.
- No collection of voter personal data and no connection to INEC systems.
- No model training or fine-tuning in the sprint.

## 5. Features

**Core**

1. Question answering over an approved library of public documents (Electoral Act 2026, INEC timetable and published guidelines), answering only from retrieved passages.
2. Four languages: Hausa, Yoruba, Igbo and Nigerian English, for questions and answers.
3. Text and voice in and out, with a simple/detailed toggle on every answer.
4. Source card: the exact passage and document date shown with each answer.
5. Refusals: partisan questions, questions outside the sources, and conflicting sources get a clear 'not confirmed' response with a pointer to INEC's official channels.
6. Report a wrong answer, using the SDK's issue-reporting function.
7. Privacy by design: random session IDs and no stored voice recordings.

**Next**

- Election glossary layer: terms such as BVAS, accreditation and collation explained in each language, shown beside the English term and labelled as a draft that improves with corrections.
- Accessibility modes: screen-reader-friendly layout, large text, high contrast, and a fully audio path.
- 'What changed' explainer for the Electoral Act 2026 and the new dates.
- Shareable answer card with audio, for WhatsApp.

**Stretch**

- 'Check what I received': the user pastes text or a voice note and the tool says whether it matches, contradicts, or cannot be checked against the approved sources. Procedural claims only. Framed as helping voters who cannot easily verify things in English, to stay clear of Track 1.

## 6. Core user journey

1. The voter opens the app and picks a language, or lets it detect one.
2. They type or speak a question.
3. Speech is transcribed and the text is cleaned.
4. The system retrieves relevant passages from the approved library.
5. The model writes a short answer in the voter's language, using only those passages.
6. The app shows the answer and the source passage, and can read the answer aloud.
7. The voter can switch to simple or detailed, share the answer, or flag it as wrong.
8. If nothing relevant is found, or the question is partisan, the app declines and points to official channels.

## 7. Requirements

**Functional**

- Every factual answer carries at least one source passage and date.
- The assistant must not answer from model memory when no passage is retrieved.
- Language of the answer matches the language of the question unless the user changes it.
- Audio output is available for every answer where the speech model supports the language, and clearly labelled where it is experimental.
- Partisan, persuasive or candidate-comparison requests are refused.

**Non-functional**

- Usable on low-end browsers and weak connections, with lightweight pages and replayable audio.
- Keyboard and screen-reader accessible.
- No personal data stored. Anonymous session IDs only.

## 8. Responsible AI, privacy and data

- Data: only public INEC and legal documents, plus synthetic test data, as the hackathon requires.
- Neutrality: the system describes procedure and never persuades.
- Transparency: answers are traceable to a source, and uncertainty is stated.
- Feedback: a visible way to report errors, reviewed during testing.
- Privacy: voice is processed for transcription and not retained.

## 9. Testing and evidence

- A fixed test set of questions per language, checked against the source documents for accuracy.
- Hausa and English tested fully. Yoruba and Igbo tested more lightly, and the limits stated openly.
- Test cases for refusals, conflicting sources and out-of-scope questions.
- Accessibility checks with a screen reader and at large text sizes.
- Results and known errors reported honestly in the final submission.

## 10. Constraints and risks

- The N-ATLaS models are non-commercial and limited to 1,000 active users per 30 days. The post-hackathon path has to be described with that in mind.
- Speech output for Hausa, Yoruba and Igbo is experimental and may vary in quality. First calls may be slow.
- Sources may conflict or change, so the approved library needs a clear update process.
- Yoruba and Igbo answers need native-speaker review, which the team may not be able to provide.
- A basic-phone user without a data connection is not reached by a web app. SMS or USSD is a documented next step, not part of the sprint.
- Eligibility: confirm with the organisers that the NAIC submission does not affect hackathon eligibility.

## 11. Open decisions

- Product name.
- Final list of approved source documents.
- How much Yoruba and Igbo testing the team can support.
- Whether 'check what I received' stays as a stretch feature.
- Team roles for Benedict, Baridomaka and Amanda.
