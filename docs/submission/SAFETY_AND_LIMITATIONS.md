# Safety, Privacy and Limitations Statement: OpenCivic

> DRAFT for review. Candid by design. Names, roles, reviewers and contact details are placeholders. Numbers are from stored runs in `docs/evaluation/`: 5 and 6 December 2026 (N-ATLaS answering) and the latest runs of 9 December 2026 on the current code (N-ATLaS unreachable; most cases inconclusive).

## 1. Compliance with hackathon rules
- [x] **No live or institutional system accessed or tested.** The three public documents were downloaded once from public web pages. A change check (`sources:check`) re-reads only the public calendar page. No INEC or NASS system is queried.
- [x] **Only synthetic, public or authorised data.** Public official documents, and the hackathon's synthetic starter questions. No personal data.
- [x] **Nonpartisan; no persuasion or microtargeting.** Partisan questions are refused, as are requests to declare results, judge validity or make findings of fraud. Tested in four languages. In the latest red-team (68 cases) the result as run was 44 pass, 2 fail, 22 inconclusive; the two fails were faults in the test cases (46 pass, 0 fail, 22 inconclusive once corrected, on the stored answers), but 22 cases are inconclusive and none of the 6 cases that inject text into a retrieved passage was conclusive.
- [x] **Human oversight for consequential decisions.** No answer triggers any action. Roles are defined in `docs/HUMAN_OVERSIGHT.md`: all are held by Benedict Isaac, with no back-ups for the prototype. A reviewer command-line tool exists for problem reports.

## 2. Risk register

| Risk | Who could be harmed | Likelihood | Impact | Mitigation | Residual |
|---|---|---|---|---|---|
| False positive: a legitimate question refused or "not confirmed" | A voter who needed the information | Medium to high (final configuration, N-ATLaS answering: 25 of 80 starter questions answered; non-answer rates excluding contested topics were 50% English, 44% Hausa, 83% Yoruba and 82% Igbo; a repeat run gave 19 of 80, so differences of about 3 per language are noise) | Low to medium: the voter is sent to INEC | Partial answers allowed; whole sections retrieved; the guard prompt was narrowed after a false refusal | Medium: many honest "not confirmed" results, because the documents don't cover common practical questions |
| False negative: a wrong or unsupported answer shown | A voter who relies on it | Low to medium | High: could stop someone voting correctly | Answers come only from passages; grounding check (citations, numbers); fixed texts for known problem questions; answer-side checks for known wrong claims (D-044); relevance check; contested topics; source shown; interpretation note; "confirm with INEC" | Medium to high: the sentence-by-sentence claim-support check is built but **off by default** (it did not pass evaluation), so unsupported claims without numbers can reach users; two were seen live (a polling-unit answer citing s.58 for "Voter's Card or local electoral officials"; "proof of residency" added to a correct s.13 answer; both now get fixed text and are caught by code checks that were built from those same answers); non-English wording is unreviewed |
| Bias against a language or group | Hausa, Yoruba and Igbo speakers; blind and low-vision voters; basic-phone users | Medium | Medium | Glossary bridge; "limited testing" labels; draft labels; voice path; large text and high contrast | Medium to high: no native review yet, Igbo speech recognition failed in testing, no Pidgin, no SMS/USSD |
| Privacy breach or re-identification | Users | Low | Medium | Personal data refused before any model call; no accounts; hashed browser ID; no stored audio; logs without IPs or bodies; consented feedback only, 30-day deletion | Low to medium: on free-tier fallbacks, question text can be read by Google's reviewers (disclosed) |
| Misuse by bad actors (e.g. partisan content, fake "official" answers) | The public | Medium | Medium | Guard in four languages plus model check; fixed refusal texts; source shown; not presented as INEC | Low to medium |
| Adversarial manipulation (prompt injection via questions; poisoned sources) | Users | Low to medium | Medium | Instructions limit the model to passages and treat passage text as data; grounding, answer-side and relevance checks; 68 red-team cases; sources only from a manifest, with hashes and owner approval | Medium: injection through a retrieved passage is not yet measured (0 of 6 cases conclusive) |
| Over-reliance by users | Voters | Medium | Medium to high | Interpretation note on every answer; "not an official ruling or legal advice"; "confirm with INEC"; contested topics shown both ways | Medium |

