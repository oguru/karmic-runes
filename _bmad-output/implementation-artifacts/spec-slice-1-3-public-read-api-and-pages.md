---
title: 'Slice 1.3: Public read API and pages'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/README.md', '{project-root}/docs/architecture/uploads.md', '{project-root}/docs/design-brief.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The Worker only serves static assets. Visitors cannot open a rune's address, and there is no automated proof that a draft or unknown number never leaks.

**Approach:** Specify C1 (`e2e/features/public/visiting-a-rune.feature`), set up the Playwright-BDD harness, add the public read API, photograph routes and HTML shell with inlined page data, and build the Home, Stone, About and NotFound pages (roadmap Slice 1.3). The feature file is the acceptance criteria.

## Boundaries & Constraints

**Always:** the Worker reads only through the `public_*` views; draft and never-issued numbers are indistinguishable (404); state for scenarios is written by the seeding module, never through test-only routes; shared types, constants and the rune-number parser live in `src/` and are imported by the Worker through `@/`.

**Never:** find form, report dialog, lightbox, admin, security headers and CSP (Slice 1.4), deploys, commits, unit tests.

</frozen-after-approval>

## Code Map

- `worker/routes/` -- `publicApi.ts` (stones, stone, events), `images.ts` (large and thumb with ETag), `pages.ts` (HTML shell routes, redirects, 404), `seo.ts` (`robots.txt`, `sitemap.xml`)
- `worker/lib/shell.ts` -- built `index.html` through `HTMLRewriter`: title, Open Graph tags, inlined `BootPayload` with `<` escaped
- `src/models/`, `src/constants/`, `src/utils/runes/parseRuneNumber.ts` -- types and values shared by Worker and app
- `src/pages/{Home,Stone,About,NotFound,RouteError}`, `src/components/{atoms,molecules,organisms}` -- pages and the design-brief components they need (`StonePhoto`, `TraitBadge`, `Whereabouts`, `StoneCard`, `JourneyTimeline`, `Button`, `LoadMore`)
- `src/utils/api/bootData.ts` -- hands the inlined data to a loader once, for the address it was rendered for
- `e2e/`, `playwright.config.ts`, `scripts/e2eServer.mjs`, `tsconfig.e2e.json` -- harness, steps, actions, seeding, per-run state in `.e2e-state`

## Tasks & Acceptance

**Execution:**
- [x] Specify C1 and write `project-context.md` for Karmic Runes
- [x] Worker routes, shell, redirects, 404, sitemap and robots; `not_found_handling` removed from `wrangler.jsonc` so unknown paths get real 404s
- [x] Pages and components; `--colour-rare` token
- [x] Harness, steps, actions, seeding; scripts `e2e`, `e2e:wip`, `e2e:steps`
- [x] README, architecture README, testing doc, roadmap

**Acceptance Criteria:**
- Given `e2e/features/public/visiting-a-rune.feature`, when `npm run e2e` runs, then all scenarios pass on `chromium` and `mobile`.
- `npm run check` exits 0.

## Implementation Notes

- Verified by hand against the seeded dev data: `/008` redirects 301, `/4`, `/999` and `/abc` are 404 pages, archived `/3` is readable, thumbnails return 304 for a matching `If-None-Match`, the pending journey photograph is 404, the sitemap lists published runes only, `vite dev` serves the same shell. Public route JavaScript is 105.65 KB gzipped (budget 120 KB).
- Not built, because the roadmap and API list give them no home yet: the Home "Recently found" strip (needs an endpoint), the "I found this rune" action (route arrives in Slice 3.1), the photograph lightbox and "Report this" (Dialog, Slice 4.2), and the "Painted on" closing chapter (the date sits in the stone header). The Featured strip lists featured runes from the loaded pages only.
- Per-run seeding writes into the Miniflare D1 SQLite file with `node:sqlite` while the preview server runs; it works on Node 22.16 with an experimental warning.

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| Duplicate button and rune-number parsing between Worker and app | low | patch | Extracted `Button`, `LoadMore` and `parseRuneNumber`. |
| `context.req.path` drops the trailing slash when `strict` is false, so `/1/` did not redirect | medium | patch | Found by hand; the redirect now reads the URL path. |
| Public API sets `Cache-Control: no-store` | low | rejected | Keeps takedowns immediate; revisit with the performance pass. |
| Scenario for the redirect and archived rune | low | rejected | Not critical, left out of C1 by decision. |

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e` -- expected: 6 passed
