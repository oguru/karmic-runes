---
title: 'Slice 3.1: Find form'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: '6e62ad8ee210bf16af3c632d372e1f03c74e9628'
review_loop_iteration: 0
context: ['{project-root}/docs/design-brief.md', '{project-root}/docs/architecture/uploads.md', '{project-root}/docs/architecture/abuse-and-moderation.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A finder who scans a rune has no way to report it: `/:id/found` does not exist, the stone page has no "I found this rune" action, and there is no Turnstile widget, radio group or find submission code.

**Approach:** Build the lazy `/:id/found` route and the form from the design brief: photograph (existing `PhotoPicker` and `processPhoto`), place, outcome with "Where?", optional comment, Turnstile, progress, error and retry states, and a confirmation. It posts to `POST /api/stones/:id/finds`, which Slice 3.2 builds, so the form is built and checked against the documented contract only. The roadmap marks the slice "no automated tests": no scenario, no `@wip`.

## Boundaries & Constraints

**Always:**
- The submission contract is the one in `abuse-and-moderation.md` and `uploads.md`: multipart (`photo` plus text fields), headers `X-Turnstile-Token` and `Idempotency-Key` (UUID), sent with `XMLHttpRequest` for upload progress. A network failure retries with the same key; any answer from the server uses a fresh key next time. Server refusals are `{ code, message }` and the message is shown as it is.
- Field names, limits (place and where 120, comment 500) and header names live in one constants file that Slice 3.2 reuses for its Zod schema.
- The photograph is required and processed in the browser before anything is sent; the Turnstile token is required before sending and its widget remounts after every attempt (tokens are single use).
- A stone that is unknown or a draft gives NotFound (Worker status 404 and client). An archived stone shows the retired message and a link back, with no form. The form page is `noindex`.
- The Worker puts `TURNSTILE_SITE_KEY` (a Worker variable, public by design) in every HTML shell as a meta tag, so the widget works after client-side navigation; local and e2e use Cloudflare's dummy site key.
- The find form and its Turnstile script load only on this route (lazy). The stone page's "I found this rune" link (primary, sticky at the bottom on mobile) is hidden when the rune is archived.
- Copy per the design brief: place hint, privacy reminder (faces, number plates, house numbers), a confirmation that says the curator checks every find, with a link back to the rune. Inline errors use `aria-describedby`; focus moves to the error summary when a submit fails.

**Never:** The submit endpoint, limiter, settings, moderation, reports or cron (Slices 3.2 to 4.2); a scenario, unit test or `@wip` tag; changes to `PhotoPicker`'s admin behaviour; a retry or fallback for the endpoint not existing yet.

</frozen-after-approval>

## Code Map

- `src/router.ts` -- add the lazy `/:id/found` route beside `:id`; `src/pages/Stone/Stone.tsx` and `Stone.module.css` -- the "I found this rune" link
- `src/pages/Stone/stoneLoader.ts`, `src/utils/api/bootData.ts`, `src/models/api/BootData.ts` -- pattern to follow; add a `find` boot type carrying the `PublicStone`
- `worker/routes/pages.ts`, `worker/lib/shell.ts` -- add the `/:id/found` shell (canonical redirect as `/:id`) and the site key meta tag; `worker-configuration.d.ts` via `npm run cf-typegen`, `.dev.vars.example`, `vite.config.ts` (`e2eVars`) -- the variable
- `src/components/molecules/PhotoPicker/PhotoPicker.tsx` -- reuse as is: `uploadLabel="Use this photo"`, `onUpload` stores the blob and returns true; the page shows the chosen photo with a "Change" action
- `src/components/atoms/{Button,TextField,TextArea,Field}` -- reuse; new `RadioGroup` atom (second use: the report reason, Slice 4.2) and `TurnstileWidget` molecule (second use: the report dialog) with a script loader util
- `src/pages/Find/` -- new page: `Find.tsx`, `findLoader.ts`, `useFindSubmission.ts`, CSS module; `src/utils/api/submitFind.ts` -- XHR sender; `src/constants/finds.ts` -- fields, limits, headers; `src/models/finds/` -- shared types
- `docs/architecture/{roadmap,README}.md`, `README.md` -- tick Slice 3.1, route table, status line

## Tasks & Acceptance

**Execution:**
- [x] `src/constants/finds.ts`, `src/models/finds/*` -- field names, limits, headers, outcome values and labels, refusal shape
- [x] `worker/lib/shell.ts`, `worker/routes/pages.ts`, `.dev.vars.example`, `vite.config.ts`, `worker-configuration.d.ts` -- site key meta tag, `/:id/found` shell, variable and types
- [x] `src/components/atoms/RadioGroup/*`, `src/components/molecules/TurnstileWidget/*`, `src/utils/turnstile/*` -- new components and script loader
- [x] `src/utils/api/submitFind.ts`, `src/pages/Find/*`, `src/router.ts` -- sender, loader, hook, form, confirmation, lazy route
- [x] `src/pages/Stone/*` -- the "I found this rune" link
- [x] Docs -- roadmap ticks, route table note, README status

**Acceptance Criteria:**
- Given a published rune, when its stone page loads, then "I found this rune" leads to `/:id/found`; given an archived rune, then there is no link and the form page shows the retired message and no form.
- Given an unknown or draft number, when `/:id/found` is opened, then NotFound is shown with status 404.
- Given the form without a photograph, place or outcome, when submitted, then nothing is sent and the missing fields are named.
- Given a filled form, when sent, then progress shows, the request carries the headers and fields above, and a server refusal shows its message with a way to try again using a fresh Turnstile token.

## Implementation Notes

- `npm run check` exits 0. The `visiting-a-rune` scenarios still pass on `chromium`; no scenario was added, as the roadmap says.
- Checked by hand on the e2e preview build with a seeded published, retired and draft rune: `/008/found` redirects, draft and unknown numbers give 404, the retired rune shows no form, the widget passes with the dummy key, a missing photograph is named, a send carries `photo`, `place`, `outcome` and both headers, a refusal (404 until Slice 3.2) shows its fallback message with focus on it, the token is renewed, and the retry uses a new idempotency key. The confirmation was checked by faking a 201.
- The site key is a meta tag in every shell (omitted when `TURNSTILE_SITE_KEY` is unset), so the widget also works after client-side navigation. A local `.dev.vars` made before this change needs the new line from `.dev.vars.example`.
- Extracted `useBlobPreview` (from `PhotoPicker`, now shared with the form), `NETWORK_FAILURE_MESSAGE` (from `useAdminAction`) and `UPLOAD_FILE_NAME` (from `PhotoManager`) instead of copying them. `TurnstileApi` sits in `src/utils/turnstile/` because `src/models` is part of the DOM-less Worker project.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| `ontimeout` is assigned but no timeout is set | low | patch | Removed the dead line in `submitFind.ts` |
| Inline errors are not linked with `aria-describedby` (claim in the spec) | low | patch | The missing-photograph summary now describes the photograph group |
| A stalled upload has no timeout or cancel | low | rejected | Browsers end a dead connection with an error, which gives the retry state; a timeout adds branches for a case nobody has shown |
| `crypto.randomUUID` is missing on a non-secure page (phone over plain http on a LAN) | low | rejected | Production is https and localhost is secure; only ad hoc LAN testing hits it |
| A place of only spaces passes native `required` | low | rejected | It is trimmed and the server's 422 message is shown |
| A second `send` while sending | false | rejected | The submit button is disabled and every field is disabled while sending |
| No scenario covers `/:id/found` or the stone page link | n/a | not a gap | The roadmap marks the slice "no automated tests" and none of it is critical |

## Design Notes

- `PhotoPicker` already ends in "send" through `onUpload(blob) => Promise<boolean>`. The find form returns true after keeping the blob, so the picker needs no change; the form owns the chosen-photo preview.
- Remounting `TurnstileWidget` with a changing `key` gives a fresh token after each attempt without an imperative API.

## Verification

**Commands:**
- `npm run check` -- expected: exits 0

**Manual checks (if no CLI):**
- `npm run dev` with a `.dev.vars` copied from the example: open a seeded rune, follow the link, see the widget pass, choose a photograph, submit and see the refusal state (the endpoint answers 404 until Slice 3.2); an archived or unknown number shows no form.
