# 01 · Product brief: OpenCivic

Sources: `PRD.md`, `README.md`, `ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/PRIVACY.md`. Nothing here is new.

## What it is
- **A nonpartisan election-information assistant for Nigerian voters** (README). "OpenCivic" is a working name (PRD).
- A voter asks how the election process works and gets a short answer built **only from approved public documents**, with the **exact source passage shown**:
  - the Electoral Act 2026;
  - INEC's Regulations and Guidelines for the Conduct of Elections 2026;
  - INEC's election calendar page.
- When the documents don't cover a question, or official sources disagree, it says so and points to INEC (inecnigeria.org).
- Built for the #AI4Elections Hackathon, Track 3 (Inclusive and Multilingual Electoral/Civic Technology).

## What it is not
- Not an INEC service, not an official ruling, not legal advice.
- It never says who to vote for, compares candidates or parties, declares results, or judges whether an election, result or vote is valid.
- **Winning the hackathon does not mean approval for deployment** (hackathon rule).

## Who it serves (PRD §3)
- **Primary:** voters who don't read English comfortably, including first-time voters and Hausa-speaking communities.
- **Primary:** voters who prefer to listen or can't read print, including blind and low-vision voters.
- **Secondary:** community helpers, journalists and civil-society volunteers who explain the process to others.
- **Devices:** low-end phones on weak connections (the Track 3 brief says "low-end phones and 2G").

## Languages
- **English, Hausa, Yoruba and Igbo**, for questions and answers.
- **All Hausa, Yoruba and Igbo text is a draft**: interface, fixed messages, glossary and generated answers. No native speaker has signed it off, and the app shows draft labels until they do.
- **Nigerian Pidgin is planned, not supported.**

## Text and voice are equal channels
Neither is the default. Every flow works by typing and by speaking:
- **Speak:** speech becomes an editable transcript that the user confirms before asking.
- **Listen:** tap to hear the answer. Audio loads only on tap, to save data.

## Nonpartisan stance (enforced in the code)
Questions are refused with fixed, pre-written messages when they:
- ask who to vote for, compare candidates or parties, or predict winners;
- seek personal legal advice;
- ask who won, whether a result or election was valid, or whether fraud or rigging happened.

When official sources disagree (two topics today: using a downloadable voter card, and voters still queuing when the poll closes), the app shows what each source says and asks the user to confirm with INEC. It never picks a side.

## Privacy behaviour (`docs/PRIVACY.md`)
- **No accounts.** The browser keeps one random ID; the server only uses a scrambled (hashed) version of it, to count users against the N-ATLaS licence limit.
- **Personal details are blocked before anything is sent:** phone numbers, emails, ID numbers and voter-card numbers.
- Questions and answers are **not stored**, except in a problem report where the user ticks a consent box. Reports are deleted after 30 days, or on request using the report ID.
- **Voice** is sent once to be turned into text, and is never stored by OpenCivic or sent to a fallback.
- **If a fallback model runs**, the question and the official passages go to Google, or to OpenRouter and its provider Google AI Studio. On these free tiers, Google's human reviewers may read them. This must be said in the app.

## Attribution rules (must be kept in the design)
| What wrote it | How it must be labelled |
|---|---|
| N-ATLaS (the primary model) | "N-ATLaS · Powered by Awarri". Required by the N-ATLaS terms wherever its output appears. |
| A fallback model | Its real model name and host, e.g. "gemma-4-26b-a4b-it, Google Gemini API". **Never** N-ATLaS or Awarri branding. |
| Speech audio | Its own engine, e.g. "Audio: facebook/mms-tts-hau · Meta MMS-TTS". It is not N-ATLaS. |
| No model (refusals, "not confirmed", passages only) | No model label |

## How to describe OpenAtlas
OpenCivic is **its own application**. It **uses N-ATLaS through the OpenAtlas SDK (`@openatlas/sdk`)** as a dependency. Do not describe it as "built natively on the OpenAtlas layer".

## Limits to be honest about
- Answers come only from three English documents. Many practical questions (how to collect a PVC, how to find your polling unit) are not covered, so the answer is "not confirmed".
- Measured non-answer rates are high, especially in Yoruba and Igbo, and **no answer has been reviewed by people yet** (`docs/evaluation/`).
- The automatic checks can miss an unsupported claim that contains no number. One real example is in `03_REAL_EXAMPLES.json`.
- Spoken audio outside English is experimental; Igbo voice failed in testing.
- **Answers can be wrong:** "Always check important details with INEC" (app text).

## The design must NOT imply
- INEC endorsement, partnership, or that this is an official INEC service or website. Use no INEC logo, seal or colours as if official.
- Partner or sponsor logos. The hackathon says institutional partners are named only with written permission.
- Legal advice, an official ruling, or a final word on any rule.
- That answers are verified, guaranteed, accurate or reviewed.
- That fallback answers come from N-ATLaS.
- Support for Pidgin, SMS/USSD, or offline answers.
- National scale. N-ATLaS is licensed non-commercial and capped at 1,000 active users per 30 days.
- Any partisan cue: no party colours, symbols or candidate imagery.
