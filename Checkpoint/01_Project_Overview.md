# 01 Project overview

## What it is
OpenCivic (working name) answers questions about how elections work in Nigeria, in **English, Hausa, Yoruba and Igbo**, by typing or speaking. An answer is built only from approved public documents, and the exact source passage is shown with it. If the documents do not cover a question, or disagree, it says so and points to INEC. It never says who to vote for, and never declares results, validity or fraud.

It is not an official INEC service, not an official ruling and not legal advice. It is a prototype, not approved for operational deployment.

## Who it is for
- Voters who do not read English comfortably, first-time voters, and people who prefer to listen.
- Blind and low-vision voters (voice path, large text, high contrast).
- Secondarily, community helpers, journalists and civil-society volunteers.

## Problem it addresses
Voting rules are in English legal text and some are read differently by different bodies. Local-language information is thin. A confident wrong answer could stop an eligible person voting, so the design favours "not confirmed" over guessing. Full problem statement with sources: `docs/submission/PROBLEM_STATEMENT.md`; research: `PRD.md`, `docs/phase1-report.md`.

## Main features
- Four languages, text and voice (speech to text and text to speech through the N-ATLaS gateway; text to speech is Meta MMS).
- Answers only from three official documents (Electoral Act 2026, INEC Regulations and Guidelines 2026 as OCR text, INEC election calendar page), 458 passages.
- Checks on every answer: personal-data refusal, rules and model guard, grounding, figure check, answer-side checks for known wrong claims, relevance.
- Six fixed topics answered by reviewed text with no model call (downloadable card, lost or damaged card, queue at close of poll, finding a polling unit, transferring registration, voting hours).
- Model chain: N-ATLaS, then Gemma 4 (Gemini API), then Gemma 4 31B (OpenRouter), then passages only.
- Privacy by design: no accounts, personal data refused before any model call, hashed browser ID, no stored audio, consented problem reports kept 30 days.
- Optional features, all off by default: orchestrator with tools and follow-ups, hybrid (embedding) search, source fetching and freshness notice, anonymous counters with protected export, low-bandwidth endpoints, status and about endpoints.

## Stage
**Prototype, deployed** on a Render free web service (built from the `Dockerfile` on `main`). The web app is being redone by the owner's design side (`docs/design-handoff/`, committed; captured 5 Dec against API 1.1, so partly stale); the demo is not final. The N-ATLaS gateway is a temporary, owner-run gateway and was unreachable in the latest evaluations.

## Competition context
- **#AI4Elections Hackathon, Track 3: Inclusive and Multilingual Electoral/Civic Technology**, brief 3A (voter-information assistant). The repo is a fork of the organisers' template (upstream remote `Rise-Networks-AI-Labs/-AI4Elections-Hackathon`); organiser material is unchanged under `docs/01_technical_briefs` to `docs/05_templates`, `data/synthetic`, `notebooks`, `src/ai4elections`, `tools`.
- **Submission due 13 December 2026** (from `docs/submission/GAP_TABLE.md`, quoting the general rules). Minimum package: working prototype, public repo, problem statement, methodology, evidence, model card, safety and limitations note, data sheet, AI-tools disclosure, demo video (3 minutes max).
- Judged heavily on documentation, responsible AI, security and privacy. Success criteria in the brief include native-speaker sign-off and usability tests with real users (neither done).
- Winning does not imply approval for deployment.

## Team (as told by the owner on 2026-12-03; not published in the submission drafts, which still say "[NAMES TO BE ADDED]")
- Benedict: team lead, full-stack and agentic AI (GitHub: Benedict258).
- Baridomaka (Barry): backend.
- Amanda: project manager.
- Benedict Isaac Ochai: graphics and UI/UX (a different person from the lead).
Named oversight roles, reviewers and contacts: `Unknown: ask the owner`.

## Dependencies on others
- **OpenAtlas / N-ATLaS** is a dependency (SDK `@openatlas/sdk`), not something OpenCivic is built "natively on". N-ATLaS licence: non-commercial, 1,000 active users per 30 days.
- A confidential concept document exists outside this repository. Do not quote or describe it. There is also a name the owner has told agents never to mention anywhere: `Unknown: ask the owner` what it is, and never write it down.