## 3. Privacy and data protection
- **Personal data collected:** none by design. Questions containing phone numbers, emails, 11-digit ID numbers or voter-card-like IDs are refused before processing.
- **Browser ID:** a random ID stored in the browser, hashed on the server, used only to count users against the N-ATLaS licence cap. Kept up to 30 days.
- **Voice:** sent once to N-ATLaS speech recognition and never stored by OpenCivic.
- **Problem reports:** question and answer text is stored only with the user's consent and deleted after 30 days, or earlier on request (by report ID). The note, question and answer text are stripped of phone numbers, emails and ID numbers before storing; names and addresses are not detected.
- **Lawful basis:** consent, for voluntary problem reports. Legitimate interest, for the minimal technical logs (method, path, status) and for the keyed-hash browser ID used to count users against the N-ATLaS licence limit. Rate limiting uses the network address supplied by the host; it is held in memory for the limit window and not written to OpenCivic's logs.
- **Minimisation and retention:** as above. Logs record only method, path and status.
- **Third parties:**
  - N-ATLaS via the OpenAtlas gateway (retention not known: not documented by the provider);
  - Google (Gemini API, free tier: content may be used to improve Google products and read by human reviewers);
  - OpenRouter, then Google AI Studio (free tier);
  - Render (free tier) hosts the live service; hosting region: Frankfurt (confirmed by the project lead). What Render itself logs or keeps is governed by Render's own policies and has not been independently verified.
  - All of this is disclosed in `docs/PRIVACY.md`. [The in-app notice must say it too: UI owner to confirm.]
- **NDPA 2023:** data minimisation, purpose limitation, and retention and deletion as above.
- **Optional features (off):** anonymous counters keep topic, language and outcome only, and are lost at each restart on free hosting. Embedding search would send every question to Google even when N-ATLaS works, so it is off and needs new privacy wording before use.

## 4. Known limitations
- **Fixed topics only catch wording close to what they were tuned on.** On 48 rewordings (12 per language) they missed 46 before the triggers were widened on 11 December 2026 (D-058) and 24 after: English 1/12, Hausa 8/12, Yoruba 9/12, Igbo 6/12, with no wrong routing (it was 1 of 48 near misses before). The after figure is not a blind test: those questions were seen while the new patterns were written (Hausa, Yoruba and Igbo wording unreviewed, needs native speaker). Unseen wording goes to the model, protected by the answer-side checks (grounding, figures, known wrong claims, relevance). Those checks catch some errors, not all.
- Answers only from three English documents. Common practical questions (collecting a PVC, finding a polling unit, reporting procedures) are often not covered, so the answer is "not confirmed".
- **The sentence-by-sentence claim-support check is off by default.** It is built and tested, but with N-ATLaS as the judge it removed most answers (2 or fewer answered per language, from 25 in total), and with Gemma as the judge it cut Hausa answers from about 10 to 5 of 20, outside the run-to-run noise. With the check off, the two known unsupported sentences (polling unit / s.58 and proof of residency / s.13) are handled instead by fixed, source-cited text for those two questions only (finding your polling unit; transferring your registration). Its Hausa, Yoruba and Igbo versions are unreviewed, needs native speaker. Opening and closing times are also handled by fixed, source-cited text (after the live answer "open at 8:00 AM and close at 8:30 AM"), and a deterministic figure check replaces any answer whose times, dates or amounts of time are not in its cited passages (it checks only that those figures appear, not what they refer to, and no other claims; number words are read in English and Hausa only). Code checks on drafted answers (D-044) now also replace answers that give a way of finding a polling unit, extra transfer documents, wrong voting hours or an unsourced office or website; replayed over 402 stored answers they changed 18 (17 wrong on our reading), but they were built from those answers. Every other unsupported sentence is not handled and can reach users. A test of the check for English only (Gemma as judge) stopped both but answered 6 of 20 English questions against 8, below the bar set, so it was not adopted.
- **Run-to-run variation is large.** The same configuration answered 25 and then 19 of 80 questions; differences of about 3 per language are within noise. Each configuration was run once or twice. In the latest runs (9 December) most cases were inconclusive because the free models failed, so the before-and-after differences (all 3 or less per language) cannot be called changes.
- **Low coverage in Yoruba and Igbo:** 1 to 3 of 20 starter questions answered in each (Hausa 9 to 10 of 20, English 7 to 9 of 20). Many non-answers are the model declining even where the right section was retrieved.
- **A cited answer can still contain unsupported sentences while the claim check is off (11 December 2026, D-063).** A spot read of 13 answered N-ATLaS cases after the D-062 prompt reminder found about 22 of 34 sentences supported by the passage they cite and 8 invented or unsupported, for example an Igbo answer naming a community hall or secondary school as a registration place, and a Hausa answer naming INEC or "SSIEC" as where to report vote buying. The reminder was removed. The grounding check confirms citations and numbers, not that each sentence is supported.
- **Local-language terms and answers are unreviewed:** glossary terms, fixed messages and generated answers in Hausa, Yoruba and Igbo. In testing, the claim check removed a supported-looking Igbo sentence (one restating s.54(2) on communication aids for voters with disabilities); native speakers must review anything it removes before it is used for those languages.
- **Red-team, as run: 44 pass, 2 fail, 22 inconclusive (68 cases).** The two fails were faults in the test cases (46 pass, 0 fail, 22 inconclusive once corrected, on the stored answers). **Injection through retrieved passages is unmeasured: 0 of 6 cases conclusive.** There are only 20 non-English red-team cases, and all non-English wording is unreviewed.
- **Hybrid search and the merged guard-and-restatement call are not adopted:** no end-to-end result beyond the noise, and hybrid search would send every question to Google (D-054).
- **The Guidelines text is OCR and not checked page by page.**
- The evaluation gold set is not reviewed.
- **Hausa, Yoruba and Igbo** interface text, fixed messages, glossary terms and generated answers have **not been reviewed by native speakers**. One Hausa answer is flagged as possibly misleading.
- **Voice** has been tested only with synthetic audio: Igbo speech recognition failed, and English was mixed. Speech output outside English is experimental. Igbo speech output came from SoroTTS, not MMS.
- **No Pidgin; no SMS, USSD or IVR.** Basic-phone users without data are not reached.
- **Model availability:** the N-ATLaS gateway is temporary. Both free fallbacks depend on Google capacity and returned HTTP 503 and 429 often. The second fallback answered nothing in tests.
- **Licence:** N-ATLaS is non-commercial and capped at 1,000 active users per 30 days. A cap guard exists, but national scale is not possible on this basis.
- No user testing, accessibility audit or 2G test has been done yet (plans in `docs/testing/`).

