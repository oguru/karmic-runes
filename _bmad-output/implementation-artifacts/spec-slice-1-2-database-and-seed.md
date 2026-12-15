---
title: 'Slice 1.2: Database and seed'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: '32f2b46c70d10fb21567ef8b2b8f12837ecdf160'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/data-model.md', '{project-root}/docs/architecture/abuse-and-moderation.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The Worker has no database. Slice 1.3's public API and pages need the schema, sample data to render and queries that read it, including the whereabouts rule.

**Approach:** Add `migrations/0001_init.sql` from the data model with `settings` seeded from the documented defaults, a local-only dev seed (SQL plus portrait WebPs written to local KV), and public read queries in `worker/lib/` with whereabouts written once (roadmap Slice 1.2).

## Boundaries & Constraints

**Always:**
- Schema, views and `settings` values copied verbatim from `data-model.md` and `abuse-and-moderation.md#defaults`.
- Read queries use only the `public_*` views, parameterised SQL, no ORM; whereabouts is computed in one `worker/lib/` function and returned in the payload as text, so the client never repeats the rule.
- Seed targets local state only (`--local`), is rerunnable, and uses fixed ids and times so data is stable.
- Repo rules: UK English identifiers, `@/` alias, no barrel files, no comments beyond JSDoc, no duplication, `.tsx` untouched.

**Never:** routes, pages or API handlers (Slice 1.3); admin or write queries; image pipeline or sanitiser; remote D1 or KV, `wrangler login`, deploys; tests or Playwright (no critical scenario); moving types into `src/models` before the client needs them; commits.

</frozen-after-approval>

## Code Map

- `docs/architecture/data-model.md#schema`, `#whereabouts` -- schema, views, whereabouts table to implement
- `docs/architecture/abuse-and-moderation.md#defaults` -- `settings` row values
- `worker-configuration.d.ts`, `wrangler.jsonc` -- `Env.DB`, `Env.PHOTOS`; D1 `migrations_dir` is `migrations`, database id is the `<id>` placeholder
- `worker/index.ts` -- unchanged; queries are called by Slice 1.3 routes
- `package.json` -- add `zod` (planned dependency, first used for trait JSON) and `db:migrate` and `db:seed` scripts
- Local state lives in `.wrangler/state/v3` (git-ignored) and is shared by wrangler `--local` and the Vite plugin

## Tasks & Acceptance

**Execution:**
- [x] `migrations/0001_init.sql` -- all tables, indexes and views from the data model; `INSERT` of the single `settings` row with the documented defaults -- the one place the numbers are written
- [x] `scripts/seed/seed.sql`, `scripts/seed/*.webp` -- reset then insert three visible runes, each with an approved portrait: published with a release, an approved find that was moved, a pending find and a rejected find; published with only a note (waiting to be released); archived with a release and an approved find that was kept. Add a fourth draft rune with a portrait to prove the views hide it -- exercises the whereabouts rows and every view filter
- [x] `scripts/seed.mjs` -- apply `seed.sql` to local D1, then put each portrait's `img:<id>:large` and `img:<id>:thumb` into local KV -- the "sample WebP portraits written to local KV" task
- [x] `worker/lib/whereabouts.ts` -- pure function from the latest whereabouts-affecting chapter (or none) to the text in the data-model table -- single source of the rule
- [x] `worker/lib/publicQueries.ts`, `worker/lib/traits.ts`, `worker/lib/paging.ts`, `worker/lib/eventTypes.ts` -- list published stones paged by `before` (id, newest first) with portrait and whereabouts via one indexed subquery per stone; get one stone (published or archived) with portraits; list approved chapters paged by an `(occurredAt, id)` cursor with their images; traits parsed with a zod schema -- reads for Slice 1.3
- [x] `package.json`, `package-lock.json` -- `zod`, scripts `db:migrate` (`wrangler d1 migrations apply karmic-runes --local`) and `db:seed`
- [x] `README.md`, `docs/architecture/README.md`, `docs/architecture/roadmap.md` -- run commands, dependency table, status line, tick Slice 1.2

