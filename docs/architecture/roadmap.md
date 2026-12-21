# Roadmap

The tracking document for the build. Each slice is sized for one working session. Slices with user-visible behaviour name the critical scenario they deliver ([testing](testing.md)); scenarios are specified through the `create-specification` skill before building. Everything else has no automated tests. Tick tasks as they are done.

| Phase | Goal | Result |
|----|----|----|
| 0 | Accounts and proof of concept | Platform assumptions proven, go or no-go on server-side image processing |
| 1 | Foundation and read-only public site | Live skeleton showing seeded runes |
| 2 | Image pipeline and admin | You can publish real runes with photographs |
| 3 | Public submissions | Finders can report a find safely |
| 4 | Moderation and reports | Finds are reviewed before they appear; reports work |
| 5 | Polish and launch | Designed, checked, backed up and announced |

## Planning (done)

- [x] Brief refined and every service verified against vendor documentation on 15 December 2026 ([free-tier](free-tier.md))
- [x] Data model, uploads, abuse and moderation, admin auth and operations documented
- [x] Design brief, glossary, decision records and testing policy written

## Phase 0 — Accounts and proof of concept

No production code. A throwaway Worker on `workers.dev` is deleted at the end. Record results by updating the doc each task names. The steps for each task, and the scripts for POC-2 to POC-5, POC-7 and POC-12, are in [`poc/README.md`](../../poc/README.md). None of it blocks building: the app runs on the defaults in the [open decisions](#open-decisions).

### Slice 0.1 Accounts, domain and services

- [x] **POC-1** Cloudflare account on Free with no payment method requested; copy existing DNS records, add the `karmic-runes.co.uk` zone, change nameservers, wait for Active
- [x] Create D1 (`weur` hint), the KV namespace and a Turnstile widget; confirm the Images binding deploys on Free without a card
- [x] Create the Google Cloud project with no billing, consent configuration (Personal mode if offered) and the web client with its redirect URIs
- [x] Confirm the billing pages show no payment method and no paid plan anywhere

### Slice 0.2 Core PoC: the image pipeline

- [ ] **POC-2** Images binding: `.info()` on JPEG, PNG, WebP, garbage and a tiny PNG declaring huge dimensions; record errors and whether failures use allowance
- [ ] **POC-2** `.output()` to WebP with `anim: false`: inspect the RIFF chunks for a source carrying EXIF GPS, XMP, an ICC Display P3 profile and C2PA; check whether a WebP input comes back unchanged; check orientation; record sizes at quality 70, 75, 80 and 85 on five real photographs
- [ ] **POC-2** Decide ICC handling, quality and sizes; update the [limits](uploads.md#limits)
- [ ] **POC-3** Run the whole pipeline (stream, sniff, scan, two transforms, sanitise, hash, KV put, D1 batch) 20 times and read CPU time per request; target under 10 ms, otherwise follow the [fallback ladder](uploads.md#if-the-binding-falls-short-poc-2-fallback-ladder)
- [ ] **POC-4** KV: binary round trip is byte-identical; read-after-write from another region; cached misses on fresh keys; `cacheTtl` effect
- [ ] **POC-5** D1: the limiter statement under 20 concurrent calls; `rows_written` per call; `db.batch()` rollback; foreign keys enforced; views and the `json_valid` check; `AUTOINCREMENT` not reused after a delete; `sqlite_sequence` readable; export includes views
- [ ] Record go or no-go and update [data-model](data-model.md), [uploads](uploads.md) and [free-tier](free-tier.md) with measured numbers

### Slice 0.3 Sign-in, bot protection and devices

- [ ] **POC-6** Turnstile on an iPhone and an Android phone: token refresh, what cookies and storage it sets (for the privacy text), `siteverify` latency
- [ ] **POC-7** Rate limiting: is the Rate Limiting binding available on Free; is the free WAF rule available; behaviour per location
- [ ] **POC-8** Google sign-in end to end with `oauth4webapi` and `jose` on `workers.dev` and `localhost`; Personal mode availability; confirm what `oauth4webapi` verifies by itself; allowlist bootstrap page
- [ ] **POC-9** Client photos on iPhone Safari (camera, library, HEIC, Live Photo, Display P3), Android Chrome and desktop: decode time and memory at 12 MP and 48 MP, output size, orientation, retry on a flaky network
- [ ] **POC-10** Link previews with a WebP `og:image` in WhatsApp, iMessage, Facebook, X, Discord and Slack
- [ ] **POC-12** Backup: `wrangler d1 export`, pick the KV fetch mechanism, restore into scratch D1 and KV
- [ ] Delete the PoC Worker and data; fold results into the docs and the [open decisions](#open-decisions)

## Phase 1 — Foundation and read-only public site

### Slice 1.1 Scaffold and tooling (no user-visible behaviour)

- [x] Vite, React (with the React Compiler) and TypeScript with the Cloudflare Vite plugin; `wrangler.jsonc` as in the [architecture overview](README.md#cloudflare-configuration); Hono Worker skeleton
- [x] Adopt the supplied ESLint, Prettier and TypeScript configs with the changes listed under [tooling](README.md#tooling): install the plugins they import, drop `vitest/globals` and `stories`, add `tsconfig.worker.json`, extend the ESLint `ignores`; relax any rule that slows work
- [x] Scripts `dev`, `build`, `preview`, `lint`, `lint:fix`, `format`, `format:check`, `tsc`, `cf-typegen` and `check` (lint, Prettier check, type-check, build)
- [ ] Confirm Prettier and ESLint fix-on-save work in the editor (the CLI already formats and lints without conflict)
- [x] `.gitignore` (`node_modules`, `dist`, `.wrangler`, `.dev.vars`, `backups`) and `.dev.vars.example`
- [x] `src/styles/tokens.css` from the [design brief](../design-brief.md#visual-language); global styles, self-hosted fonts, layout shell and a React Router data router

### Slice 1.2 Database and seed (no user-visible behaviour)

- [x] `migrations/0001_init.sql` from [data-model](data-model.md#schema), with `settings` seeded from the [defaults](abuse-and-moderation.md#defaults)
- [x] Dev seed: four sample runes with chapters and sample WebP portraits written to local KV
- [x] Public read queries in `worker/lib/`, with the whereabouts rule written once

### Slice 1.3 Public read API and pages (delivers **C1**)

- [x] Ask whether to run `create-specification` for C1; set up the minimal Playwright-BDD harness (two projects, per-run state, `e2e` and `e2e:wip`); replace the TurnKeeper content of `.agents/skills/create-specification/project-context.md` with Karmic Runes settings
- [x] Worker routes: `GET /api/stones`, `/api/stones/:id`, `/api/stones/:id/events`; `/images/:id` and `/thumb` with the view check, ETag and headers; HTML shell with boot JSON and Open Graph tags; canonical redirects, 404, archived handling, `sitemap.xml`, `robots.txt`
- [x] Pages: Home, Stone, About, NotFound, built from the [components](../design-brief.md#components)
- [x] Mobile-first responsive pass, focus order, image dimensions set to avoid layout shift

### Slice 1.4 First deploy (no user-visible behaviour)

- [x] Security headers and CSP in Worker middleware; `public/_headers` for hashed assets
- [x] Deploy to `workers.dev`, then attach `karmic-runes.co.uk`
- [ ] Confirm hashed assets never invoke the Worker and Workers Cache is off
- [x] Production shows the empty state ("The first runes are being painted")

## Phase 2 — Image pipeline and admin

### Slice 2.1 Image pipeline (delivers **C2**)

- [x] `worker/lib/photos/`: stream cap, sniff, animation scan, `info()` checks, two variants, WebP sanitiser and verifier, hash, KV put, get and delete, D1 reserve and finalise helpers, on the [open decisions](#open-decisions) defaults until POC-2 and POC-3 are done
- [x] Specify and automate C2 at API level using a seeded session, a JPEG fixture with EXIF GPS and XMP, and a non-photo fixture, through the admin session check and `POST /api/admin/stones/:id/images` pulled forward from Slices 2.2 and 2.3

### Slice 2.2 Admin sign-in (delivers **C3**)

- [x] Google flow, transaction cookie, ID-token verification, allowlist bootstrap page, session creation and cookie, logout and sign out everywhere (the admin middleware with its allowlist, CSRF and Origin checks arrived in Slice 2.1)
- [x] Code-split admin shell and `GET /api/admin/session`
- [x] Specify and automate C3 (no session, expired or altered session refused; seeded session accepted)
- [x] By hand on production: real sign-in works
- [ ] By hand on production: a different Google account is refused

### Slice 2.3 Stone management (no automated tests)

- [x] Admin API and screens: list, create, edit (name, tagline, lore, painted date, element, rarity, traits editor, featured), publish, unpublish, archive, delete a draft
- [x] Portrait upload screen using the 2.1 endpoint, with alt text and ordering
- [x] Chapters: release chapter (place, optional photographs), notes, edit and remove; preview as the public sees it

### Slice 2.4 First real runes (no automated tests)

- [ ] Publish the first real runes; open each on production

## Phase 3 — Public submissions

### Slice 3.1 Find form (no automated tests)

- [x] Lazy route `/:id/found`: photo picker (take or choose; the picker and client pipeline already exist from Slice 2.3), client pipeline per [uploads](uploads.md#client-pipeline-ux-only), preview, progress, error and retry states
- [x] Fields (place, comment), Turnstile and idempotency key
- [x] Confirmation screen with moderation expectations, privacy hint and etiquette copy

### Slice 3.2 Submit endpoint (delivers **C4**)

- [x] The [gates](abuse-and-moderation.md#submission-gates) in order, limiter primitive, settings and kill switches, pending, storage and monthly guards, pipeline reuse, status by moderation mode, link-hold rule, optional webhook
- [x] Error codes mapped to friendly messages
- [x] Specify and automate C4 (off switch, limit reached, no verification), specified in `e2e/features/public/leaving-a-find.feature`

### Slice 3.3 Cleanup cron (no automated tests)

- [x] Daily `scheduled()` handler: stale `processing`, expired limiter rows and sessions, purge of rejected items in batches of at most 400, null old `ip_hash`
- [ ] Dry-run once against real data before the deletes are enabled

## Phase 4 — Moderation and reports

### Slice 4.1 Moderation queue (delivers **C5**)

- [x] Pending list with photograph preview through the admin image route (retry for KV propagation); approve and reject (both set `moderated_at` on the event and photograph, which the [purge](abuse-and-moderation.md#retention) counts from)
- [x] Remove a photograph only; edit or clear text with a `moderation_note`
- [x] Specify and automate C5 (pending hidden including the direct photograph address; approved shows; rejected stays hidden), specified in `e2e/features/admin/moderating-a-find.feature`

### Slice 4.2 Reports (no automated tests)

- [x] "Report this" dialog and endpoint with Turnstile, limits and uniqueness; admin list with hide and dismiss

### Slice 4.3 Dashboard and settings (no automated tests)

- [x] Usage panel (storage against the cap with a warning at 80%, transformations this month, finds today, pending, open reports)
- [x] Settings form (switches, moderation mode, limits, storage cap up to 950 MB)

## Phase 5 — Polish and launch

### Slice 5.1 Visual polish

- [x] Motion (floating hero, legendary foil, scroll reveals, all honouring `prefers-reduced-motion`), textures, element glyphs, empty and error states, favicon and share image
- [ ] JPEG `og` variant for portraits if POC-10 found a problem

### Slice 5.2 Performance and accessibility

- [x] Meet the [budgets](../design-brief.md#performance-budget); Lighthouse on the stone page and form (local production build, brotli: performance 99 and 98, accessibility 100); keyboard pass; contrast and touch targets
- [ ] Screen-reader pass by hand (VoiceOver on iPhone, TalkBack on Android) on the stone page and find form; re-run Lighthouse against production after the first deploy

### Slice 5.3 Security and compliance

- [x] Work through the [admin auth checklist](admin-auth.md#review-checklist-phase-5); audit CSP and headers; search the built bundle for secret names
- [ ] Record the Online Safety Act illegal-content risk assessment (due within three months of launch); About page terms, privacy and a named contact; check the report tool; rehearse the takedown runbook

### Slice 5.4 Operations and launch

- [x] `npm run backup` and restore scripts
- [ ] Restore drill; put the routine checks in your calendar
- [ ] Launch checklist: `workers_dev` and preview URLs off, `exiftool` on a served photograph, announce

## Backlog

Each becomes a slice when chosen.

- Journey map: geolocation helper, nullable rounded coordinates, map view
- Public "passed on" flow
- Browse filters and search by property
- Admin notifications by email or push
- Cloudflare Web Analytics
- Photographs to R2 ([ADR-0003](../adr/0003-photographs-in-workers-kv.md))
- A second admin or passkeys

## Open decisions

| Decision | Settled by | Default until then |
|----|----|----|
| Server-side processing viable and within CPU | POC-2, POC-3 | Yes, with the fallback ladder |
| ICC profile handling in the sanitiser | POC-2 | Drop it |
| Variant sizes and qualities | POC-2 | 1,600 px at 80, 640 px at 75 |
| Google consent mode | POC-8 | Personal; else External in Testing |
| Use of the Rate Limiting binding and WAF rule | POC-7 | D1 limiter only |
| Client HEIC handling | POC-9 | HEIC decoded in the browser (libheif WebAssembly in a worker, JPEG out); confirm on a real iPhone and Android |
| JPEG `og` variant | POC-10 | Not built |
| KV backup fetch mechanism | POC-12 | `wrangler kv key get` loop |
