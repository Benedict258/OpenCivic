# OpenCivic: Phase 1 report (research, fact-check, proposed scope)

Status: for Benedict's review. Nothing here is final, and no product code has been written.

---

## 1. What I read, and what's missing or conflicting

**Read**
- Project docs in `OpenCivic/`: `AI_Starter.md`, `Build-Context-Memory.json`, `PRD.md`, the older `PRD OpenAtlas Civic (working title).md`, `ARCHITECTURE.md` and `DEVELOPMENT_PLAN.md`.
- Public hackathon repo `github.com/Rise-Networks-AI-Labs/-AI4Elections-Hackathon`: the README, `00_general_challenge_rules.md`, `track3_inclusive_multilingual_civic_tech.md` and `onboarding_guide.md`.
- `@openatlas/sdk@0.1.2`: its README and type definitions.

**Missing**
- The hackathon confirmation document, and any rule excluding projects that already won a grant or award. I couldn't find either in the workspace, and the public rules I read don't contain the award exclusion. I need your copy.
- The Kaggle endpoint details. You said these are coming.
- I haven't read the hackathon repo's `05_templates/` (MODEL_CARD, SAFETY_AND_LIMITATIONS, DATASHEET), its synthetic data dictionary, or the other track briefs.

**Conflicts**

| # | Conflict | Where |
|---|---|---|
| C1 | The code of conduct says to **"disclose AI-tool assistance in your docs"**. You've said no AI attribution in commits or PRs. These don't directly clash (docs vs commits), but the submission docs need an AI-tools disclosure. | Hackathon onboarding guide |
| C2 | The judging rubric has a sixth criterion your list didn't include: **Inclusion and multilingual (15%)**. Weights: Technical 25, Electoral relevance 20, Cyber/privacy/responsible AI 20, Inclusion and multilingual 15, Scalability 15, Demo and docs 5. | Rules: "Judging rubric (published)" |
| C3 | The Track 3 brief lists **Pidgin**. The PRD excludes it. N-ATLaS chat and speech recognition don't support Pidgin, but the SDK's text-to-speech does (`pcm`). | Track 3 brief, 3A |
| C4 | The submission must be a **public repo forked from the hackathon template**. `OpenCivic/` isn't a git repo yet. | Rules: minimum submission package |
| C5 | The demo video limit is **3 minutes**. The plan says 2 minutes, which is within the limit, so this is fine. | Rules |
| C6 | `Build-Context-Memory.json` still has the generic template's `project_identity` ("BuildContextMemory"), and `AI_Starter.md` forbids editing it. I've appended sessions only. | Project docs |
| C7 | The N-ATLaS terms require **"Powered by Awarri" attribution** wherever its output appears. The PRD and ARCHITECTURE don't mention this. | SDK README |
| C8 | The SDK's `speak()` uses **SoroTTS / Meta MMS-TTS, not N-ATLaS**. The docs call it the SDK's "optional speech function" and never say it isn't N-ATLaS. | SDK types |
| C9 | The submission deadline is **13 Dec 2026** (Demo Day 15–16 Dec). The README also says the hackathon runs "October 2026 to February 2027". The deadline time is "to be confirmed by organisers". | Onboarding guide, rules |

---

## 2. Problem research for Track 3

### What the track asks for
- **Challenge, from the brief:** "Remove barriers to participation: language, disability, digital literacy, distance, low connectivity."
- **Closest example:** 3A, a voter-information assistant that "answers only from approved, cited sources in English, Pidgin, Hausa, Yoruba, Igbo (+ others), text and voice". OpenCivic is a 3A entry. The other examples (low-bandwidth channels, assistive interfaces, a digital literacy coach, an accessibility mapper) overlap with OpenCivic's Next items.
- **Success criteria in the brief:**
  - Accuracy against approved sources.
  - "Target: zero unsupported answers".
  - Per-language quality with native-reviewer sign-off.
  - A WCAG audit.
  - A consented usability test with real users.
  - Works on low-end phones and **2G**.
