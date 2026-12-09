# OpenCivic: design hand-off pack

Everything a designer needs to design OpenCivic's landing page and app screens, taken only from the OpenCivic repository: its docs, code, evaluation reports, and the live API (captured 5 December 2026). Nothing is invented. Hausa, Yoruba and Igbo text is unreviewed draft, and every file says so where it applies. The pack contains no keys, endpoint URLs or environment values.

## Read in this order

| # | File | What it is for |
|---|---|---|
| 1 | `01_PRODUCT_BRIEF.md` | One page: what OpenCivic is and isn't, who it serves, languages, voice, nonpartisan stance, privacy, limits, attribution rules, and what the design must not imply |
| 2 | `02_SCREEN_AND_STATE_CATALOG.md` | Every screen and response state: when it appears, what the user sees, what they can do next |
| 3 | `03_REAL_EXAMPLES.json` | Real API responses for each state (labels and provider fields exactly as returned), plus `missing_examples` for states with no real example yet |
| 4 | `04_UI_COPY_INVENTORY.md` | Every user-facing string in the app today, in English, Hausa, Yoruba and Igbo, with draft labels |
| 5 | `05_API_SUMMARY.md` | Plain-language summary of the API: what each screen receives, field names, errors, limits |
| 5b | `05b_API.md` | The full API contract (copy of `docs/API.md`, version 1.1) |
| 6 | `06_CONSTRAINTS.md` | Accessibility (WCAG 2.2 AA), low bandwidth and low-end phones, current stack and size, built vs not built, language and draft-label rules |
| 7 | `07_SOURCES_LIST.md` | The three official source documents, retrieval dates and licence notes |
| 8 | `08_DESIGN_TOKENS_TODO.md` | OpenAtlas design tokens: **not found in the workspace**. What to attach instead, plus OpenCivic's current tokens for reference |

## Known gaps in this pack
- **No OpenAtlas design tokens.** Attach the OpenAtlas site repo or screenshots (see `08`).
- **States with no real example** (see `missing_examples` in `03`): loading, client error, offline, conflicting versions of one document, licence cap reached, an answer from the second fallback, and test mode.
- **One real answer in `03` is not supported by its cited source.** It is labelled as a known failure; don't use it as a model answer.