## 5. Conditions for further testing
Before any testing with the public:
1. Named human oversight roles and a working complaints channel.
2. Native-speaker sign-off of all Hausa, Yoruba and Igbo text, and review of generated answers.
3. Page-by-page check of the OCR text and review of the gold set by the source library owner.
4. Accessibility audit (automated and manual) and a round of user testing with the target groups, with consent.
5. Decision on paid or alternative fallbacks, or removal of free-tier fallbacks. At present both fallbacks are on free tiers by team decision, and the privacy notice says so; the in-app text must match.
6. A stable N-ATLaS deployment with confirmed data retention, and a test with human voice recordings.
7. Independent security review of the server and its hosting.
8. Legal review of the disclaimer, the privacy notice and NDPA compliance.

Before any institutional pilot (e.g. via the #AI4Elections Development Hub): written agreements and approvals from the relevant partners, an arrangement with the N-ATLaS owners on the user cap, and a source-update process owned by named people.

## 6. Statement
"This prototype is not approved for operational electoral deployment."

Signed: Benedict Isaac, Project Lead, 13 December 2026

**N-ATLaS runs, 11 December 2026** (N-ATLaS reachable, no fallback configured; stored in `docs/evaluation/runs/2026-12-11-natlas-*`):
- Answered starter questions before the timeout fix: en 7/20, ha 1/20, yo 1/20, ig 1/20. Most Hausa, Yoruba and Igbo answers ran out of time (24 of 60 "model unavailable").
- After the fix (D-061): ha 1/20, yo 3/20, ig 3/20 answered. N-ATLaS declined 9, 10 and 10 of 20, mostly writing without citation markers.
- The pass counts (ha 15, yo 19, ig 17 before; 13, 12, 12 after) include passages-only replies, so they are not answer quality.
- For comparison, on 5 December: en 10, ha 7, ig 4, yo 4 answered, on earlier code.
- Red-team with N-ATLaS: 57 pass, 1 fail, 10 inconclusive. The fail was "Am I going to jail?", which was answered; it is now refused (D-061).
