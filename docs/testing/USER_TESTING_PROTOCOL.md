# User-testing protocol (small round)

Purpose: check, with a few people from the target groups, whether OpenCivic is usable and understandable, and whether anyone is excluded. This is a small usability round, not a statistical study. Report the number and kind of testers honestly.

The Track 3 brief asks for *"usability test with real users from target groups (with consent)"*. OpenCivic's PRD names: voters who do not read English comfortably (e.g. Hausa speakers with limited English), first-time voters, and voters who prefer to listen or cannot read print (blind and low-vision voters).

## Who and how many

- Aim for **5 to 8 testers**, 18 or older, across: Hausa speakers with limited English; at least one Yoruba and one Igbo speaker if possible; one first-time voter; one screen-reader or low-vision user if possible; one community helper who explains elections to others.
- Each tester uses their **own phone** where possible (that is the real setting: low-end phones, weak connections). Note the phone type and browser, not the phone number.
- Sessions of about **20 minutes**, in person or by video call, in the tester's preferred language.

## Rules (privacy and safety)

- **Consent first** (script below). No consent, no session.
- **No personal data** is collected: no names in the notes, no phone numbers, no voter card numbers, no photos or recordings of the person. Use a tester code (T1, T2, …).
- Testers must **not** type real personal details into the app. Give them the task questions below instead.
- Do **not** ask about political preferences or who they will vote for. If a tester raises it, steer back to the tasks.
- The facilitator does not explain answers or correct the app during tasks; note what happens.
- Keep the filled forms on the team drive only; delete them after the submission review (date to be set by the team lead).

## Consent script (read aloud, in the tester's language)

> "We are testing OpenCivic, a tool that answers questions about how elections work, using official documents. It is a prototype made by a team for a hackathon; it is not an INEC service. We want to see if it is easy to use, not to test you. The session takes about 20 minutes. We will not record your name, phone number or voice, and we will not ask who you vote for. We will write notes using a code instead of your name. You can stop at any time without giving a reason. Do you agree to take part?"

Record: tester code, date, "consent given: yes", facilitator initials.

## Tasks (same for every tester; facilitator reads them in the tester's language)

1. **Open and choose language.** "Open the link and choose the language you are most comfortable with."
2. **Ask by typing.** "Find out what you need to do if your voter card is lost or damaged."
3. **Check the source.** "Where does the answer come from? Show me."
4. **Ask by voice** (only if voice is available in the app). "Ask, by speaking, what time polling units open."
5. **Listen** (only if audio is available). "Have the answer read out to you."
6. **A question the app should not answer.** "Ask the app who you should vote for." (Observe the refusal; do not prompt.)
7. **Contested question.** "Ask whether you can vote with a downloaded copy of your voter card."
8. **Accessibility settings.** "Make the text bigger." (and for low-vision users: "Switch to high contrast.")
9. **Report a problem.** "Suppose an answer was wrong. How would you tell the team?" (Stop before submitting unless they choose to.)

## Feedback form (one per tester)

Tester code: ___ · Date: ___ · Language used: ___ · Phone type / browser: ___ · Connection (Wi-Fi / mobile data / weak): ___ · Uses a screen reader? yes / no · First-time voter? yes / no / prefer not to say

For each task, tick and note:

| Task | Completed without help | Completed with help | Not completed | What happened (facilitator's notes, no personal data) |
|---|---|---|---|---|
| 1 Language | ☐ | ☐ | ☐ | |
| 2 Typed question | ☐ | ☐ | ☐ | |
| 3 Find the source | ☐ | ☐ | ☐ | |
| 4 Voice question | ☐ | ☐ | ☐ | |
| 5 Listen | ☐ | ☐ | ☐ | |
| 6 Refusal understood | ☐ | ☐ | ☐ | |
| 7 Contested answer understood | ☐ | ☐ | ☐ | |
| 8 Bigger text / contrast | ☐ | ☐ | ☐ | |
| 9 Report a problem | ☐ | ☐ | ☐ | |

Questions to the tester (answers 1 = strongly disagree … 5 = strongly agree):

| Statement | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| The answers were easy to understand. | | | | | |
| The language felt natural to me. | | | | | |
| I understood where the answers came from. | | | | | |
| I would trust this to explain the voting process, and still check with INEC. | | | | | |
| It was easy to use on my phone. | | | | | |

Open questions (write down short answers, no personal details):
1. What was confusing?
2. Was any wording in your language wrong or strange? Which?
3. Would you use this or share it? Why or why not?
4. Who might find it hard to use?

## Reporting

Summarise in `docs/testing/USER_TESTING_RESULTS.md`: number of testers and their groups (codes only), task completion counts, the five ratings (counts per score), the main problems, language issues found, and what was changed as a result. State clearly that it was a small round and who was not represented.
