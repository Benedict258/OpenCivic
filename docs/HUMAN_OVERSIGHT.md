# Human oversight

OpenCivic informs; it never decides. It does not declare results, judge whether an election or vote is valid, decide anyone's eligibility, or make findings of fraud, and no answer triggers any action. People stay responsible for what it says. This page names who does what.

Names are placeholders until the team lead confirms them.

## Roles

| Role | Responsibilities | Named person | Back-up |
|---|---|---|---|
| **Output reviewer** | Reviews answers flagged through "Report a problem"; samples unflagged answers from evaluation runs; decides whether an answer is wrong, unclear, or a translation problem | [TO BE NAMED] | [TO BE NAMED] |
| **Error manager** | Fixes confirmed errors at their source (source library, glossary, fixed messages, guard rules, prompts); adds a test case for each fix; logs the fix in `Development.md` | [TO BE NAMED] | [TO BE NAMED] |
| **Source library owner** | Approves every document added to or removed from `sources/manifest.json`; checks OCR text against the original pages; keeps download URL, date and SHA-256 up to date; reviews the evaluation gold set (`eval/expected.json`) | [TO BE NAMED] | [TO BE NAMED] |
| **Complaints contact** | Receives and answers complaints from users and the public; handles requests to delete a report | [TO BE NAMED] | [TO BE NAMED] |
| **Harms lead** | Decides what to do when an answer could disenfranchise someone, be partisan, or cause other harm: can switch the service to retrieval-only or take it offline; records the incident and the response | [TO BE NAMED] | [TO BE NAMED] |
| **Language reviewers** | Native-speaker review and sign-off of Hausa, Yoruba and Igbo text (interface, fixed messages, glossary, sample answers), recorded with `docs/reviews/REVIEW_REPORT_TEMPLATE.md` | [TO BE NAMED per language] | |

## How it works

1. **Flagged answers.** Reports land in `var/feedback.jsonl` (question and answer text only with the user's consent). The output reviewer reviews them at least daily while the service is live.
2. **Confirmed errors.** The error manager fixes the cause, adds a regression case to the tests or the evaluation, re-runs `npm test` and `npm run eval`, and logs the change.
3. **Harm.** If an answer could stop someone from voting, misstate a rule or date, or read as partisan, the harms lead can immediately set `MODEL_MODE` so only official passages are shown (no generated text), or stop the service, and then follows up as above.
4. **Complaints and deletion.** Complaints go to the complaints contact. A reporter can delete their report with its ID; reports are deleted automatically after 30 days.
5. **Source updates.** No document enters the library without the source library owner's approval, and every change produces a new library version that answers report.

## Contact

[TO BE ADDED: complaints contact channel]

## Escalation

[TO BE CONFIRMED: who decides when roles disagree, and when to take the service offline]
