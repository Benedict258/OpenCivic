# Hausa, Yoruba and Igbo failure review (DRAFT)

**Status: draft.** Written from evaluation run A (claim check off, translate mode off; `var/eval/2026-12-05-23-43-51.json`) and a model-free retrieval probe. "Should be answerable" is judged against the gold set (`eval/expected.json`), which is a first draft not yet reviewed by the source-library owner, and the questions are from the hackathon starter file, not yet reviewed by native speakers. The proposals in section 2 were applied after runs A–D finished (Benedict, 6 December), as search-only `local_draft` phrases, unreviewed; see `docs/reviews/glossary-additions-2026-12-06.md` and D-031. Section 2 below is the proposal as first written; the applied terms differ in detail (the polling-unit expansions got their own term after the first version broke retrieval for s.58).

## 1. What failed, and where

Run A, FAQ questions, answered / not answered (excluding contested):

| Language | Answered | Model declined | Grounding rejected | Relevance rejected | Contested |
|---|---|---|---|---|---|
| en | 9 | 2 | 3 | 1 | 2 |
| ha | 10 | 5 | 0 | 0 | 2 |
| yo | 3 | 9 | 0 | 0 | 2 |
| ig | 3 | 7 | 0 | 1 | 3 |

(Counts are the failure reasons listed in the run report. They differ slightly from the table totals, which also count "none found".)

Two different problems sit under these numbers.

**A. Retrieval finds the right sources, but the model declines (most cases).** The retrieval probe uses only the glossary expansions, with no model restatement. For these questions it returns a gold-set passage, yet the run did not answer, and for most the report records `model_declined` with no passage cited. Offline retrieval hits the gold set for:

| FAQ | Topic | Not answered in run A (reason as the report states it), gold-set passage found offline |
|---|---|---|
| 001 | check registration | ha, yo, ig (model declined) |
| 004 | lost or damaged PVC | yo, ig (model declined; en also declined) |
| 006 | polling unit hours | yo (model declined) |
| 009 | help for voters with disabilities | ha (model declined); ig (contested) |
| 010 | assistance to vote | ig (model declined) |
| 011 | who announces results | ha, yo, ig (model declined) |
| 012 | publishing results | yo, ig (model declined) |
| 014 | secrecy of the ballot | yo (model declined) |
| 017 | observers | ha, yo, ig (model declined) |
| 019 | transfer registration | yo, ig (model declined) |
| 002, 005, 013, 018 | documents to register; where PVC is used; vote buying; queue at closing | ha/yo/ig for 002, 005, 018; yo for 013. Not answered, but the report's failure list is cut off before them, so the reason is not shown here. Check them in the JSON before counting them as declines. |

So for these, a glossary or retrieval change would not help: the passages arrive and the model, asked in Hausa, Yoruba or Igbo to answer from English passages, says it cannot confirm. The likely fix is translate mode (D-026), which has the model write from the passages in English and then translates. Runs C and D measure exactly that; the side-by-side report will say whether it recovers these. Until then this is a hypothesis, not a result.

Not every one of these is wrong to decline: FAQ-004 (lost PVC) is declined in English too, and Benedict decided to keep that response. Hausa FAQ-014 stays flag-only (Benedict) and is not touched here; the one FAQ-014 case above is the Yoruba one.

**B. Retrieval itself misses the gold passages (5 questions).** Offline retrieval does not reach the gold set for the same question in any of the three languages:

