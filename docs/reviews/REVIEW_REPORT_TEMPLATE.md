# Language review report

Copy this file to `docs/reviews/<language>-<YYYY-MM-DD>.md` for each review. When the outcome is a sign-off, set the matching scopes to `true` in `data/review-status.json` and list this file's name under that language's `reports`. The app shows draft labels for every scope that is not signed off.

Reviewer names are recorded here, in the documentation, and never in code.

## Reviewer

- Name: 
- Language reviewed (Hausa / Yoruba / Igbo / Pidgin):
- First language: yes / no
- Relevant background (optional):
- Consent to be named in the submission: yes / no

## Review

- Date:
- Library version (from the app or `/api/health`):
- Code version (git commit):

## Scope

Tick what was reviewed:

- [ ] Interface text (`web/src/i18n.ts`)
- [ ] Fixed messages: refusals, "not confirmed", conflicting sources, retrieval-only (`src/core/messages.ts`)
- [ ] Glossary terms (`data/glossary.json`)
- [ ] Sample answers (list the questions and library version used)
- [ ] Evaluation questions in this language (`data/synthetic/voter_info_faq_multilingual.csv`)

## Findings

| Item | Problem | Suggested correction | Severity (minor / changes meaning / harmful) |
|---|---|---|---|
| | | | |

## Outcome

- [ ] Signed off as is
- [ ] Signed off after the corrections above were applied (commit: )
- [ ] Not signed off (reason):

Reviewer confirmation: 
Recorded by:
