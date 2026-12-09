# Problem statement

> DRAFT for review. Every figure is from `PRD.md` §2, with its source.

**Brief.** #AI4Elections Hackathon, Track 3: Inclusive and Multilingual Electoral/Civic Technology. Example problem 3A: a voter-information assistant that *"answers only from approved, cited sources in English, Pidgin, Hausa, Yoruba, Igbo (+ others), text and voice."*

**Users.**
- Voters who do not read English comfortably, including first-time voters and Hausa-speaking communities.
- Voters who prefer to listen or cannot read print, including blind and low-vision voters.
- Secondarily, community helpers, journalists and civil-society volunteers who explain the process to others.

**The pain.**
- **The rules just changed.** The Electoral Act 2026 replaced the Electoral Act 2022, and INEC revised the 2027 dates to fit it: presidential and National Assembly elections on 16 January 2027, governorship and State Assembly elections on 6 February 2027 [1].
- **The rules are in English legal text, and some are read differently.** On whether a downloaded voter card can be used, PLAC reads Section 47 as still requiring the PVC, while INEC's 2026 Guidelines refer to a "PVC/downloadable copy" [2].
- **Misinformation travels in local languages.** Election misinformation spreads through social media and WhatsApp, including in local languages, and local-language fact-checking capacity has been limited [3]. In October 2026, 50 media practitioners were trained to detect election misinformation in local languages [4].
- **Reading and connectivity are uneven.**
  - National literacy is 60.9%, and 56% for women (NBS General Household Survey Panel Wave 5, 2023/24) [5].
  - Mobile internet use ranges from 67% of urban men to 24% of rural women [6].
  - 40% of Nigerian women use basic phones, against 29% of men [7].
- **Disability.** Reports of INEC's figures for registered voters with disabilities ahead of 2027 differ (232,658 and 264,798), about 0.23% of the register [8].
- **The stakes.** In the 2023 presidential election, 939,278 of 24,965,218 votes cast were rejected (3.76%), and votes cast were 26.7% of registered voters [9].

**What OpenCivic does about it.**
- A voter asks how the election process works, in English, Hausa, Yoruba or Igbo, by typing or speaking.
- They get a short answer built only from the Electoral Act 2026, INEC's Regulations and Guidelines 2026 and INEC's election calendar, with the exact passage shown.
- When the documents do not cover a question, or disagree, it says so and points to INEC.
- It never advises who to vote for, declares results or judges validity.

**What it does not solve.**
- People on basic phones without data: SMS/USSD is not built.
- Nigerian Pidgin is not supported.
- Answers have not yet been reviewed by native speakers or tested with users.
- Coverage is limited, and on free-tier models it is unreliable. With the N-ATLaS gateway reachable (5 and 6 December 2026), 25 and then 19 of 80 starter questions got a generated answer. In the latest runs (9 December 2026) the gateway was unreachable and the free fallback models often failed: of 80 starter questions, 12 (before the prompt changes) and 9 (after) got a generated answer, and 35 and 33 were inconclusive because no model could answer; the rest got a "not confirmed" or fixed-topic message pointing to INEC. Run-to-run differences of about 3 per language are noise. Six topics (including voting hours and a lost voter card) are answered by fixed, source-cited text without a model; Hausa, Yoruba and Igbo versions are unreviewed.

Sources: [1] Channels Television, 26 Feb 2026; [2] PLAC, "Downloadable PVC: What the New Electoral Law Really Says"; [3] IJNet; [4] Sahara Reporters, 30 Oct 2026; [5] EUAA citing NBS; [6] GSMA; [7] The Guardian Nigeria reporting GSMA 2025; [8] AllAfrica, 26 Oct 2026; The Sun; [9] Nairametrics, 1 Mar 2023. Full URLs in `PRD.md` §2.