- **Red lines:** "No invented electoral rules or dates; no generating advice that could disenfranchise; no collecting disability data without consent and need."
- **Starter data:** `voter_info_faq_multilingual.csv`, whose Hausa, Yoruba and Igbo columns are empty ("recruit native-speaker reviewers"), plus synthetic polling-unit and accessibility-barrier files.

### Evidence on the barriers
- **Changed rules.** The Electoral Act 2026 replaced the 2022 Act, and INEC revised the timetable. Whether a downloaded voter card is valid is genuinely contested: PLAC reads Section 47 as still requiring the PVC, while INEC's 2026 guidelines list "PVC/downloadable copy". This is exactly the kind of question where the tool should show both sources and say "not confirmed".
- **Language.** Fact-checking and moderation lean towards English. A Hausa fact-checking publisher says local-language misinformation spreads largely undetected. In October 2026, 50 media practitioners were trained to detect election misinformation in local languages. I found no figures on the size of the gap.
- **Connectivity and devices.** A GSMA survey found Nigerian mobile internet use at 67% for urban men, 46% for urban women, 41% for rural men and 24% for rural women. GSMA's 2025 Mobile Gender Gap report says 40% of women use basic phones, against 29% of men. A web app can't reach basic-phone users without data. That gap is real and the scope should state it.
- **Literacy.** National literacy is 60.9% (women 56%) in the NBS General Household Survey Panel Wave 5 (2023/24). I found this through a secondary source and still need to check the NBS report itself.
- **Disability.** INEC's 2026 figures for registered voters with disabilities conflict (232,658 vs 264,798), and INEC says they are about 0.23% of the register.

### Fact-check of PRD §2
| PRD claim | Status | Action proposed |
|---|---|---|
| Presidential and National Assembly elections 16 Jan 2027, governorship 6 Feb 2027 | Confirmed by several outlets reporting INEC's revised timetable | Keep, citing the INEC timetable document directly |
| Electoral Act 2026 replaced the 2022 Act | Confirmed (signed Feb 2026, per reports) | Keep |
| Analysts disagree on downloaded voter cards | Confirmed (PLAC vs INEC guidelines) | Keep |
| Laws are being translated and election vocabulary in local languages is being drafted | **Not verified** | Remove, or you supply the source |
| Literacy 60.9% (women 56%), "2024 household survey" | Confirmed through a secondary source; the survey is GHS-Panel Wave 5 | Keep, naming the exact survey |
| "About a third of rural adults vs two thirds of urban adults use mobile internet" | **Oversimplified**: GSMA breaks it down by sex (rural 41% men / 24% women; urban 67% / 46%) | Reword with GSMA figures |
| 40% of Nigerian women use basic phones | Confirmed (GSMA 2025, via press) | Keep, citing GSMA |
| Over 19 million Nigerians live with disabilities | **Unclear**: the one INEC-attributed source (2022) frames 19M as *registered voters* | Remove, or you supply the source |
| About 55,000 voters with disabilities registered in 2023 | **Not supported**; INEC's 2026 figures are 232,658 or 264,798 | Remove |
| 939,278 of 24,965,218 votes rejected in 2023 (3.8%) | Confirmed (3.76%) | Keep |
| Turnout "just under 27%" | Confirmed as votes cast ÷ registered (26.7%); accreditation-based turnout is 27.05% | Keep, stating the measure |
| N-ATLaS is non-commercial with 1,000 active users per 30 days | Stated in the SDK README; the primary terms are on a gated Hugging Face page I couldn't read | Keep, citing the N-ATLaS Terms of Use |

---

## 3. Proposed scope and architecture

### Scope
Everything in the PRD, in this priority order: **Core → Next → Stretch**. The plan's "never cut" list stays.

