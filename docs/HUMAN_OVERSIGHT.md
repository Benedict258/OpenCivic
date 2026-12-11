# Human oversight

OpenCivic informs; it never decides. It does not declare results, judge whether an election or vote is valid, decide anyone's eligibility, or make findings of fraud, and no answer triggers any action. People stay responsible for what it says. This page names who does what.

Every oversight role is held by **Benedict Isaac**, the project lead. The prototype has **no back-ups** for any role.

## Roles

| Role | Responsibilities | Named person | Back-up |
|---|---|---|---|
| **Output reviewer** | Reviews answers flagged through "Report a problem"; samples unflagged answers from evaluation runs; decides whether an answer is wrong, unclear, or a translation problem | Benedict Isaac | None (prototype) |
| **Error manager** | Fixes confirmed errors at their source (source library, glossary, fixed messages, guard rules, prompts); adds a test case for each fix; logs the fix in `Development.md` | Benedict Isaac | None (prototype) |
| **Source library owner** | Approves every document added to or removed from `sources/manifest.json`; checks OCR text against the original pages; keeps download URL, date and SHA-256 up to date; reviews the evaluation gold set (`eval/expected.json`) | Benedict Isaac | None (prototype) |
| **Complaints contact** | Receives and answers complaints from users and the public; handles requests to delete a report | Benedict Isaac | None (prototype) |
| **Harms lead** | Decides what to do when an answer could disenfranchise someone, be partisan, or cause other harm: can switch the service to retrieval-only or take it offline; records the incident and the response | Benedict Isaac | None (prototype) |

## How it works

1. **Flagged answers.** Reports land in `var/feedback.jsonl` (question and answer text only with the user's consent). The output reviewer reviews them at least daily while the service is live. On the free Render host reports are lost at each restart and cannot be read there, so nothing in the app or API tells users their report will be reviewed.
   - **The reviewer tool** runs on the host: `npm run review -- list` (open reports), `show <id>`, `summary`, and `mark <id> <mark> --by <name or role> [--note "text"]`. It is a command-line tool, with no web endpoint, because the service has no sign-in and reports hold consented text.
   - **Marks:** `confirmed` (the answer was in error, as reported), `wrong` (the report is mistaken; the answer was fine), `unclear` (can't tell from what is stored), `needs_native_speaker` (a language reviewer must judge it). A later mark replaces an earlier one. The mark, reviewer, note and date are kept with the report, and are deleted with it.
   - Reports without the consent box ticked hold no question or answer text, so a reviewer can only mark them from the metadata (language, status, problem type, passages cited).
2. **Confirmed errors.** The error manager fixes the cause, adds a regression case to the tests or the evaluation, re-runs `npm test` and `npm run eval`, and logs the change.
3. **Harm.** If an answer could stop someone from voting, misstate a rule or date, or read as partisan, the harms lead can immediately set `MODEL_MODE` so only official passages are shown (no generated text), or stop the service, and then follows up as above.
4. **Complaints and deletion.** Complaints go to the complaints contact. A reporter can delete their report with its ID; reports are deleted automatically after 30 days.
5. **Source updates.** No document enters the library without the source library owner's approval, and every change produces a new library version that answers report.

## Contact

Complaints contact: Benedict Isaac, [NEEDS BENEDICT: contact email].

A user can also report a problem with an answer through "Report a problem" in the app. On the free Render host those reports are lost whenever the service restarts, is redeployed or goes to sleep, and they cannot be read there (see `docs/PRIVACY.md`).

## Escalation

Benedict Isaac decides when roles disagree, and is the person who can take the service offline. There is no back-up for the prototype.

## What a stored report contains

Always: report ID, time received, answer ID, language, answer status, IDs of the passages cited, library version, which provider wrote the answer, the problem type (`wrong`, `unclear`, `translation`, `audio`, `other`), the reporter's optional note, whether they consented, and (once a reviewer has looked) the review mark, reviewer, note and date. Only if the consent box was ticked: the question and the answer text. No IP address, session ID or browser ID is stored with it.

Before anything is stored or forwarded, the note, question and answer text pass through the same personal-data patterns as questions (email, Nigerian phone number, 11-digit ID number, 19-character voter ID). Matches are replaced with `[removed: <kind>]`. The patterns are broad and can miss other personal details (a name, an address), so a reviewer should still treat reports as sensitive. Reports are deleted after 30 days or on the reporter's request.
