---
title: 'Slice 5.2: Performance and accessibility'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'oneshot'
context: ['{project-root}/docs/design-brief.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Slice 5.2 asks the public site to meet the [performance budget](../../docs/design-brief.md#performance-budget) and the [accessibility rules](../../docs/design-brief.md#accessibility), checked with Lighthouse on the stone page and the find form, a keyboard pass, and contrast and touch-target checks.

**Approach:** Measure first against a local production build, fix only what the measurements show, and leave the screen-reader pass (it needs real devices) as an open roadmap task. No scenarios: nothing here is a critical rule.

</frozen-after-approval>

## Implementation Notes

- Measured with Lighthouse 12 (mobile, simulated slow 4G) against `vite preview` on a throwaway seeded state in the temp folder, behind a brotli proxy because `vite preview` does not compress and Cloudflare does. Before: performance 99 and 98, accessibility 100, best practices 100. Budgets hold: public JavaScript 112.7 KB gzipped (limit 120), CSS 4 KB (limit 25), Latin fonts 87 KB (limit 100), no layout shift.
- Fixes: `index.html` preloads the two Latin font files (the roadmap note from Slice 1.1); the Worker shell adds a `preload` image hint for a stone's portrait with the same `srcset` and `sizes` as the rendered image (shared through `STONE_PORTRAIT_SIZES` and `getImageSrcSet`), so the photograph is discoverable in the first HTML. The shell page type now carries the portrait instead of its id, which also builds `og:image`. LCP stays near 2.3 s in the simulation because it waits on the script; fixing that would mean rendering on the server.
- Touch targets: a scripted pass at 390 and 320 px found standalone links under 44 px in the public header, footer, not-found page and admin navigation, queue and lists. They now use `targets.module.css` (`--size-tap`). Inline links inside text and radios or checkboxes inside a 48 px label were left, as the brief exempts. No horizontal overflow at 320 px on any page, one `h1` per page, and every keyboard stop had a visible focus ring except Turnstile's own empty elements (third-party markup).
- Not done: the screen-reader pass (a new unticked roadmap task) and Lighthouse against production (after the first deploy).
- `npm run check` exits 0 and `npm run e2e` passes 50 of 50 on both projects.

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| `index.html` preload hrefs are `/node_modules/...` paths | low | rejected | Vite rewrites them to the hashed asset names (checked in `dist/client/index.html`, same file the CSS references), and a package rename fails the build loudly |
| Portrait preload could fetch a different file from the rendered image | false | rejected | Both read `stone.portraits[0]` and build the URL, `srcset` and `sizes` from the same helpers and constant; Lighthouse's LCP discovery audit passes |
| `src/utils/view/images.ts` added to the Worker `tsconfig` | low | rejected | The file is pure and already imports only constants and types the Worker project includes |
| Small inline links remain under 44 px | low | rejected | Inline text links are exempt in the brief and WCAG 2.2; card links cover the whole card |
