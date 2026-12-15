---
title: 'Slice 2.3: Stone management (admin API and screens)'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: '95c6fd03785b75a2e1098d7185f5f3ff0190660a'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/data-model.md', '{project-root}/docs/architecture/uploads.md', '{project-root}/docs/design-brief.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The admin can sign in (Slice 2.2) but `/admin` is only two sign-out buttons, so no rune can be created, painted-in, photographed, released or published without SQL.

**Approach:** Build all of roadmap Slice 2.3 (decided: one chunk, because the edit page contains the portrait and the journey and the publish gate needs both). Admin API and screens to list, create, edit (name, tagline, lore, painted date, element, rarity, traits editor, featured), publish, unpublish, archive and delete a draft; portrait upload with alt text, ordering and removal; chapters (release, note) with optional photographs, edit and remove. The rune editor is the public rune page with each field editable in place plus an admin toolbar, so the journey shows as the public sees it. The list is the public grid of cards (portrait, name, tagline) plus controls. No scenarios: the slice is "no automated tests".

## Boundaries & Constraints

**Always:**
- Everything sits behind `requireAdmin`; every body is Zod-validated to the limits in `data-model.md` (name 60, tagline 140, lore 4000, at most 8 traits of label 24 and value 80, `painted_on` as `YYYY-MM-DD`, chapter place 120 and body 1000, alt 200, at most 6 photographs per chapter); element and rarity come from one constants file in `src/constants/`, validated in the app.
- Allowed changes: draft to published, published to draft (unpublish), published to archived, archived to published. Only a draft can be deleted, and its chapters and photographs go with it, in order: reports, images (KV values first), chapters, rune. Removing a chapter or photograph follows the same order.
- Publishing needs a name, at least one portrait and an approved `released` chapter with a place; otherwise it is refused naming what is missing, and the editor shows the same list.
- Delete (rune, chapter, photograph) asks for confirmation in a shared `Dialog`; archive and unpublish do not.
- A new rune is a draft with the next number, no number field. Times are bound from the Worker, SQL is parameterised and lives in `worker/lib/`, admin responses stay `private, no-store`.
- Admin photographs, including those of drafts, are previewed through `GET /api/admin/images/:id[/thumb]`; the public image route is unchanged.
- Own admin layout (no public header or footer), resolving the Slice 2.2 deferred item. Tokens only, CSS modules, all admin code in the lazy admin chunk. Admin chapters are `released` and `note`, created `approved`; chapters from finds are read-only here.

- Decided: the `PhotoPicker` includes the client resize to a 1,600 px JPEG from `uploads.md#client-pipeline-ux-only` (the server accepts only 3 MiB), pulled forward from Slice 3.1, which reuses it.

**Never:** Moderation, reports, QR codes, usage or settings, new scenarios or unit tests, schema changes, commits, deploys.

</frozen-after-approval>

## Code Map

- `worker/routes/adminApi.ts` -- has `/session` and `POST /stones/:id/images`; mount new `adminStones`, `adminEvents`, `adminImages` routes; reuse `NOT_FOUND`, `parseRuneNumber`, `PhotoRefusedError` handling
- `worker/lib/adminQueries.ts` -- has `stoneExists`; add stone list, detail, create, update, visibility and delete-draft queries, chapter queries and image queries
- `worker/lib/photos/imageRecords.ts` -- `reserveImage` leaves `sort_order` 0; append at the end of its owner; `photoStorage.ts` `deletePhoto`, `getPhoto` reused
- `worker/lib/traits.ts` -- export the traits schema for request validation; `whereabouts.ts` `describeWhereabouts` for the editor banner
- `worker/routes/images.ts` -- public headers and etag pattern; admin preview shares the response code, not the visibility check
- `src/components/` -- `StonePhoto` (needs an image-path option for admin), `StoneCard`, `JourneyTimeline`/`JourneyChapter` (accept per-chapter actions), `Button` reused; new `Field`, `TextField`, `TextArea`, `Select`, `Switch`, `Dialog`, `PhotoPicker`
- `src/pages/Stone/Stone.tsx` and `Stone.module.css` -- sections that the editor mirrors; share the markup instead of copying it
- `src/pages/Admin/`, `src/router.ts` -- `admin/*` becomes a lazy admin layout with list and `:id` editor; `src/utils/api/adminSession.ts` is the CSRF pattern for a JSON/multipart sender
- `src/constants/` -- new `stones.ts` (element, rarity), `uploads.ts` gains the photographs-per-chapter limit; `src/models/` -- admin stone and chapter types
- Docs -- README status and admin API table, `data-model.md` (publish rule), `uploads.md` (admin routes), `design-brief.md` (admin section, component table), `roadmap.md` ticks, `deferred-work.md`

