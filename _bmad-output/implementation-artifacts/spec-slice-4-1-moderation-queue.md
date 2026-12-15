---
title: 'Slice 4.1: Moderation queue and C5'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: 'c809de1d571841f5bea19e55706ad75b6ba2d21e'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/abuse-and-moderation.md', '{project-root}/docs/architecture/data-model.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Finds are accepted as `pending`, but nothing lets the admin see or decide on one, and nothing proves a pending or rejected find, photograph included, stays hidden from the public.

**Approach:** Build the first half of roadmap Slice 4.1: an admin queue page listing pending finds with their photographs, and approve and reject actions, so C5 is automated. The scenarios in `e2e/features/admin/moderating-a-find.feature` are the acceptance criteria. Removing a photograph on its own, editing or clearing text and `moderation_note` stay unticked in the roadmap for the next chunk.

## Boundaries & Constraints

**Always:**
- Routes as the architecture README lists them: `GET /api/admin/queue`, `POST /api/admin/events/:id/approve` and `/reject`, behind the existing admin middleware.
- Approve and reject act only on a `pending` find and change the event and its pending photographs together in one `db.batch()`, setting `moderated_at` on both (the purge counts from it). A find that is not pending is a 404.
- Public reads stay on the views; nothing public changes. KV bytes are never deleted on a decision.
- The queue reuses `JourneyTimeline` and `StonePhoto`, with photographs through the admin image route, and a photograph that is not in this region's KV yet is retried a few times.
- Rejecting needs no confirmation: it is reversible until the purge.

**Never:** remove-photograph-only, text editing, `moderation_note`, reports, settings, dashboard, the pending count in navigation, auto moderation, a second scenario for what C5 already proves, unit tests, commits.

</frozen-after-approval>

## Code Map

- `worker/lib/stoneReads.ts` -- export `listImages`, `groupImages` (take `Pick<RowSource, "images">`) and a new `toPublicEvent` extracted from `listEvents`
- `worker/lib/findModeration.ts` -- new: `listPendingFinds` (oldest first, `id > before`), `decideFind(db, id, "approved" | "rejected")`
- `worker/lib/pageQueries.ts`, `worker/lib/paging.ts` -- `idPageQuery` shared by `stonesQuery` and new `queueQuery`; `QUEUE_PAGE_SIZE`
- `worker/routes/adminQueue.ts` -- new, `GET /`; `worker/routes/adminEvents.ts` -- approve and reject; `worker/routes/adminApi.ts` -- mount `/queue`
- `src/models/events/QueuedFind.ts`, `src/constants/admin.ts`, `src/constants/pageHeadings.ts` -- model, paths, button labels, heading
- `src/pages/AdminQueue/` -- new page, loader, queue item and CSS module; `src/router.ts`, `src/pages/Admin/AdminLayout.tsx` -- route and nav link
- `src/components/atoms/StonePhoto/StonePhoto.tsx`, `src/hooks/useImageRetry.ts` -- remount the image after an error, a few times
- `e2e/steps/finds.ts`, `e2e/steps/moderation.ts`, `e2e/support/actions/{finds,moderation,runes}.ts`, `e2e/support/seeding/seeding.ts`, `e2e/support/scenarioState.ts` -- steps and actions for `moderating-a-find.feature`; `submitFind` takes a named options object; `FindAttempt` remembers rune and place; the admin cookie goes on the page context only while the admin works
- `README.md`, `docs/architecture/{README,roadmap,testing}.md` -- status, routes, ticks, the C4 note about counting pending finds

## Tasks & Acceptance

**Execution:**
- [x] `e2e/features/admin/moderating-a-find.feature` -- `@planned` to `@wip`, back to untagged once green
- [x] Worker queue reads, decisions and routes as in the Code Map
- [x] Admin queue page, nav link, model and constants
- [x] Photograph retry in `StonePhoto`
- [x] e2e steps, actions and seeding for the three scenarios
- [x] Docs as in the Code Map; split the roadmap's 4.1 tasks so the delivered half is ticked

## Implementation Notes

- Built and verified on both projects: `npm run check` exits 0, `npm run e2e:wip` passed 6 of 6, and `npm run e2e` passes 50 of 50 (C1 to C5).
- A `__Host-` cookie is rejected by Playwright's `addCookies` when given a `url` ("Invalid cookie fields"); an explicit `domain` and `path` works, and Chromium accepts the secure cookie for `127.0.0.1` over http.
- `StonePhoto` retries every image that fails to load (three times, three seconds apart), public ones included, rather than only the admin's; the roadmap asked for the retry on the admin preview, and a prop through `JourneyTimeline` and `JourneyChapter` would have cost more than it saved.
- `submitFind` now takes a named options object, and `chaptersFrom` reads a missing `comment` column as empty.
- `SESSION_COOKIE_SENT_NAME` replaces the `__Host-` literal the upload action carried.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| `StonePhoto` retries hidden or removed photographs on the public site, costing up to three extra Worker requests per view | low | rejected | Only a photograph that is not served fails to load; public pages link approved photographs, and the guard would be a prop through three components |
| `useImageRetry` sets a timer with no cleanup, so a state update can fire after unmount | false | rejected | React 18 and later ignore state updates on an unmounted component, and the timer holds nothing else |
| Approve and Reject buttons share one accessible name across every queued find | low | rejected | Each sits inside an `article` named by its find's heading; naming each button by find would change the labels the action layer locates by |
| `decideFind` could approve an event whose photograph is still `processing` | false | rejected | Reserve and finalise set the chapter and its photograph to `pending` in one batch, so a pending event never has a processing photograph |
| Reject would pass if it left the find pending | false | rejected | The action waits for the find to leave the queue, which lists only pending finds, and the journey and photograph checks run afterwards |
| Queue paging cursor is named `before` though the list runs oldest first | low | rejected | `useLoadMore` fixes the parameter name; the README row and `listPendingFinds` say what it holds |
| Eight CSS modules repeat the same flex-row `.actions` | low | defer | Pre-existing pattern the queue followed; extracting it touches every admin screen; logged in `deferred-work.md` |
| Queue paging and the empty state have no scenario | n/a | not a gap | Not critical under `testing.md`; C5 covers the guarantee |

## Design Notes

- The admin signs in for the queue scenarios by putting the seeded session's cookie on the page context, and the cookie is cleared after the decision so the visitor's page load is anonymous.
- A find's photograph id is read from the local D1 file (`seeding`), because no public or admin address lists it by finder.

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e` -- expected: all scenarios pass with `@wip` removed
