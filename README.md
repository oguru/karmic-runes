# Karmic Runes

The home of [karmic-runes.co.uk](https://karmic-runes.co.uk): a project of unique hand-painted stones released into the world. Each Karmic Rune has its own name, lore and journey; people who find one visit its web address, share a photograph and where they found it, and leave it for the next person.

**Status:** planning complete, the scaffold (Slice 1.1), database and seed (Slice 1.2) and the public read API and pages with the first critical scenario, C1 (Slice 1.3), are in place. The security headers and CSP (first task of Slice 1.4) are in too, and so are the image pipeline, the admin session check and the portrait upload endpoint with the second critical scenario, C2 (Slice 2.1). Admin sign-in with Google, sessions, sign out and the `/admin` shell are built, with the third critical scenario, C3 (Slice 2.2); real sign-in still needs checking by hand against a Google client. Stone management is built (Slice 2.3): an admin rune list and an in-place editor with portraits, chapters, choosing a rune's number, publishing and deleting, plus the browser photo pipeline. The find form (`/:id/found`, Slice 3.1) and its submit endpoint with the abuse gates and the fourth critical scenario, C4 (Slice 3.2), are built; local setups need the names in `.dev.vars.example` (`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `IP_HASH_SECRET`) in their `.dev.vars`, and submitting needs network access because Turnstile is always checked with Cloudflare. The daily cleanup cron (Slice 3.3) is built; run `npm run db:migrate` to pick up migrations `0002` and `0003` (a rune's public number is now given when it is first published, so drafts have none; local data made before that needs `npm run db:seed` again), and set `CLEANUP_DRY_RUN` for the first run against real data. The admin queue at `/admin/queue` (Slice 4.1) lists pending finds with their photographs, approves or rejects them, removes a photograph on its own and edits or clears a find's text, with the fifth critical scenario, C5. Reports (Slice 4.2) are built: every public chapter with a photograph has "Report this", and the open reports sit under the pending finds for the admin to hide or dismiss. The admin Settings page (`/admin/settings`, Slice 4.3) shows usage against the limits and edits the switches, moderation mode, limits and storage cap. The visual polish (Slice 5.1) is in: paper grain, star speckle, motion that respects `prefers-reduced-motion`, element glyphs, calm empty and error states, a favicon and a default share image. The performance and accessibility pass (Slice 5.2) is done apart from a screen-reader check by hand: Lighthouse on a local production build scores performance 98 to 99 and accessibility 100 on the stone page and find form. The admin auth checklist, the CSP and headers and the built bundle have been audited (Slice 5.3, first task). `npm run backup` and `npm run restore:photos` (Slice 5.4) copy the database and every photograph out of Cloudflare and back; the restore drill is still to be done by hand. The deploy itself waits on Phase 0 (accounts and proof of concept), in the [roadmap](docs/architecture/roadmap.md).

## How it is built

A single Cloudflare Worker with Static Assets, D1, Workers KV, the Images binding, Turnstile, Email Sending (the contact page) and Resend (the admin mailbox), all on free plans. React, Vite and TypeScript on the front end; Hono on the Worker; Google sign-in for the one admin. No payment details, no keep-alive requests, no accounts for visitors. Linting and formatting use the repo's own ESLint and Prettier configs.

## Documentation

- [Architecture index and overview](docs/architecture/README.md)
- [Roadmap and task tracking](docs/architecture/roadmap.md)
- [Design brief](docs/design-brief.md)
- [Glossary](CONTEXT.md)
- [Decision records](docs/adr/)

## Testing

Critical paths only, with a handful of end-to-end scenarios and no unit tests ([policy](docs/architecture/testing.md)).

## Running it

Needs Node 22 (Miniflare asks for 22.19 or newer but runs on 22.16 with an engine warning) and npm.

```text
npm install
npm run dev          Vite dev server with the Worker running in the Workers runtime
npm run check        lint, Prettier check, type-check (app, Worker, Vite config) and build
npm run preview      serve the production build locally
npm run format       Prettier over src, worker, e2e and the configs (lint:fix does not run Prettier)
npm run lint:fix     ESLint with fixes (import order and the rest)
npm run cf-typegen   regenerate worker-configuration.d.ts after editing wrangler.jsonc or .dev.vars.example
npm run db:migrate   apply migrations/ to the local D1 database
npm run db:migrate:remote  apply migrations/ to the production D1 database, before deploying code that needs them
npm run db:reset-limits  clear the local rate limits and used Turnstile tokens (the dummy token is single use per day, so run this between local submissions)
npm run db:seed      reset the local D1 database to four sample runes (three published, one retired, plus a hidden draft) and write their sample WebPs to local KV
npm run db:seed:photos  optional: cut your own portraits for the three sample runes from scripts/seed/local/originals/ (then run db:seed)
npm run backup       export the production D1 database and every photograph to backups/<timestamp>/ (add --local for local state)
npm run restore:photos  verify a backup and put its photographs into a KV namespace: -- <backup folder> --namespace-id <id> (or --local)
npm run e2e          build, serve the production app on port 4173 with fresh local state and run every scenario on the chromium and mobile projects
npm run e2e:wip      the same, for scenarios tagged @wip only
npm run e2e:steps    list the step definitions
```

The first `e2e` run needs the Playwright browser: `npx playwright install chromium`.

A fresh clone, or a changed `database_id` in `wrangler.jsonc` (which points the dev server at a new, empty local database), needs `npm run db:migrate` then `npm run db:seed` before `npm run dev`; otherwise pages fail with `no such table: public_stones`.

`db:seed` only ever touches local state in `.wrangler/state`. The sample photographs in `scripts/seed/images/` are generated placeholders named by image id (`<id>.large.webp`, `<id>.thumb.webp`).

To use real photographs for the sample runes without committing them, put `1.webp`, `2.jpg` and `3.jpg` (any of them) in `scripts/seed/local/originals/` (git-ignored), run `npm run db:seed:photos`, then `npm run db:seed`. Each is cut square around its gem (the crops are in `scripts/buildSeedPhotos.mjs`) and replaces that rune's placeholder; `db:seed` picks up whatever is in `scripts/seed/local/`. The photographs' ids come from their content, so a rebuilt photograph is never hidden behind a copy your browser cached an hour ago.

Copy `.dev.vars.example` to `.dev.vars` for local secrets and the admin allowlist (git-ignored). `CONTACT_INBOX` can be any address locally: `/contact` does not send, it logs the email and writes it to `.wrangler/tmp/email/`. Sending for real is a one-off Cloudflare setup, in [operations](docs/architecture/operations.md#contact-email). The admin mailbox at `/admin/mail` needs `npm run db:migrate` and, to send, a `RESEND_API_KEY` ([operations](docs/architecture/operations.md#admin-mailbox)); the same key sends the emails to people who asked to hear when a rune is found again ([watchers](docs/architecture/data-model.md#watchers)), and without it nothing is sent. `CONTROLLER_NAME` is the name the [privacy page](docs/architecture/operations.md#configuration) shows when "Show the name" is pressed (in production, `npx wrangler secret put CONTROLLER_NAME`); leave it empty and the button says the name could not be shown. To sign in locally, also set `PUBLIC_ORIGIN=http://localhost:5174` there and register `http://localhost:5174/auth/google/callback` on the Google client. Tooling choices and version pins are under [Tooling](docs/architecture/README.md#tooling).
