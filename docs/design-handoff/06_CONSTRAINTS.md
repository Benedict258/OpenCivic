# 06 · Constraints

Sources:
- the Track 3 brief (`docs/01_technical_briefs/track3_inclusive_multilingual_civic_tech.md`);
- `PRD.md`, `docs/DECISIONS.md`, `docs/testing/ACCESSIBILITY_CHECK_PLAN.md`;
- the current app (`web/`, read only).

## Accessibility

**Target: WCAG 2.2 AA**, named in the Track 3 brief. The brief also asks for screen-reader-first design, high contrast, large print and easy-read content, plus a WCAG audit and usability testing with real users.

**Built in the current app (keep these or do better):**
- Semantic HTML; a **skip link** ("Skip to content") that appears on keyboard focus.
- **Live region:** the answer area has `aria-live="polite"` and `aria-busy` while loading, so screen readers announce new answers.
- **Focus** moves to the answer's heading (the question) when it arrives.
- `role="status"` on recording and report-sent messages; `role="alert"` on errors.
- `lang` attributes on Hausa, Yoruba and Igbo text, so screen readers pronounce it correctly. Source passages are marked `lang="en"`.
- **Large-text mode:** root font size 125%.
- **High-contrast mode:** black background, white text, yellow (`#ffde00`) accents, cyan (`#00e5ff`) focus ring.
- **Dark mode** follows the system setting.
- Visible focus ring: 3 px, accent yellow `#f2c14e` in the default theme.
- **Touch targets at least 44 px**; 64 px on the language picker.
- `prefers-reduced-motion` turns off any animation. There's no motion today.

**Not done yet:**
- An accessibility audit (automated plan in `docs/testing/ACCESSIBILITY_CHECK_PLAN.md`);
- a screen-reader walkthrough with TalkBack and NVDA;
- testing with real users.

## Low bandwidth and low-end phones
- The brief requires that it **works on low-end phones and 2G**.
- **Current size:** JS 41.57 kB (16.25 kB gzipped), CSS 4.36 kB (1.61 kB gzipped), HTML 0.81 kB (0.44 kB gzipped). Built today with Vite. There's no formal budget in the repo; keep the new UI in the same spirit.
- **No web fonts, no external scripts or styles, no CDNs.** The server's security policy blocks them (`default-src 'self'`; `style-src 'self'`; `script-src 'self'`; `connect-src 'self'`). Use bundled CSS only and no runtime-injected `<style>` tags.
- **Audio loads only when the user taps Listen.** A deliberate choice: speech comes back as WAV, about 32 KB per second.
- **Offline:** a service worker caches the app shell, glossary, sources list and health check. Answers are never cached (they need the server and the current library).
- Mobile first: the main audience is on phones.

## Current frontend stack (today; you may replace it)
- Preact 11, Vite 8, plain CSS in one file (`web/src/styles.css`), hand-written hash routes (`#/`, `#/glossary`, `#/sources`, `#/about`).
- No component library, icon set or animation library.
- PWA: `web/public/manifest.webmanifest` (theme colour `#0b5d3b`), `web/public/icon.svg`, `web/public/sw.js`.
- Served by the backend from `dist/web`, the same origin as the API.

## Built vs not built in the UI today
| Built | Not built |
|---|---|
| Language picker; ask by text; Simple / Detailed; loading; error with Try again; answer card with sources, OCR note, provenance and attribution labels; Listen (tap to load); Share (text); Report a problem with consent; glossary page; documents page; privacy and limits page; large text; high contrast; dark mode; offline shell | Landing page; distinct "contested" and "relevance check unavailable" labels; offline message; toast or feedback after Share; error message when a report fails; label when English uses the device's voice; translated Sources, About and Glossary explanations and report form; WhatsApp share card; "What changed" explainer (PRD "Next"); Pidgin; SMS/USSD |
| Voice input and output **code** | Voice is only shown when the API says speech is available (`/api/health`); it is available when N-ATLaS is connected |

## Language and draft-label rules
- **All Hausa, Yoruba and Igbo text is a draft** until a native speaker signs off: interface strings, fixed messages, contested-topic texts, glossary terms and model answers.
- Sign-off is recorded in `docs/reviews/` and `data/review-status.json`, and reported by `/api/health` (`translationsReviewed`). **Keep the draft labels visible while any of these are `false`** (all are `false` today).
- Yoruba and Igbo answers carry the notice "Answers in this language have had limited testing."
- Spoken audio outside English is labelled "experimental".
- Pidgin: planned, not supported. Don't show it as a language option.
- Use `lang` attributes for every non-English string.

## Copy and claims rules
- Don't present OpenCivic as INEC or official. Show no INEC or partner logos.
- Don't claim answers are verified or accurate. Keep the interpretation note on every answer and "Always check important details with INEC".
- Keep the attribution rules in `01_PRODUCT_BRIEF.md` exactly.
- **Two current texts need attention (for the UI owner):**
  - The privacy page doesn't yet mention OpenRouter or that Google's human reviewers may read questions on the free tiers (`docs/PRIVACY.md` does).
  - "Report {id} will be reviewed by a person" promises human review while the reviewer roles are still unnamed (`docs/HUMAN_OVERSIGHT.md`).

## Do not touch (backend and contracts)
- `src/`, `data/`, `sources/`, `eval/` and `docs/API.md` are backend and contract files.
- The API contract is stable: breaking changes are announced first.
- The fixed refusal and contested texts are checked against the sources. Display them; don't rewrite them in the UI.
