---
title: 'Slice 3.3: Cleanup cron'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: 'b297618f4e383da309728b8510579cb14b672d73'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/abuse-and-moderation.md', '{project-root}/docs/architecture/data-model.md', '{project-root}/docs/architecture/uploads.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Nothing removes the `processing` rows a failed upload leaves, expired limiter rows and sessions, rejected finds after their 30 days, or old network keys, so the data the docs promise to forget is kept for ever.

**Approach:** A daily `scheduled()` handler (`17 3 * * *`) that follows the [retention table](../../docs/architecture/abuse-and-moderation.md#retention): purge stale `processing` and old `rejected` photographs and chapters, delete expired limiter rows and sessions, null `ip_hash` after 30 days, and log the counts. The dry run of the deletes against real data stays a task for the user.

## Boundaries & Constraints

**Always:**
- The purge touches only `processing` and `rejected` rows, never `pending` or `approved` ones. KV bytes are deleted before the rows; a failed KV delete keeps its row for the next run. Order: reports, then photographs, then chapters.
- At most 400 photographs are purged per run, processing and rejected together, because KV allows 1,000 deletes a day and a photograph has two keys.
- A rejected photograph is purged 30 days after `images.moderated_at`, which a new forward-only migration `0002` adds. A rejected photograph with no `moderated_at` is never purged. A chapter is purged only when it has no photograph left.
- A `CLEANUP_DRY_RUN` variable (any value except empty or `0`, as `SUBMISSIONS_DISABLED`) makes the cron log what it would remove and change nothing.

**Never:** The moderation queue or any code that rejects a find or photograph (Slice 4.1), the dry run itself, a deploy, a unit test or scenario, commits.

</frozen-after-approval>

## Code Map

- `worker/index.ts` -- default export becomes `{ fetch: app.fetch, scheduled }`
- `worker/cron/runCleanup.ts` -- new: dry-run flag, runs both steps, logs one JSON line of counts
- `worker/cron/purgeEntries.ts` -- new: photograph ids (limit 400), KV bytes, rows via `json_each(?1)`, then chapters with no photograph left (ids still to be deleted excluded, so a dry run counts them too)
- `worker/cron/expireRows.ts` -- new: expired `rate_limits` and `admin_sessions`, `ip_hash` nulling on `events` and `reports`; counts by `SELECT COUNT(*)` when dry, `meta.changes` otherwise
- `worker/lib/photos/photoStorage.ts` -- `deletePhoto`, reused
- `worker/lib/isFlagSet.ts` -- new, extracted from the private `isSwitchedOff` in `worker/lib/finds/acceptFind.ts`, which then imports it
- `src/constants/retention.ts` -- new: the periods and the 400 cap, using `src/constants/time.ts`
- `migrations/0002_image_moderated_at.sql` -- new: `ALTER TABLE images ADD COLUMN moderated_at INTEGER`
- `wrangler.jsonc`, `.dev.vars.example`, `worker-configuration.d.ts` (via `npm run cf-typegen`) -- cron trigger, `CLEANUP_DRY_RUN`
- `docs/architecture/{data-model,abuse-and-moderation,operations,README,roadmap}.md`, `README.md` -- column, runbook SQL sets `moderated_at`, variable, cron now configured, tick the build task (not the dry run)

## Tasks & Acceptance

**Execution:**
- [x] `migrations/0002_image_moderated_at.sql`, `src/constants/retention.ts`, `worker/lib/isFlagSet.ts`, `worker/lib/finds/acceptFind.ts` -- column, constants, shared flag helper
- [x] `worker/cron/*`, `worker/index.ts`, `wrangler.jsonc`, `.dev.vars.example`, `worker-configuration.d.ts` -- the cron
- [x] Docs -- as listed in the Code Map

**Acceptance Criteria:**
- Given `processing` rows older than 15 minutes, rejected rows older than 30 days, expired limiter rows and sessions and old `ip_hash` values, when the cron runs, then they are removed or nulled and the counts are logged.
- Given `pending` or `approved` rows, newer rows, or a rejected photograph with no `moderated_at`, when the cron runs, then they are untouched.
- Given `CLEANUP_DRY_RUN=1`, when the cron runs, then the log shows the counts and no row or KV key changes.

## Implementation Notes

- Built and verified: `npm run check` exits 0. Checked by hand against a throwaway local database (deleted afterwards) seeded with rows of every status: a dry run logged `photographs 3, chapters 2, rateLimits 1, sessions 1, eventNetworkKeys 3, reportNetworkKeys 3` and changed no row; the real run removed exactly those photographs, chapters, reports, limiter rows and sessions, deleted the two KV keys of a purged photograph and kept the keys of a newer one, nulled the old `ip_hash` values, and left pending, approved, fresh and `moderated_at`-less rows alone.
- The log line uses `console.warn` because the lint config allows only `warn` and `error`.
- `isSwitchedOff` in `acceptFind.ts` became the shared `isFlagSet`, used for `SUBMISSIONS_DISABLED` and `CLEANUP_DRY_RUN`.
- Slice 4.1 must set `moderated_at` on the event and photograph when it rejects them; the roadmap task says so.
- The dry run against real data is still a task for the user, so that roadmap task stays unticked.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| A failure in the purge stops the expiry step for that day | low | rejected | The next run retries both, nothing depends on the same-day run, and guarding it adds branches |
| A rejected event whose photograph is still `approved` (an operator error) is never purged | low | rejected | Intended: the purge never touches `approved` rows; the runbook now rejects the photograph with its event |
| Rejected rows with no `moderated_at` are never purged | low | rejected | Intended and stated in the spec; Slice 4.1 sets it |
| Reports nulled of `ip_hash` after 30 days can be repeated by the same network | low | rejected | The doc keeps hashes only 30 days by design |
| CPU time for 400 photographs against the 10 ms free limit is unmeasured | maybe-false | defer | Only I/O waits and 800 KV calls; the normal run has no rows. Settled by the user's dry run and POC-3 style measurement |
| No scenario covers the cron | n/a | not a gap | The slice is marked "no automated tests"; `testing.md` lists the cron as checked by a one-off dry run |

## Verification

**Commands:**
- `npm run check` -- expected: exits 0

**Manual checks:**
- Against a throwaway local database (`npm run db:migrate`, seed rows of each status, trigger `/cdn-cgi/handler/scheduled` on `npm run dev`): the rows above are removed, the rest untouched, and a dry run changes nothing
