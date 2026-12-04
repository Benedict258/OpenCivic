# Development Plan: OpenCivic

Scope and order of work for the #AI4Elections Hackathon build sprint. It sets out what gets built, in what order, and what "done" means. It deliberately has no dates.

## 1. Working principles

- **Vertical slice first.** Get one question answered end to end, with a source, before widening.
- **Core before next, next before stretch.**
- **Tests alongside the build,** not at the end.
- **Honest limits** are written into the interface and the submission as they are discovered.
- **Repo conventions:** keep a `Development.md` in the repo that logs every change and why. Commit messages and pull requests carry no AI attribution lines.

## 2. Team

The build is done end to end by Benedict (team lead). Work is not split by team member.

Each person must register individually for the hackathon, and the team cannot change after it starts.

Human oversight roles (who reviews flagged answers, owns the source library, and handles complaints) are to be named before submission.

### Eligibility checklist
- [ ] Team category chosen. Academia: faculty lead and HOD approval letter. Startup: CAC certificate, at least 60% Nigeria-resident members, Government ID for all members.
- [ ] Every member is Nigerian-origin, 18 or over, and registered individually.
- [ ] Application is in English.
- [ ] Organisers confirmed that OpenAtlas's NAIC participation does not affect OpenCivic, and whether work before the sprint is acceptable.

## 3. Workstreams

### WS1. Source library
- Choose the approved documents (Electoral Act 2026, INEC timetable and published guidelines).
- Write the source manifest with titles, URLs, versions and dates.
- Build the ingestion pipeline: extraction, OCR where needed, text cleaning, passage splitting with page and position.
- **Done when:** every approved document is indexed, and a passage can be traced back to its page.

### WS2. Retrieval
- Build the keyword and embedding search.
- Add the step that restates a local-language question as an English search query.
- Set a relevance threshold.
- **Done when:** the test questions retrieve the expected passage at an acceptable rate in Hausa and English, with the gap in Yoruba and Igbo recorded.

### WS3. Answer composer and guard
- Prompt instructions for grounded answers, citation checks and the "not found" marker.
- Simple and detailed modes.
- Refusal rules for partisan and legal-advice questions, and conflict handling with both sources shown.
- Write and review the fixed refusal and "not confirmed" messages in four languages.
- **Done when:** the refusal and out-of-scope test cases pass.

### WS4. Web app (text)
- Language picker, text input, answer view, source card with highlight, toggle, report button.
- Loading, not-confirmed, refused and error states.
- Interpretation note on every answer, and a "don't enter personal details" notice beside the input.
- **Done when:** a voter can ask a text question and see a cited answer on a low-end phone browser.

### WS5. Voice
- Microphone capture, transcription with the chosen language, and a visible transcript the voter can correct.
- Audio output with the optional speech function, labelled where experimental, with a text fallback.
- **Done when:** the full voice journey works in English and Hausa, with limits noted for Yoruba and Igbo.

### WS6. Accessibility and privacy
- Screen-reader support, large text, high contrast, keyboard operation and the full audio path.
- Anonymous sessions, no stored audio, rate limits, API key kept on the server.
- Retention and deletion rule for consented feedback text, in line with the Nigeria Data Protection Act 2023.
- Secrets out of the repository, dependency checks, input validation.
- Confirm whether the OpenAtlas gateway retains audio.
- **Done when:** the app passes a screen-reader check and a large-text check, and the privacy note matches what the system does.

### WS7. Feedback
- Report button wired to the SDK's issue-reporting function and the local store, with the optional consent box.
- **Done when:** a flagged answer appears in the feedback store with the expected fields.

### WS8. Testing and evidence
- Test sets per language: questions, expected behaviour and expected passages.
- Runner and accuracy report.
- Review of Hausa and English answers by team members who speak them, lighter checks for Yoruba and Igbo.
- A small round of testing with representative users (for example Hausa speakers with limited English), checking usability, accessibility and unintended exclusion.
- **Done when:** the report covers accuracy, refusals, conflicts and known errors, and can go into the submission.

### WS9. Submission package
- Working prototype link, technical notes, testing evidence, privacy and safety note, and the two-minute demo video.
- The privacy and safety note also states limitations, the human oversight roles, and the safeguards and conditions required before any further testing or pilot.
- A short sustainability section covering the licence cap and the path beyond the hackathon (see the PRD).
- **Done when:** every required item is ready and a person who has not seen the project can follow it.

## 4. Order of work

1. **Foundations:** WS1 source library and WS2 retrieval basics, alongside a bare web app that calls the API.
2. **First slice:** one text question answered end to end with a source (WS3 and WS4 basics).
3. **Widen the core:** all four languages, simple and detailed modes, refusals, conflict handling, the full text journey.
4. **Add voice:** WS5.
5. **Harden:** WS6 accessibility and privacy, WS7 feedback.
6. **Prove it:** WS8 testing runs, fixes, and the accuracy report.
7. **Package:** WS9 submission.
8. **Next features,** only if the core is stable: glossary layer, "what changed" explainer, shareable cards.

"Check what I received" was dropped from scope. Pidgin is planned, not supported, unless a native speaker can sign off.

## 5. Dependencies

- WS3 needs WS1 and WS2.
- WS4 needs WS3 for real answers, and can start with a mock.
- WS5 needs the text journey working first.
- WS8 can start as soon as WS1 has a library, since test questions come from the documents.
- WS9 needs everything else.

## 6. Cut line

If the work runs ahead of capacity, drop in this order:
1. Shareable answer cards
2. Glossary layer (the glossary data still feeds cross-language retrieval)
3. "What changed" explainer
4. Yoruba and Igbo depth (keep them supported but label the limited testing)

Never cut: cited answers, refusals, the "not confirmed" state, privacy rules, the test report and the demo video.

## 7. Definition of done for the submission

- [ ] Working prototype that answers questions in the supported languages as text and audio
- [ ] Every answer cites a source passage and date
- [ ] Refusals and "not confirmed" states work
- [ ] No voice recordings stored, anonymous sessions only
- [ ] Test report with accuracy, errors and limits
- [ ] Technical notes and architecture description
- [ ] Privacy and safety note
- [ ] Two-minute demo video
- [ ] Only public or synthetic data used, and nothing partisan
- [ ] Human oversight roles named, and limitations and safeguards for further testing documented
- [ ] Representative-user testing done and reported
- [ ] Nigeria Data Protection Act 2023 handling and retention rule stated

## 8. Open items

- Approved source list.
- Web framework, hosting provider and embedding model.
- Native-speaker review for Yoruba and Igbo.
- Team category (academia or startup) and its documents.
- Naming of the human oversight roles.
- Retention period for consented feedback text.
- Confirm with the organisers that the NAIC submission does not affect hackathon eligibility.
