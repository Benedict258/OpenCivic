# Automated accessibility check: plan

Status: **planned, not built.** To run when the final UI is ready. Nothing is installed yet; the packages below need the team lead's approval.

## Target

WCAG 2.2 level AA, which the Track 3 brief names. Automated tools catch only part of WCAG (roughly a third to a half of issues); the manual checks below are still required.

## Automated check

Tooling (to approve): `@axe-core/playwright` (Deque's axe engine driven by Playwright) and `@playwright/test`, as dev dependencies. Both run locally; no data leaves the machine.

A test file `tests/a11y/a11y.spec.ts` would:

1. Start the built app (`npm run build && npm start`, `MODEL_MODE=mock` so it runs offline and deterministically; mock is acceptable here because the check is about the interface, not answers).
2. For each screen and state, run axe with the WCAG 2.0/2.1/2.2 A and AA rule tags:
   - language picker; ask screen (empty); loading; each answer state: answered, not confirmed, refused, contested, passages only; report form open; glossary; documents; privacy page;
   - in each of the four interface languages;
   - in the default theme, dark mode, high contrast, and large text (125%).
3. Check at two viewport sizes: 360 × 640 (low-end phone) and 1280 × 800.
4. Fail the run on any "serious" or "critical" violation; list "moderate" and "minor" in the report.
5. Write the results to `docs/testing/A11Y_RESULTS.md` (date, commit, counts per rule, screenshots of failures).

Also automated, in the same run:
- **Keyboard path:** tab through the ask flow (language → question → Ask → answer → Listen / Share / Report) and assert focus order and that focus moves to the answer heading after asking.
- **Live region:** assert the answer region has `aria-live="polite"` and announces new results.
- **Target size:** assert interactive elements are at least 24 × 24 CSS px (WCAG 2.2 AA, 2.5.8); OpenCivic's own target is 44 px.
- **Reflow:** at 320 px width, no horizontal scrolling (1.4.10).
- **Contrast:** computed by axe for each theme.

## Manual checks (not automatable)

- Screen reader walkthrough with TalkBack (Android, the main audience's platform) and NVDA (Windows): ask a question by typing and by voice, hear the answer and its sources, use the report form.
- Text in Hausa, Yoruba and Igbo is announced with the correct `lang` (pronunciation).
- 200% browser zoom and the large-text mode together.
- Meaningful error and status messages (e.g. microphone unavailable, passages only).
- Low-bandwidth check: Chrome DevTools "Slow 3G"/2G-like throttling on a low-end Android; time to first usable screen and to first answer.

## When

After the UI is final, before the demo recording, and again after any UI change before submission.
