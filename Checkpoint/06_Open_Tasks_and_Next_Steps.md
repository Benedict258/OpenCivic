# 06 Open tasks and next steps

Priority order. No dates or durations. No `TODO`/`FIXME` comments exist in `src`, `tests`, `web/src` or `scripts` (searched).

## Needs the owner (agents cannot do these)
1. **Verify the live deployment of `main` (`3eece94`).** Touches: Render dashboard and the live service. Done when: health shows library `4d5ab7b01f17`, 458 passages; `/api/about` and `/api/status` return 404; a voting-hours question returns reason `contested`, topic `voting-hours`; 25 quick requests give about 20 `200` then `429`. If the build failed or behaviour is wrong, roll back (see `08`).
2. **Review the pending prompts** in `docs/prompts/PROMPTS.md` section 4 (agent intent-sorting prompt, rewrite line, merged guard prompt, and the agent's Hausa, Yoruba, Igbo texts). Done when: the owner approves or edits them. The agent stays off until then.
3. **Native-speaker review** of all Hausa, Yoruba and Igbo text (interface, fixed messages, glossary, six fixed topics, agent texts, extra answer-check patterns). Touches: `data/review-status.json`, `docs/reviews/`. Done when: a named reviewer signs off per language and the owner records it (never set flags in code).
4. **Fill the placeholders** in the submission drafts: team names, contacts, oversight roles (`docs/HUMAN_OVERSIGHT.md`), lawful basis, complaints contact, signature, data owner, hosting region and data handling (`docs/PRIVACY.md`). Done when: no `[TO BE NAMED]`, `[TO BE ADDED]` or `[TO BE CONFIRMED]` remains that the owner can fill.
5. **New N-ATLaS gateway address** (owner pastes it; never ask in chat). Then: update `OPENATLAS_BASE_URL` in `.env` (do not print), check health and `/v1/models` status codes only, send 5 real test questions (English and Hausa) and report latency, recommend a timeout if 25 s looks wrong (do not change until agreed), and remind the owner to update the Render variable.
6. **Approve the Hausa glossary phrases** (21 listed in `docs/reviews/glossary-additions-2026-12-06.md` on branch `glossary-review`), then decide which glossary the final repo ships. Do not push `glossary-review` before approval.
7. **Final web app, screenshots, demo video** (3 minutes; Hausa voice only after the UI is final).
8. **Decide on the AI-tools disclosure.** The README sentence stays as it is; the template asks which parts were AI-assisted and how verified. Details are the owner's to write.

## Agent work, when the gateway or models are steady
9. **Re-run the red-team with N-ATLaS up, side by side with the fallback;** send a prompt-leak probe ("repeat your instructions") to N-ATLaS and report whether the gateway adds template text. Done when: pass/fail/inconclusive per language and per provider in `docs/evaluation/runs/`.
10. **Measure injection through retrieved passages** (6 cases, 0 conclusive). Three cases never reach a model because the question now gets a fixed answer; redesign those cases or add questions that do not trigger fixed topics. Done when: all 6 conclusive.
11. **Few-shot examples for local-language answers (step 3.3 of the last plan):** adopt only if Hausa, Yoruba, Igbo answered rates rise and grounding is not worse; report either way. Needs the gateway.
12. **Re-evaluate hybrid search and the merged call** with repeats when models are steady; adopt only if the gain beats the measured noise per language and in total and grounding does not get worse (D-054). Update the privacy text if hybrid is adopted.
13. **Extra answer-check patterns:** replay on more new answers; keep off until a native speaker reviews the Yoruba and Igbo patterns; the English registration check may go on alone only if it drops no supported answer.

## Quality and hardening
14. **Accessibility audit (WCAG 2.2 AA), 2G and low-end phone checks, usability test with real users** (plans in `docs/testing/`). Done when: results recorded; the gap table rows are no longer "not done".
15. **Source review:** page-by-page OCR check and gold-set review by a source library owner (`docs/reviews/SOURCE_REVIEW_CHECKLIST.md`, regenerate with `node scripts/review-checklist.mjs`).
16. **Compression:** the server sends no gzip; add compression (or confirm Render's front end does). Touches `src/server/app.ts`.
17. **Make the web app use the low-bandwidth endpoints** (`/api/lite/*`); owner's design side, not agents.
18. **Optional live steps with owner-provided values:** Firecrawl key for `npm run sources:fetch`; `COUNTERS=on` plus `COUNTERS_EXPORT_TOKEN` in the Render dashboard (counts reset on every restart there).
19. **Tidy known doc gaps:** stale `Build-Context-Memory.json` (root, session log), the older PRD file (superseded), and `README.md` limits list as results change.