| FAQ | Question (en) | Gold sections | Offline retrieval returns | Cause |
|---|---|---|---|---|
| 003 | How do I collect my Permanent Voter Card? (yo, ig not answered; ha answered but cited Page 11, not in the gold set) | s.16, s.18 | Election Day Directives, s.47, Page 38, Page 11 | The `pvc` term's expansions ("permanent voter card", "voter card", "pvc") match the polling-day pages, not the issue and collection sections. Nothing in the question's local words says "collect" or "issue". |
| 007 | How do I find my polling unit? | s.40, s.44, s.56 | s.126, s.51, Page 10, s.58 | `polling_unit` expands only to "polling unit(s)". s.40 ("Establishment of polling units") and s.56 ("Voting at appropriate polling unit") use other words. The Igbo question also fires no specific term (see proposal 2). |
| 008 | Can I take a photo of my ballot? (run A: ha, yo model declined; ig relevance rejected) | s.50, s.126, s.130, s.146, Page 15 | Page 14, s.52, s.53, Page 12 | The `photo` term expands to "photograph", "picture", "marked ballot paper". The relevant rules sit under secrecy of the ballot, which the expansion never mentions. |
| 016 | Where can I find official election information? | s.2, s.28 | s.126, Page 11, Election Day Directives | `official_info` is generic and its words ("commission", "publish", "notice", "information") match widely, but nothing points at s.2 (voter education) or s.28 (notice of election). No specific term fires in any language. English also gave `not_confirmed` here. |
| 020 | Can I vote if I am outside my state? | s.13, s.55, s.56 | Page 38, Page 8, s.126, s.44 | Only the generic `state` and `vote` terms fire, so nothing bridges to transfer (s.13) or personal attendance and the allotted polling unit (s.55, s.56). English answered, but cited s.44 (notice of poll), which is not in the gold set. |

Separate note on FAQ-007: in English and Hausa the run answered and cited s.58 or Page 10, neither in the gold set. s.58 (Conduct at polling units) is the section the claim-check regression is about, so a pass on FAQ-007 depends on what the claim check does with it; read it in the run B/D results.

## 2. Proposed fixes (applied later the same day, see above)

Each proposal widens English search expansions, which carry no language risk. The local-language words in them are draft and need native-speaker review.

1. **FAQ-003, collecting a PVC.** Add a specific glossary term `collect_pvc` with expansions `collect`, `collection`, `issue of voters card`, `power to print or issue voters card`, `voters card`. Local phrases to be supplied and checked by native speakers (the Hausa question says "karɓi", the Yoruba "gba", the Igbo "nweta"). Keeping it separate from `pvc` stops every PVC question pulling in the issue sections.
2. **FAQ-007, polling unit.** Add to `polling_unit.expand`: `establishment of polling units`, `voting at appropriate polling unit`, `allotted`. Add the Igbo wording used in the question, "ebe m ga-atụ vootu", to `polling_unit.local.ig`, so the term fires. (Currently only "ebe a na-atụ vootu" and "ebe ntuli aka" are listed, and the Igbo question has no specific term.)
3. **FAQ-008, photo of ballot.** Add to `photo.expand`: `secrecy of the ballot`, `secret ballot`, `show ballot paper`, `ballot paper`. This points the search at the secrecy sections as well as the photo pages.
4. **FAQ-020, outside my state.** Add a specific term `away_from_home` with `match_en` of "outside my state", "away from home", "another state", "not in my state", and expansions `transfer of registered voters`, `voting at appropriate polling unit`, `personal attendance`, `resident`. Local phrases are to be supplied and checked. Do this only after a reviewer has read the English answer for this question, because the current answer cites s.44 and may be wrong or incomplete; the sources say a voter votes in person at the allotted polling unit (s.55, s.56) and may apply to transfer (s.13). That is a reading of the sections for the reviewer to confirm, not an answer to ship.
5. **FAQ-016, official information.** Do not add expansions yet. First ask the source-library owner whether s.2 and s.28 are the right gold passages for "where can I find official election information"; English also found nothing, which may be the correct answer from these three sources.

After any change: add each question to the retrieval tests (offline, so no model is needed), re-run `npm run eval`, and check that no question that was answered before now cites a worse passage.

## 3. What this does not show

- It does not say the model declined wrongly. For a Hausa, Yoruba or Igbo question, "not confirmed" can be the safe outcome. Whether a declined case was answerable well enough is for a native-speaker reviewer to judge on the passages shown.
- The gold set is draft. A question could be answerable from other passages than the ones listed.
- Runs B, C and D have since finished: see `2026-12-06-claim-translate-matrix.md`. Translate mode recovered some class A declines in Igbo only, within the noise of one run.
