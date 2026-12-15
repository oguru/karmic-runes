---
title: 'Slice 4.3: Dashboard and settings'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: '81cc019c1d03febd9eb8b2e28c9e3d9251840a9c'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/abuse-and-moderation.md', '{project-root}/docs/architecture/free-tier.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The switches and limits that protect the free allowances can only be changed in SQL, and the admin cannot see how close storage, transformations and the review backlog are to their caps.

**Approach:** Finish roadmap Slice 4.3 with one admin page, `/admin/settings` ("Settings and usage" in the design brief), linked from the admin nav: a usage panel above a settings form. No scenarios: the slice is marked "no automated tests".

## Boundaries & Constraints

**Always:**
- Usage: storage used against the cap (megabytes and percentage, plus a warning at 80% or more, and whenever the cap is 0), transformations this month against its limit, finds today against the daily site limit, pending finds, open reports. Counters are the limiter's own rows (`transformations:month`, `global:day`) for the current window; storage and pending use the sums `assertRoomForFind` already uses, which become shared.
- Settings form: submissions switch, moderation mode (hold every find for review, or publish first and review afterwards), the six count limits, storage cap in whole megabytes (1 MB = 1,000,000 bytes). One Save for the whole form, disabled until something changed and while any value is invalid; unsaved changes are shown like the rune editor.
- Limits are integers from 0. Storage cap at most 950,000,000 bytes and the monthly transformations limit at most 5,000 (the platform allowance), validated on the Worker and mirrored on the client from the same constants. Saving never touches stored photographs or counters.
- Routes sit under the existing admin middleware: `GET /api/admin/settings`, `PUT /api/admin/settings` (204; 400 `invalid_request`), `GET /api/admin/usage`. Unreadable settings on GET is 503.
- Reuse: `readSettings`, `Switch`, `RadioGroup`, `TextField`, `Ledger`, `useAdminAction`, `sendAdmin` and the rune editor's saved-versus-edited pattern. Lazy admin route like its siblings.

**Never:** a confirmation or safeguard on saving (a lowered cap or limit just refuses later finds), per-stone or report limits, usage history or charts, Cloudflare platform usage, `SUBMISSIONS_DISABLED` shown or editable, new scenarios or unit tests, commits.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Open page | settings readable | usage and form show saved values; form clean | Settings unreadable: 503, admin error page |
| Storage high | used 80% or more of the cap, or cap 0 | warning beside storage | N/A |
| Edit | any field changed | Save enabled, "Unsaved changes" | N/A |
| Invalid | empty, negative, fractional, over a maximum | Save disabled | Worker refuses the same values with 400 |
| Save | valid values | row updated, page reloads with new values, form clean | Failure message under the form |

</frozen-after-approval>

## Code Map

- `worker/lib/finds/assertRoomForFind.ts` -- `countPendingFinds`, `sumStoredBytes` move to new `worker/lib/usageCounts.ts`, with `countOpenReports` and `readUsage` (reads `global:day` and `transformations:month` rows for `dayWindow` and `monthWindow`)
- `worker/lib/finds/rateLimiter.ts` -- export `FINDS_TODAY_BUCKET`, `TRANSFORMATIONS_BUCKET`; `acceptFind.ts` uses them instead of its literals
- `worker/lib/finds/readSettings.ts` -- reuse `readSettings`; `moderation_mode` typed with `ModerationMode`
- New `worker/lib/adminSettings.ts` (`getAdminSettings` camel-cased, `updateSettings`), `settingsSchema` in `worker/lib/adminInput.ts`, `worker/routes/adminSettings.ts` mounted at `/settings` and `/usage` in `worker/routes/adminApi.ts`
- `src/constants/settings.ts` (limits with labels and maximums, moderation options, megabyte size, warning ratio); `ADMIN_SETTINGS_PATH`, `ADMIN_USAGE_PATH`, `ADMIN_SETTINGS_PAGE_PATH` in `src/constants/admin.ts`; `SETTINGS_HEADING` in `pageHeadings.ts`
- `src/models/settings/` -- `AdminSettings`, `AdminUsage`, `ModerationMode`, `CountLimitKey`, `SettingsFields`
- New `src/utils/view/storage.ts` (megabytes, percentage, warning rule); `src/pages/AdminSettings/` -- `AdminSettings.tsx`, `adminSettingsLoader.ts`, `UsagePanel.tsx`, `SettingsForm.tsx`, `settingsFields.ts` (settings to strings and back, null when invalid), CSS module
- `src/router.ts` (lazy `settings` child) and `AdminLayout.tsx` (nav link)
- Docs: `docs/architecture/{README,roadmap}.md`, `README.md` status; `docs/architecture/abuse-and-moderation.md` only if a number moves

## Tasks & Acceptance

**Execution:**
- [x] Worker: shared usage counts, bucket constants, settings read and write, schema, routes
- [x] Client: models, constants, storage view helper, settings page, route and nav link
- [x] Docs as in the Code Map; tick the roadmap tasks

**Acceptance Criteria:**
- Given a seeded database, when the admin opens Settings, then the usage panel and form show the stored values.
- Given a changed limit and the switch turned off, when the admin saves, then the page shows the new values and the public find form is refused as paused.
- Given the find scenarios, when they run, then they still pass on both projects.

## Implementation Notes

- `npm run check` exits 0 and `npm run e2e` passes 50 of 50 on both projects after `countPendingFinds` and `sumStoredBytes` moved out of `assertRoomForFind` and the limiter bucket names became constants.
- Every matrix row except the unreadable-settings 503 was run once with a throwaway Playwright spec against the e2e server and then deleted (no automated tests for this slice): the usage figures, six invalid bodies refused with 400, a blank field disabling Save, a save of switch, limit and storage cap reloading with the new values, and the warning at a cap of 0.
- Storage cap input accepts decimal megabytes (rounded to bytes) so a cap set in SQL that is not a whole megabyte still round-trips.

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| Finds today counts attempts that passed Turnstile, including failed uploads | low | rejected | It is the counter the daily site limit is checked against, so it is the figure that matters; the abuse doc states the same rule |
| Concurrent saves could overwrite each other | false | rejected | One admin and one row; the whole form is sent each time |
| Count fields accept forms such as `1e3` or `0x10` | low | rejected | The value is still a non-negative integer within range and is saved as one |
| The usage panel shows the saved limits, not the unsaved form | false | rejected | Intended: the panel reports what is in force (Design Notes) |
| `usageCounts.ts` and `finds/` import each other | false | rejected | `usageCounts` imports only `finds/rateLimiter`, which imports nothing from it, so there is no cycle |

## Design Notes

Settings and usage share a page because the numbers being limited sit beside the limits. The panel reads the saved settings, not the form, so it never shows figures that are not in force.

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e` -- expected: existing scenarios still pass (the find endpoint and limiter were touched)
