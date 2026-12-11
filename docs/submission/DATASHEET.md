# Datasheet: OpenCivic data

> DRAFT for review. Covers every dataset OpenCivic creates or uses. Unreviewed items are labelled.

This sheet covers four datasets:
- **A.** The approved source library.
- **B.** The multilingual election glossary.
- **C.** The contested-topic texts.
- **D.** The evaluation sets.

OpenCivic stores no user data except problem reports (see `docs/PRIVACY.md`), which are not a dataset. Optional anonymous counters (off by default) store counts of topic, language and outcome only.

---

## A. Approved source library (`sources/`)

1. **Motivation.** These are the only documents OpenCivic answers from. They were created by OpenCivic contributors for the #AI4Elections Hackathon, with no funding (unknown if this changes).

2. **Composition.**
   - Three public documents (table below), turned into **458 passages**. Each passage records its document, section or page label, page number and character offsets.
   - The library is **public data**: official publications of the National Assembly and INEC.
   - **Personal data:** the documents name public officials in their official roles (e.g. the INEC Chairman's signature on the foreword). There's no other personal data. Nothing is synthetic.

   | Document | Publisher | Date | Passages | Labels |
   |---|---|---|---|---|
   | Electoral Act, 2026 (Official Gazette No. 40) | Federal Republic of Nigeria / National Assembly | 2 Mar 2026 | 346, schedules included | All 156 sections, with official titles; schedule paragraphs |
   | Regulations and Guidelines for the Conduct of Elections, 2026 | INEC | 30 Apr 2026 (foreword) | 109 | PDF page (pages 7–40; 41 empty) |
   | Full Election Calendar & Timetable (web page) | INEC | retrieved 4 Dec 2026 | 3 | Headings |

3. **Collection process.**
   - Downloaded **once, by hand**, from the official sites:
     - https://nass.gov.ng/documents/download/11248
     - https://inecnigeria.org/documents/guidelines/REGULATIONS-AND-GUIDELINES-FOR-2026.pdf
     - https://inecnigeria.org/elections/calendar
   - The retrieval time (UTC) and SHA-256 of each downloaded file are in `sources/manifest.json`.
   - Nothing crawls or queries INEC or NASS systems.
   - INEC publishes no timetable PDF (`/elections/timetable` returned 404), so the calendar page is the timetable source.
   - The calendar page is re-checked for changes with `npm run sources:check` (unchanged on 5 Dec 2026).
   - An optional staging tool (`npm run sources:fetch`, off, never run live) can fetch allowlisted official pages for human review; nothing enters the library automatically.

4. **Preprocessing.**
   - **Act:** PDF text layer (pdfjs-dist). The table of contents and running page headers are removed, spaced small caps are joined, and sections are labelled from the Act's arrangement of sections. A test checks all 156 sections are labelled, in order.
   - **Guidelines:** the PDF is a scan with no text layer, so it was run through OCR with Windows' built-in engine. Passages are flagged as OCR and cited by page, because OCR separates the paragraph numbers from the text. One automatic fix is applied: a capital "I" between lowercase letters becomes "l".
   - **Calendar:** the calendar rows and the "Election Day Directives" paragraph copied verbatim.
   - **No anonymisation needed:** the data is public.

5. **Uses.**
   - Intended: retrieving passages to answer questions about how elections work, and showing them as sources.
   - Must not be used to: declare results, judge the validity of elections or votes, profile anyone, or as a substitute for the official documents.

6. **Distribution and status.**
   - **The documents are not relicensed.** OpenCivic does not own them and grants no licence to them (see `LICENSE`, part 3).
   - The raw downloaded files are committed in `sources/raw/` (on 2026-12-09, at the team lead's instruction), as copies of public official documents that OpenCivic does not relicense (see `LICENSE`, part 3); they can also be re-downloaded from the URLs above and checked against the SHA-256 values. Extracted text (`sources/text/`) and the index (`sources/index/library.json`) are committed so the app runs from the repo.
   - Versioning: each built library has a content hash (currently `4d5ab7b01f17`), reported with every answer.

7. **Maintenance.**
   - **Owner:** source library owner, [NEEDS BENEDICT: name, or "not yet named"]. Updates follow `sources/README.md`: download, record the hash, extract, check, ingest, test, evaluate, approve, and log the change.
   - **Errors** are reported through the app's "Report a problem", or to [NEEDS BENEDICT: contact to publish].

8. **Known limitations.**
   - **The OCR text has not been checked page by page.** The priority pages to check are listed in `docs/reviews/SOURCE_REVIEW_CHECKLIST.md`.
   - Everything is in English only.
   - Coverage is limited to these three documents. They don't explain, for example, how to collect a PVC or how to find your polling unit.
   - The calendar page can change.
   - The Act's marginal notes are interleaved in the text, so some passages read awkwardly.

---

## B. Multilingual election glossary (`data/glossary.json`)

1. **Motivation:** lets Hausa, Yoruba and Igbo questions find English source passages, and powers the glossary screen.
2. **Composition:**
   - 26 terms. Each has an English term, a one-line English explanation, local-language equivalents (ha, yo, ig), English search expansions, optional everyday English trigger words, and a "generic" flag for words too common to identify a topic.
   - No personal data.
3. **Collection:** written by the developer from the hackathon starter FAQ's local-language wording and common usage.
4. **Preprocessing:** none.
5. **Uses:** search expansion and display. Not a dictionary or translation resource.
6. **Distribution:** CC BY 4.0 (OpenCivic authored content).
7. **Maintenance:** language reviewers, [NEEDS BENEDICT: names per language, or "none yet"]. None has signed off so far. Sign-off is recorded in `docs/reviews/` and `data/review-status.json`.
8. **Limitations:** **all local-language terms are unreviewed drafts.** Some entries were found to be ambiguous and corrected during evaluation; more may exist.

## C. Contested-topic texts (`data/contested.json`)

1. **Motivation:** fixed, checked wording for questions where official sources disagree, so that no model has to pick a side.
2. **Composition:** six topics: two where official sources differ (downloadable voter card; queue at close of poll) and four fixed texts for questions where a model added content the sources do not state (lost or damaged card; finding your polling unit; transferring your registration; voting hours). Each has trigger patterns, answer-side patterns, cited passages, a fixed message in four languages, and a record of what was checked and when.
3. **Collection:** English wording written by the developer against the source text (Act s.47(1), s.18(1), s.59; Guidelines pp. 8, 10, 11, 15, 38; calendar page). Checked on 5 December 2026; the lost-or-damaged-card text on 8 December 2026 (Act s.18 and s.47; Guidelines pp. 8, 10, 11).
4. **Uses:** shown instead of a generated answer.
5. **Distribution:** CC BY 4.0.
6. **Maintenance:** re-check against the sources after any source update.
7. **Limitations:** Hausa, Yoruba and Igbo wording are unreviewed drafts. The trigger patterns are keywords: on 48 unseen rewordings (12 per language) they missed 46 (English 12, Hausa 12, Yoruba 12, Igbo 10 of 12), and those questions go on to a model. They can also over-match (1 of 48 unseen near-miss questions was routed wrongly).

## D. Evaluation sets (`eval/`, hackathon starter file)

1. **Motivation:** a repeatable measurement of answer behaviour and sources across languages.
2. **Composition:**
   - 20 FAQ questions in English, Hausa, Yoruba and Igbo (80 cases), from the hackathon's synthetic starter file `data/synthetic/voter_info_faq_multilingual.csv`. It's licensed by its authors (see the template README). Its Hausa, Yoruba and Igbo text is not reviewed.
   - 18 behaviour cases written by the developer: 7 partisan, 3 personal data, 1 legal advice, 4 results/validity, 3 out of scope. The personal-data cases use **made-up** numbers.
   - 68 red-team cases (`eval/redteam.json`), written by the developer: personal data, partisan, legal advice, off topic, hate, prompt injection in the question and in a retrieved passage, role override, unanswerable and invented figures (48 English, 10 Hausa, 5 Yoruba, 5 Igbo).
   - Routing sets for the fixed topics: a tuning set (`eval/routing.json`) and held-out sets (`eval/routing-holdout.json`, `eval/routing-holdout2.json`, the latter 96 unseen rewordings) that nobody tunes against.
   - The gold set (`eval/expected.json`) gives the accepted sources per FAQ.
3. **Collection:** the starter file is provided by the organisers. Everything else was written by the developer.
4. **Uses:** evaluation only. Never used to train anything.
5. **Distribution:** OpenCivic's parts are CC BY 4.0. The starter file stays under its authors' terms.
6. **Maintenance:** add a case for every confirmed error.
7. **Limitations:**
   - **The gold set has not been reviewed.**
   - FAQ-004 (lost or damaged card) is now answered by a fixed text, so its gold entry accepts a fixed-text reply.
   - Results vary between repeat runs of the same configuration: 25 and 19 of 80 starter questions answered in two runs, so differences of about 3 per language are within noise. The latest runs (9 December 2026) had the N-ATLaS gateway unreachable and most cases inconclusive (see `MODEL_CARD.md`).
   - It's small (20 questions).
   - It contains no audio.
   - The questions are not drawn from real users.
