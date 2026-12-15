---
title: 'Slice 4.1: Remove a photograph, edit a find'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: '277f6fc11f16e6a12403b5da8b39cea9f244f1b5'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/abuse-and-moderation.md', '{project-root}/docs/architecture/data-model.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The admin can only approve or reject a pending find whole. A good find with one unsuitable photograph, or a comment with a name or address in it, has to be rejected outright.

**Approach:** Finish roadmap Slice 4.1 on the queue page: remove a find's photograph on its own (the photograph becomes `rejected`, the chapter stays as text), and edit or clear a find's place, where it was moved to, and comment, with a `moderation_note` recording why. Both apply to finds still waiting in the queue; the admin then approves as before.

## Boundaries & Constraints

**Always:**
- Routes under the existing admin middleware: `PUT /api/admin/events/:id/moderation` (text and note) and `POST /api/admin/images/:id/reject`.
- Both act only on a `pending` find (and its `pending` photograph); anything else is a 404. A photograph removal sets `status = 'rejected'` and `moderated_at`, like a rejection, and never deletes KV bytes.
- Edited text is cleaned and length-checked exactly as a submission is (one `findSchema` text helper set, not a copy). `leftPlace` is cleared unless the outcome is `moved`; the outcome itself is not editable.
- Removing a photograph and saving an edit need no confirmation: both are reversible until the purge, or by editing again.
- The find stays in the queue after either action.
- The moderation note is optional; a blank note keeps any earlier one.

**Never:** editing or removing on approved finds, outcome editing, a confirmation dialog, reports, dashboard, settings, new scenarios or unit tests, touching `moderating-a-find.feature`, commits.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Remove photograph | pending find, pending photograph | photograph `rejected`, find still pending, chapter shows without it | N/A |
| Edit text | pending find, valid fields | text updated, `moderation_note` set when given, still pending | N/A |
| Clear text | blank place, where moved or comment | stored as null (a blank note keeps any earlier note) | N/A |
| Over a limit | any text over its limit | refused | 400 `INVALID_REQUEST` |
| Not pending | approved, rejected or unknown find or photograph | nothing changes | 404 |

</frozen-after-approval>

## Code Map

- `worker/lib/finds/findInput.ts` -- `findEditSchema` beside the submission schema, reusing its text cleaning; `parseFindInput` unchanged
- `worker/lib/findModeration.ts` -- `editPendingFind(db, id, fields)` and `rejectPendingPhoto(db, imageId)`; `listPendingFinds` unchanged
- `worker/routes/adminEvents.ts` -- `PUT /:id/moderation`; `worker/routes/adminImages.ts` -- `POST /images/:id/reject`
- `src/constants/finds.ts` -- `MODERATION_NOTE_LIMIT`; `src/constants/admin.ts` -- labels
- `src/pages/AdminQueue/QueueItem.tsx` -- edit toggle and one remove button per photograph (a find carries one); new `FindEditForm.tsx` beside it
- `docs/architecture/{README,roadmap,abuse-and-moderation}.md`, `README.md` -- routes, ticks, status

## Tasks & Acceptance

**Execution:**
- [x] `worker/lib/finds/findInput.ts` -- `findEditSchema`
- [x] `worker/lib/findModeration.ts`, `worker/routes/adminEvents.ts`, `worker/routes/adminImages.ts` -- the two actions and routes
- [x] `QueueItem`, `FindEditForm`, constants -- the queue controls
- [x] Docs as in the Code Map; tick the roadmap task

**Acceptance Criteria:**
- Given a pending find with a photograph, when the admin removes the photograph, then the find stays in the queue without it and the public still sees nothing.
- Given a pending find, when the admin clears its comment with a note and approves it, then the public journey shows the find without the comment.

## Implementation Notes

- `npm run check` exits 0 and the find scenarios still pass on both projects (24 of 24). The edit statement was run against the migrated schema in `node:sqlite`: a cleared field stores null, where it was moved to is dropped for a find that was not moved, a blank note keeps an earlier one, and a non-pending id changes nothing.
- No `JourneyTimeline` slot was needed: a find carries a single photograph, so one remove button per photograph sits with the other decisions.
- Not driven in a browser; the queue controls are verified by type-check, lint and build only.

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| Several photographs would give several buttons with the same name | low | rejected | A find has exactly one photograph, so the case cannot occur |
| Cleared place leaves a found chapter titled without a place | low | rejected | `describeChapterTitle` already handles a missing place; clearing it is what the admin asked for |
| Remove photograph and save have no confirmation | false | rejected | Both are reversible until the purge (a rejected photograph is kept 30 days; text can be edited again), as the spec states |
| Edit before the id check returns 400 for an unknown find | low | rejected | The body is checked first on every admin route that takes one |

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e` -- expected: existing scenarios still pass