Three scope changes proposed from the research:
1. **Add Pidgin as a labelled partial language.** Text questions would be answered in English, with spoken output in Pidgin. Or keep it excluded and say why. Your call (Q7).
2. **Name 2G and WCAG 2.2 AA explicitly** as acceptance targets, because the track brief uses them.
3. **The "check what I received" stretch item overlaps Track 1** (information integrity). Keep the framing as "compare with sources", or drop it (Q8).

### Architecture (changes from ARCHITECTURE.md in bold)
- **Monorepo, TypeScript, Node 24:**
  - `apps/api`: the Civic API.
  - `apps/web`: a lightweight **offline-capable PWA**.
  - `packages/core`: guard, retrieval, answer composer and citation check.
  - **`packages/models`: the model adapter.**
  - `packages/ingest`: the ingestion pipeline.
  - `packages/eval`: the evaluation harness.
- **Model adapter:** one interface, `chat` / `transcribe` / `speak`, with three providers.
  - `openatlas`: the primary. It uses `@openatlas/sdk`, with `OPENATLAS_BASE_URL` read from config, which is where the temporary Kaggle endpoint goes.
  - `fallback`: swappable and chosen in config.
  - `mock`: deterministic, used by tests and for running with no endpoint at all.
  - Every response carries `provenance {provider, model, attribution}`. The UI shows "Powered by Awarri" **only** when the provider is `openatlas`. Fallback output is labelled with its real model name. Mock output is labelled "Demo mode".
  - Speech output is credited to the TTS engine that actually rendered it (SoroTTS/MMS), not to N-ATLaS.
- **Retrieval:**
  - **BM25 keyword search** over a small JSON index built at ingestion time.
  - **Cross-language query expansion** in two ways: N-ATLaS restates the question as an English query, and a **curated multilingual election glossary** maps local terms to English terms.
  - The glossary is the PRD's "glossary layer" feature, and it keeps retrieval working in mock mode.
  - Embeddings come later, and only if the evaluation shows BM25 plus the glossary falls short.
  - Trade-off: simpler and fully offline-testable, but weaker on paraphrased questions than embeddings.
- **Grounding:** the composer must cite passage IDs, and a post-check rejects any answer with no cited passage or with unknown IDs. A refusal marker produces the "not confirmed" state. This targets the brief's "zero unsupported answers".
- **Guard:** rules first, then an LLM check. Refusal and "not confirmed" messages are fixed and pre-written in each language.
- **Feedback store:** an append-only JSONL file with a retention job.
  - `reportIssue()` sends data to OpenAtlas's correction dataset, so it is called only after the user ticks the consent box.
  - Trade-off: no database to run, but it doesn't suit multiple instances. That's acceptable at pilot scale.
- **Sessions and the licence cap:** the SDK counts each distinct `user` ID toward the 1,000-user cap. A new random ID per visit would count every visit as a new user. My proposal is a random per-device ID that rotates every 30 days and is kept in browser storage, with no link to identity. Your call (Q6).
- **Audio on 2G:** `speak()` returns WAV, which is too heavy for 2G (about 32 KB per second). Options are to compress on the server, which needs ffmpeg as a new dependency, or to make audio tap-to-load. Your call (Q10).
- **Libraries need your approval** (per AI_Starter): Fastify for the API, Preact and Vite for the PWA, Vitest for tests, zod for input validation. All are small and widely used.

### Proposed rewording (OpenAtlas as a dependency): not applied yet
- **PRD §1, current:** "OpenCivic is a citizen-facing election information assistant built on the OpenAtlas layer."
  - **Proposed:** "OpenCivic is a citizen-facing election information assistant. It uses N-ATLaS, Nigeria's open multilingual language and speech models, through the OpenAtlas SDK (`@openatlas/sdk`)."