**Acceptance Criteria:**
- Given a clean `.wrangler/state`, when `db:migrate` then `db:seed` run, then both succeed and a second `db:seed` also succeeds.
- Given the seed, when each view is queried through the new functions, then draft stones, pending and rejected chapters and their photographs never appear, and an archived stone appears in the single read but not the list.
- Given the seed, when whereabouts is read for each sample rune, then the text matches the data-model table row for its latest chapter, and a note leaves a rune waiting to be released.
- Given the seeded portraits, when the local KV keys are listed, then every approved image has both `:large` and `:thumb` values that begin with a WebP signature.
- `npm run check` exits 0.

## Implementation Notes

- Verified with a temporary Worker route (removed) that ran every query function against the seeded local D1: pending and rejected chapters, the pending photograph and the draft rune never appear; the archived rune is absent from the list and present in the single read; the note-only rune reads "Waiting to be released"; paging cursors return the right next page.
- Whereabouts chapters missing the place their row needs read "Whereabouts unknown", and a `found` chapter with no outcome reads as `left_in_place`; both recorded in `data-model.md`.
- The latest-chapter join reads `events` by primary key after the `public_events` subquery chooses the id, because joining the view directly scanned every event row.
- Portraits per rune are returned as `portraits` (ordered list) on both summary and detail. Placeholder WebPs were generated once with `sharp` outside the repo and are committed under `scripts/seed/images/`, named by image id so `scripts/seed.mjs` needs no id table. `scripts/seed.mjs` is plain Node because Node 22.16 cannot run TypeScript unflagged; ESLint, Prettier and `tsc` do not cover `scripts/`.
- Query and payload types stay in `worker/lib/` until Slice 1.3 needs them in the client.

## Spec Change Log

## Review Triage Log

Three inline passes over the diff (hand-written part about 25 KB; lock file, WebPs and this spec excluded). Floor N = min(floor(sqrt(25) + 1), 10) = 6.

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| Whereabouts join materialised the `public_events` view and scanned every event row (`EXPLAIN QUERY PLAN` showed `SCAN e`) | medium | patch | Reads grow with total chapters on every list request; fixed by joining `events` by primary key, plan now uses `events_journey` and pk lookups, outputs identical. |
| Event type and outcome unions duplicated in `whereabouts.ts` and `publicQueries.ts` | low | patch | Two sources for one taxonomy; moved to `worker/lib/eventTypes.ts`. |
| `parseTraits` throws on a malformed row, failing that rune's page | low | rejected | Traits are bounded by `json_valid` plus the admin schema on write; a throw surfaces corrupt data instead of hiding it. |
| `seed.mjs` crashes on a non-matching file in `scripts/seed/images/` | low | rejected | The folder is committed and holds only generated WebPs; guarding adds code for a case no one will meet. |
| `scripts/` is outside lint, format and `tsc` | low | rejected | A single 35-line plain script; extending three tool configs costs more than it protects. |
| `groupImages` copies arrays per image | false | rejected | Groups are at most a few images per rune or chapter. |
| `listImages` binds up to `limit` ids, D1 allows 100 | false | rejected | JSDoc caps `limit` at 99 and Slice 1.3 owns the route constants. |
| Seed deletes all stones, events and images | false | rejected | Only runs with `--local`; the script never takes `--remote`. |
| No scenario covers the queries | low | rejected | Slice is marked no automated tests; C1 in Slice 1.3 will exercise them through the API. |

## Design Notes

- Queries are exercised in this slice only through the dev server once Slice 1.3 wires them; until then verify with a temporary script via `wrangler d1 execute --local` running the same SQL, and keep no throwaway code.
- Whereabouts text is sent from the Worker rather than a structured value: it is the only consumer-facing phrasing and keeps the rule in one place.
- No portrait generator is kept: the placeholder WebPs are committed small files.

## Verification

**Commands:**
- `npm run db:migrate; npm run db:seed; npm run db:seed` -- expected: exits 0 each time
- `npm run check` -- expected: exits 0