## Tasks & Acceptance

**Execution:**
- [x] `worker/lib/` (`adminQueries.ts`, `adminStoneInput.ts`, `publishChecks.ts`), `worker/routes/` (`adminStones.ts`, `adminEvents.ts`, `adminImages.ts`) -- stone, chapter and photograph endpoints, preview route, publish gate, ordered deletes
- [x] `worker/lib/photos/imageRecords.ts`, `worker/routes/adminApi.ts` -- append sort order; chapter photograph upload on the existing pipeline
- [x] `src/constants/`, `src/models/`, `src/utils/` -- element and rarity, photographs per chapter, admin types, admin request sender
- [x] `src/components/` -- form atoms, `Dialog`, `PhotoPicker` (with the client resize), admin option on `StonePhoto`, actions slot on `JourneyChapter`
- [x] `src/pages/Admin/`, `src/pages/Stone/`, `src/router.ts` -- admin layout, rune grid with controls, in-place editor sharing the public page's sections
- [x] Docs per the Code Map; tick the roadmap, resolve the `deferred-work.md` entry

**Acceptance Criteria:**
- Given a signed-in admin and a draft with a name, a portrait and a release chapter with a place, when they publish, then `/N` shows the rune; missing any of the three, publishing is refused and says which.
- Given a published rune, when the admin unpublishes it, then `/N` is a 404 and its chapters and photographs are kept; when they archive it, then it is unlisted but readable.
- Given a draft with photographs and chapters, when the admin confirms deleting it, then the rune, its chapters, photographs and their KV values are gone; a published or archived rune cannot be deleted.
- Given photographs of a draft, when the admin views the editor, then they show through the admin preview route while the public route stays 404.

## Implementation Notes

- Checked by hand in a browser with a throwaway Playwright script (deleted) using a seeded session: new rune, edit every field and traits, save and reload, upload a portrait (resized in the browser), add a release, publish (refused with the missing list first), view `/1`, archive, reinstate, unpublish, edit and remove a chapter, delete the draft. Photographs load through the admin route. `npm run check` and `npm run e2e` (26 passed, C1 to C3) are green.
- The shared dialog is named `ConfirmDialog` (a native `<dialog>`) because the lightbox and report dialog will need a different `Dialog`; the design brief's component table says so.
- `StoneJourney`, `StoneHeaderPanel`, `StoneSection`, `Ledger` and `StoneGrid` were extracted from the public pages so the editor and list reuse them.
- Not built, by design: moderation, finds in the editor (read-only chapters), QR codes. The Slice 3.1 task now notes that the photo picker and client pipeline already exist.
## Spec Change Log

## Review Triage Log

Reviewed inline on the final tree; no layer produced a verified high or medium finding.

| Finding | Verdict | Evidence |
|----|----|----|
| Removing the last portrait or release chapter of a published rune leaves it published without them | low | The spec gates publishing only; unpublishing and re-publishing re-check. Rejected: a guard adds branches for an unlikely admin action |
| Alt text field keeps its typed value after a reload of page data | false | It saves on blur and the server returns the same text |
| Admin previews of photographs get `no-store` from the admin middleware, not the public cache headers | false | `previewImage` sets only the image security headers, so `Cache-Control` stays `private, no-store` |
## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e` -- expected: C1 to C3 still pass

**Manual checks (if no CLI):**
- With a seeded session on `npm run dev`: create a rune, fill every field, upload a portrait, add a release chapter, publish it and see it on `/N`; unpublish, archive, reinstate and delete a draft; publish with something missing is refused.