- **ARCHITECTURE intro, current:** "How the PRD's core features are built on the OpenAtlas layer."
  - **Proposed:** "How the PRD's features are built. OpenCivic is a standalone application. It calls N-ATLaS through the OpenAtlas SDK, behind its own model adapter, which also supports a fallback model and a mock mode."
- **ARCHITECTURE principle, current:** "OpenAtlas is the language layer. Reasoning and transcription go through N-ATLaS via the OpenAtlas SDK. Audio output uses the SDK's optional speech function."
  - **Proposed:** "Models behind an adapter. OpenCivic calls language models only through its own adapter. N-ATLaS via the OpenAtlas SDK is the primary provider. A swappable fallback and a mock sit behind the same interface. Each answer records which provider produced it, and only N-ATLaS output is labelled as N-ATLaS. Speech output comes from the SDK's `speak()` function, which uses SoroTTS / Meta MMS-TTS rather than N-ATLaS, and is credited to that engine."
- **ARCHITECTURE component table:** the "OpenAtlas SDK and gateway | Existing" row becomes "OpenAtlas SDK (`@openatlas/sdk`) | External dependency | Client for N-ATLaS chat and transcription, text repair, issue reporting and speech output". Add a row: "Model adapter | New | Routes model calls to N-ATLaS, fallback or mock, and records provenance".
- **DEVELOPMENT_PLAN §2:** replace the team table and the per-person oversight roles with "Built end to end by Benedict. Human oversight roles to be named before submission."
- **README:** none exists yet. It will use the same wording as the PRD.

---

## 4. What I built or changed
- `OpenCivic/Development.md`: new change log.
- `OpenCivic/docs/phase1-report.md`: this report.
- `OpenCivic/Build-Context-Memory.json`: appended `session_002`. Earlier sessions and `project_identity` are untouched.
- No product code. No edits to the PRD, ARCHITECTURE or DEVELOPMENT_PLAN.

---

## 5. Open questions and decisions for you
1. **Kaggle endpoint:** does it run the OpenAtlas gateway, so the SDK's `baseURL` works directly, or a bare model server? I also need the auth method.
2. **Fallback model:** which provider and model? I'll need its key in `.env`.
3. **AI disclosure (C1):** I suggest no attribution lines in commits or PRs, as you instructed, plus the "AI tools used" section the code of conduct requires in the docs. Do you agree?
4. **Repo:** fork the hackathon template as a public repo. Will you create it, or should I do it with `gh`?
5. **Memory file:** can I replace `project_identity` with OpenCivic's details?
6. **Session ID:** a per-device ID rotating every 30 days, or a new ID per visit? This is the trade-off between the licence cap and linkability.
7. **Pidgin:** add it as a partial language, or keep it out?
8. **"Check what I received":** keep it, given the Track 1 overlap?
9. **Source library:** I propose the Electoral Act 2026, INEC's revised 2027 timetable, and INEC's Regulations and Guidelines 2026, downloaded once by hand. Do you approve, and can you send the official copies?
10. **Audio on 2G:** server compression (ffmpeg) or tap-to-load?
11. **Libraries:** do you approve Fastify, Preact, Vite, Vitest and zod?
12. **PRD fact corrections (§2 table):** do you approve them?
13. **Eligibility:** please send the confirmation document and the award-exclusion rule. Have the organisers ruled on OpenAtlas?
14. **Team:** is Benedict Isaac Ochai registered on the team? Membership can't change after kick-off.
15. **Retention period** for consented feedback text.
16. **Yoruba and Igbo reviewers:** the brief's success criteria expect native-speaker sign-off.

---

