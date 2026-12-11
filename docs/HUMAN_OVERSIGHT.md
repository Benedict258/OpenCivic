# Human oversight

OpenCivic informs; it never decides. It does not declare results, judge whether an election or vote is valid, decide anyone's eligibility, or make findings of fraud, and no answer triggers any action. People stay responsible for what it says. This page names who does what.

No role has a named person yet. The team, as recorded in `Checkpoint/01_Project_Overview.md`, is Benedict (team lead, full-stack and agentic AI), Baridomaka "Barry" (backend), Amanda (project manager) and Benedict Isaac Ochai (graphics and UI/UX, a different person from the lead). `DEVELOPMENT_PLAN.md` says the build is done end to end by Benedict. Neither record assigns an oversight role to anyone, so each role below stays open until the team lead assigns it. Nothing in the app or API tells users that a person reviews their report.

## Roles

| Role | Responsibilities | Named person | Back-up |
|---|---|---|---|
| **Output reviewer** | Reviews answers flagged through "Report a problem"; samples unflagged answers from evaluation runs; decides whether an answer is wrong, unclear, or a translation problem | [NEEDS BENEDICT: name the output reviewer, or state that no one is assigned for the prototype] | [NEEDS BENEDICT: back-up, if any] |
| **Error manager** | Fixes confirmed errors at their source (source library, glossary, fixed messages, guard rules, prompts); adds a test case for each fix; logs the fix in `Development.md` | [NEEDS BENEDICT: name the error manager] | [NEEDS BENEDICT: back-up, if any] |
| **Source library owner** | Approves every document added to or removed from `sources/manifest.json`; checks OCR text against the original pages; keeps download URL, date and SHA-256 up to date; reviews the evaluation gold set (`eval/expected.json`) | [NEEDS BENEDICT: name the source library owner] | [NEEDS BENEDICT: back-up, if any] |
| **Complaints contact** | Receives and answers complaints from users and the public; handles requests to delete a report | [NEEDS BENEDICT: name the complaints contact] | [NEEDS BENEDICT: back-up, if any] |
| **Harms lead** | Decides what to do when an answer could disenfranchise someone, be partisan, or cause other harm: can switch the service to retrieval-only or take it offline; records the incident and the response | [NEEDS BENEDICT: name the harms lead] | [NEEDS BENEDICT: back-up, if any] |
| **Language reviewers** | Native-speaker review and sign-off of Hausa, Yoruba and Igbo text (interface, fixed messages, glossary, sample answers), recorded with `docs/reviews/REVIEW_REPORT_TEMPLATE.md` | Hausa: [NEEDS BENEDICT: name or "none yet"]; Yoruba: [NEEDS BENEDICT: name or "none yet"]; Igbo: [NEEDS BENEDICT: name or "none yet"]. No native-speaker sign-off is recorded (`data/review-status.json`) | |

## How it works

1. **Flagged answers.** Reports land in `var/feedback.jsonl` (question and answer text only with the user's consent). The output reviewer reviews them at least daily while the service is live, **once a person has been named to the role** (the tool below exists; no one is assigned yet, so nothing in the app or API tells users their report will be reviewed).
   - **The reviewer tool** runs on the host: `npm run review -- list` (open reports), `show <id>`, `summary`, and `mark <id> <mark> --by <name or role> [--note "text"]`. It is a command-line tool, with no web endpoint, because the service has no sign-in and reports hold consented text.
   - **Marks:** `confirmed` (the answer was in error, as reported), `wrong` (the report is mistaken; the answer was fine), `unclear` (can't tell from what is stored), `needs_native_speaker` (a language reviewer must judge it). A later mark replaces an earlier one. The mark, reviewer, note and date are kept with the report, and are deleted with it.
   - Reports without the consent box ticked hold no question or answer text, so a reviewer can only mark them from the metadata (language, status, problem type, passages cited).
2. **Confirmed errors.** The error manager fixes the cause, adds a regression case to the tests or the evaluation, re-runs `npm test` and `npm run eval`, and logs the change.
3. **Harm.** If an answer could stop someone from voting, misstate a rule or date, or read as partisan, the harms lead can immediately set `MODEL_MODE` so only official passages are shown (no generated text), or stop the service, and then follows up as above.
4. **Complaints and deletion.** Complaints go to the complaints contact. A reporter can delete their report with its ID; reports are deleted automatically after 30 days.
5. **Source updates.** No document enters the library without the source library owner's approval, and every change produces a new library version that answers report.

## Contact

[NEEDS BENEDICT: the complaints contact channel to publish (no contact address is recorded in the repository)]

Until a channel is published, a user can report a problem with an answer through "Report a problem" in the app. On the free Render host those reports are lost whenever the service restarts, is redeployed or goes to sleep, and they cannot be read there (see `docs/PRIVACY.md`).

## Escalation

[NEEDS BENEDICT: who decides when roles disagree, and who may take the service offline]

## What a stored report contains

Always: report ID, time received, answer ID, language, answer status, IDs of the passages cited, library version, which provider wrote the answer, the problem type (`wrong`, `unclear`, `translation`, `audio`, `other`), the reporter's optional note, whether they consented, and (once a reviewer has looked) the review mark, reviewer, note and date. Only if the consent box was ticked: the question and the answer text. No IP address, session ID or browser ID is stored with it.

Before anything is stored or forwarded, the note, question and answer text pass through the same personal-data patterns as questions (email, Nigerian phone number, 11-digit ID number, 19-character voter ID). Matches are replaced with `[removed: <kind>]`. The patterns are broad and can miss other personal details (a name, an address), so a reviewer should still treat reports as sensitive. Reports are deleted after 30 days or on the reporter's request.
