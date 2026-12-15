---
title: 'Slice 5.1: Visual polish'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: '9b5b8651a8f524e430efbb6e048c4f7387e0b494'
review_loop_iteration: 0
context: ['{project-root}/docs/design-brief.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The public site works but looks bare: flat paper and plain panels, no motion, no icon, no share image, and its empty and error states are bare headings.

**Approach:** Finish the first task of roadmap Slice 5.1 as the [design brief](../../docs/design-brief.md#shape-space-and-atmosphere) describes it: paper grain and star speckle, motion, element glyphs, calm empty and error states, a favicon and a default share image. No scenarios: the slice is visual and has no critical scenario.

## Boundaries & Constraints

**Always:**
- Every animation sits inside `@media (prefers-reduced-motion: no-preference)`; scroll-driven reveals also inside `@supports (animation-timeline: view())`, so other browsers show the content plainly. Content is never hidden without them.
- Motion: a slow float on the stone page portrait (opt-in prop on `StoneHeaderPanel`, off in the admin editor), a moving lantern foil on the legendary frame, a fade-up reveal on each `StoneSection` and Home section. The card hover lift already exists.
- Textures: `public/static/grain.svg` (under 1 KB, tiled on `body`); a star speckle drawn in CSS and shared as one token, layered on the Home hero and the stone header panel.
- Glyphs: five hand-drawn element SVGs shown in `TraitBadge` for elements, plus `stone`, `compass` and `moon` for the states below; one `Glyph` atom, `aria-hidden`, drawn in `currentColor`, with paths in `src/constants/glyphs.ts`.
- States: one `EmptyState` molecule (glyph, heading, text) for the Home empty state, `NotFound` and the public `RouteError` "archive is resting", keeping their current copy, headings and `NOT_FOUND_HEADING`.
- `public/static/` holds `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` and `share.png` (1200 by 630, under 100 KB); `index.html` links the icons; pages without a portrait use `share.png` as `og:image` and every page uses `summary_large_image`. A `/static/*` rule in `public/_headers` sets a one-day cache and `nosniff`.
- Colours come from tokens (mix with `color-mix`, no new hex values in CSS); new tokens only for the star speckle.

**Never:** the JPEG `og` variant (waits on POC-10), a timeline path animation, divider, footprint or rune glyphs beyond those above, animation libraries, JavaScript motion, admin flourishes beyond what `StoneSection` and `StonePhoto` already bring, new scenarios or tests, commits.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Reduced motion | `prefers-reduced-motion: reduce` | no float, foil shimmer or reveal; the foil frame is a still gradient | N/A |
| No scroll timeline | browser lacks `animation-timeline` | sections visible at once | N/A |
| Share a rune with a portrait | published rune | `og:image` is its portrait | N/A |
| Share any other page | home, about, a rune without a portrait | `og:image` is `/static/share.png` | N/A |
| Element unknown | badge value outside the five elements | badge without a glyph | N/A |

</frozen-after-approval>

## Code Map

- `src/styles/tokens.css` -- add `--texture-stars` (layer list of `radial-gradient` dots); `src/styles/global.css` -- grain on `body`
- `src/pages/Home/Home.module.css`, `src/components/organisms/StoneHeaderPanel/StoneHeaderPanel.module.css` -- add the stars layer; header gains `floating` prop and portrait float
- `src/components/atoms/StonePhoto/StonePhoto.module.css` -- legendary foil from `--colour-lantern` mixed with `--colour-paper`
- `src/styles/motion.module.css` (new) -- `.reveal`; used by `StoneSection` and Home sections
- `src/components/atoms/TraitBadge/TraitBadge.tsx` -- glyph before element values; `Glyph` in `src/components/atoms/Glyph/`; `src/models/glyphs/GlyphName.ts`; `src/constants/glyphs.ts`; `ELEMENTS` in `src/constants/stones.ts`
- `src/components/molecules/EmptyState/` (new); `Home.tsx`, `NotFound.tsx`, `RouteError.tsx` use it; `Stone.tsx` passes `floating`
- `worker/lib/shell.ts` -- default image and card type; `public/_headers`, `index.html`
- Docs: `docs/architecture/README.md` (static assets), `docs/architecture/roadmap.md`, `README.md` status

## Tasks & Acceptance

**Execution:**
- [x] Textures, star token, motion module, float and foil, reveals
- [x] `Glyph`, glyph constants, `TraitBadge` glyphs, `EmptyState` and its three uses
- [x] Favicon, touch icon, share image (rendered once with the `sharp` already in `node_modules`), `_headers`, `index.html`, `shell.ts`
- [x] Docs as in the Code Map; tick the roadmap task

**Acceptance Criteria:**
- Given a legendary rune, when its page opens with motion allowed, then the portrait floats and the frame shimmers; with reduced motion both are still.
- Given the home page, when it is shared, then the preview image is `share.png`; given a rune with a portrait, it is the portrait.
- Given the existing scenarios, when they run, then they still pass on both projects.

## Implementation Notes

- PNGs were rendered once from `favicon.svg` and an inline share-art SVG with the `sharp` already in `node_modules` (temporary script deleted); the touch icon is square so iOS applies its own mask. The share art uses Georgia because Fraunces is not installed for the renderer.
- `npm run check` exits 0 (public JavaScript 112.7 KB gzipped, CSS 4 KB) and `npm run e2e` passes 50 of 50 on both projects. Checked by hand on the dev server: the float, foil and four reveal animations run (reveals on a view timeline), the fire glyph shows on the badge, NotFound shows the compass state, and the home page carries the icons, `og:image` and `summary_large_image`.
- Grain strength was lowered after the first look made the paper grey.

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| Reveal range was a percentage of the section, so a tall section (the home grid on a phone) stayed translucent over a long scroll | medium | patch | `entry 0% entry 35%` scales with element height; now `entry 0% entry min(35%, 10rem)`; check and e2e re-run green |
| Reveals and the legendary foil also apply in the admin editor | low | rejected | Both are subtle and the admin reuses the components on purpose; the float, the one visible flourish, is opt-in |
| Grain SVG filter might cost on low-end phones | low | rejected | One 160 px tile rasterised once; no measured problem, and a fix would add branches |
| Share art uses Georgia, not Fraunces | low | rejected | Fonts are not installed for the renderer; the image is a static asset with the same warm serif feel |
| Reduced-motion and no-timeline rows have no automated test | low | rejected | The slice has no critical scenario; reduced motion was checked in the browser (0 animations) and the reveals sit behind `@supports` |

## Design Notes

Reveals gate on `@supports` so an unsupported browser never gets `opacity: 0`. Float is opt-in because the admin editor reuses the header panel and is meant to be still.

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e` -- expected: existing scenarios still pass (reveals must not break clicks)

**Manual checks:**
- Home, a legendary rune, NotFound and the share tags in the running app, with and without reduced motion