## 6. Risks against the rules and judging criteria
| Risk | Criterion | Mitigation |
|---|---|---|
| Building Core, Next and Stretch before the 13 Dec submission deadline | Working prototype required | Keep the plan's cut line; Core is never cut |
| The Kaggle endpoint is temporary (sessions end, cold starts), which could break the live demo | Technical 25% | Mock and fallback modes, plus a recorded demo backup. The fallback is clearly labelled as not N-ATLaS |
| Fallback output mistaken for N-ATLaS | Responsible AI 20% | Provenance on every answer; attribution shown only for N-ATLaS |
| An answer invents a rule or date (a track red line) | Responsible AI, relevance | Grounding post-check, refusal marker, eval set with "zero unsupported answers" as the target |
| Question text sent to OpenAtlas's correction dataset | Privacy 20% | Consent box before `reportIssue()`, stated in the privacy note |
| Kaggle processes user audio and text | Privacy 20% | Disclose in the privacy note. Confirm whether the endpoint retains anything, and whether Kaggle's terms allow serving it |
| Yoruba and Igbo quality without native reviewers | Inclusion 15% | Label as limited and test honestly. Missing reviewers weaken this criterion |
| No basic-phone or SMS reach | Inclusion 15% | PWA offline cache; SMS/USSD documented as a next step |
| Licence cap of 1,000 users per 30 days | Scalability 15% | State it plainly and present the plan as a pilot. Design the adapter so the provider can change |
| Prior-award exclusion if OpenAtlas has been recognised | Eligibility | The rewording makes OpenCivic a separate product with OpenAtlas as a dependency. Still needs the organisers' confirmation |
| Required docs not yet started (MODEL_CARD, SAFETY_AND_LIMITATIONS, DATASHEET) | Submission package | Fill them from the hackathon templates once the repo is forked |
| Stretch item read as a misinformation detector (Track 1) | Relevance and nonpartisan | Framed as "compare with sources", procedural claims only, or dropped |

---

## Sources
- Hackathon repo (rules, Track 3 brief, onboarding): https://github.com/Rise-Networks-AI-Labs/-AI4Elections-Hackathon
- INEC revised timetable: https://www.channelstv.com/2026/02/26/inec-releases-revised-election-timetable-presidential-poll-to-hold-jan-16/ · http://nairametrics.com/2026/02/27/inec-revises-2027-election-timetable-presidential-poll-now-holds-january-16/
- PLAC, downloadable PVC: https://placng.org/i/wp-content/uploads/2026/02/Downloadable-PVC_-What-the-New-Electoral-Law-Really-Says.pdf
- Premium Times, Electoral Act 2026: https://www.premiumtimesng.com/news/top-news/857968-nigerias-electoral-act-2026-what-really-changed-and-what-didnt.html
- Literacy (EUAA citing NBS GHS-Panel Wave 5): https://www.euaa.europa.eu/print/pdf/node/28788
- GSMA, rural women and mobile: https://www.gsma.com/mobilefordevelopment/blog/rural-women-have-so-much-to-gain-from-mobile-but-are-being-left-behind/
- Basic phones (GSMA 2025, via Guardian): https://guardian.ng/technology/users-want-long-battery-life-devices-as-40-of-women-opt-for-basic-phones/
- Voters with disabilities 2026: https://allafrica.com/stories/202610260023.html · https://thesun.ng/inec-targets-264798-voters-with-disabilities-for-polls/
- 19M PWD (ThisDay 2022): https://www.thisdaylive.com/2022/10/20/inec-19-million-nigerians-living-with-disabilities-are-registered-voters/
- 2023 results: https://nairametrics.com/2023/03/01/inec-declares-tinubu-winner-of-the-2023-presidential-election/ · https://www.chathamhouse.org/2023/03/nigerias-election-results-put-disenfranchisement-spotlight
- Local-language misinformation: https://ijnet.org/en/story/how-false-information-threatened-nigeria’s-presidential-election · https://saharareporters.com/2026/10/30/2027-election-journalists-fact-checkers-trained-detect-fake-news-hausa-yoruba-igbo-other
- N-ATLaS model card (gated): https://huggingface.co/NCAIR1/N-ATLaS
- OpenAtlas SDK: https://www.npmjs.com/package/@openatlas/sdk
