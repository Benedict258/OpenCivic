# 08 · Design tokens: TO DO

## Result: no OpenAtlas design source in this workspace

I searched the workspace (`Benedict's Space`, four folder levels deep) on 5 December 2026 for the OpenAtlas site repo or its design tokens:
- **no folder named *atlas*** was found;
- the only OpenAtlas code present is the installed SDK package (`node_modules/@openatlas/sdk`), which contains **no styles, colours or components**.

The SDK's metadata says the OpenAtlas project's code is at https://github.com/Benedict258/OpenAtlas and its website at https://getopenatlas.xyz. Neither is in this workspace, and **I have not guessed or fetched their look.**

## What to attach instead (any of these)
1. **The OpenAtlas site repo** (or the folder holding its styles: e.g. a Tailwind config, CSS variables or theme file) so the colours, type scale, spacing, radii and components can be extracted.
2. **Screenshots of the OpenAtlas site** (desktop and mobile; light and dark if both exist): home page, a content page, buttons, form fields, navigation, footer.
3. **Any brand assets:** logo files (SVG preferred), the brand colour list, font names.

## For reference only: OpenCivic's current tokens (not OpenAtlas)
These come from `web/src/styles.css`. They are what the current app uses, **not** a brand decision.

| Token | Light | Dark (system) | High contrast |
|---|---|---|---|
| `--bg` | `#ffffff` | `#121512` | `#000` |
| `--fg` | `#1a1a1a` | `#ececec` | `#fff` |
| `--muted` | `#555` | `#b0b0b0` | `#fff` |
| `--accent` | `#0b5d3b` | `#5fc18f` | `#ffde00` |
| `--accent-fg` | `#ffffff` | `#0d1a12` | `#000` |
| `--line` | `#d6d6d6` | `#3a3f3b` | `#fff` |
| `--soft` | `#f3f6f4` | `#1c221e` | `#000` |
| `--warn` | `#8a4b00` | `#ffb04d` | `#ffde00` |
| `--focus` | `#f2c14e` | (same) | `#00e5ff` |

- **Type:** system font stack, no web fonts. Base 1rem, line height 1.55. Brand 1.5rem; answer text 1.15rem; hints 0.9rem; attribution 0.85rem. Large-text mode 125%.
- **Shape:** radii 8 px (controls) and 12 px (answer card). No shadows.
- **Layout:** spacing in rem steps (0.25–2rem). Minimum target 44 px. Content width at most 46rem. No breakpoints (layout wraps).
- **App icon:** `web/public/icon.svg`, a green ballot-box mark (`#0b5d3b`, `#fff`, `#f2c14e`).
