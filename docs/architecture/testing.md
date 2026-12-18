# Testing

## Policy

Decided by the project owner on 15 December 2026: **test only critical functionality, with end-to-end scenarios.** There are no unit or component tests, no Vitest or React Testing Library, no coverage targets and no aim to test everything. This is a small one-person site where speed matters; what would genuinely hurt if it broke is security, privacy, abuse limits and the core journey, and only a running stack can prove those.

## Critical scenarios (the whole automated suite)

The `.feature` files in `e2e/features/` are the specification. They are written through the `create-specification` skill at the owner's request; this table only records intent and where each one is built.

| Id | Intent | Why it is critical | Built in |
|----|----|----|----|
| C1 | A visitor opening a rune's address sees its story and journey; a draft or unknown number is not found | The core journey, and unpublished content must never leak | Slice 1.3 |
| C2 | An uploaded photograph is re-encoded and carries no location data; a file that is not a photograph is refused | Privacy and upload safety | Slice 2.1 |
| C3 | Admin pages and APIs refuse anyone who is not signed in as the admin | The security boundary | Slice 2.2 |
| C4 | A find is refused when submissions are off, when its limit is reached, and when it has no verification | Abuse and free-tier protection | Slice 3.2 |
| C5 | A find stays hidden, photograph included, until the admin approves it; a rejected find stays hidden | The moderation guarantee | Slice 4.1 |

## Deliberately not tested

- Visual design, layout, responsiveness, copy and animation.
- Admin forms, CRUD details, ordering, pagination and the wording variants of whereabouts.
- The client photo pipeline and the camera and library pickers; they need real devices (POC-9 and the launch checklist).
- Google sign-in itself, which needs a real Google account; checked by hand in Slice 2.2 and after any auth change.
- The cleanup cron: its SQL touches only `rejected` and `processing` rows and mailbox messages older than 60 days, and is dry-run by hand once ([abuse-and-moderation](abuse-and-moderation.md#retention)).
- The admin mailbox: its screens are admin CRUD, its inbound handler and Resend send need real email, so they are checked by hand ([operations](operations.md#admin-mailbox)); admin-only access is the shared check proven in `admin-access.feature`.
- The real Images service. The local simulator (`sharp`) drops metadata itself, so C2 proves the upload path and the served result but not the WebP sanitiser, which is checked by hand when it changes; Cloudflare's behaviour is checked in POC-2 and by running `exiftool` on a served photograph before launch.
- Performance and accessibility, covered by a Lighthouse and manual keyboard and screen-reader pass in Slice 5.2.

## Safety nets that are not tests

- TypeScript, ESLint and Prettier with the repo's supplied configs, run together by `npm run check` ([tooling](README.md#tooling)).
- Zod validation at every API boundary, and the database constraints and views in [data-model](data-model.md).
- The Phase 0 proof of concept, the manual launch checklist, backups and the restore drill ([operations](operations.md)).

## Running the scenarios

- Playwright with `playwright-bdd`, per the repo's rules. Projects: `chromium` and `mobile` (iPhone 14). A `tablet` project is not needed for a critical-only suite.
- Scripts match what the repo skills expect: `e2e`, `e2e:wip`, `e2e:steps`.
- They run against the production build served by the Cloudflare Vite plugin's preview (workerd with local D1, KV and the Images simulator) on port 4173, with state recreated per run from the migrations (`scripts/e2eServer.mjs`, state in the git-ignored `.e2e-state`). Playwright runs one worker, so scenarios never share the database at the same time.
- Each scenario starts from an empty database. Its `Given` steps write the runes, traits and chapters they name straight into the local D1 file (`e2e/support/seeding/seeding.ts`), so every value a scenario asserts is visible in its text. The app has no test-only routes.
- Admin scenarios seed a session row the same way (`signInAdmin`) and send its cookie and CSRF token. The e2e build overrides `PUBLIC_ORIGIN`, `ADMIN_GOOGLE_SUB`, `GOOGLE_CLIENT_ID` and `AUTH_COOKIE_SECRET` (`vite.config.ts`, values in `e2e/support/e2eEnvironment.ts`) so the origin check and the allowlist can pass and `/auth/google` can redirect. The app has no test-only login route. C3 seeds each kind of invalid session (none, expired, altered, another Google account) and sends the same upload as the valid one; a visitor going to `/admin` is followed to Google's address, which the scenario answers locally so it needs no network or account.
- Turnstile uses Cloudflare's documented dummy keys (`TURNSTILE_SECRET` in the e2e `vars`), so verification still calls Cloudflare and needs network access; the dummy secret accepts any token, so a scenario's finder sends a random one. C4 counts pending finds in the local D1 file through the seeding module, because the admin queue shows no total. C5 decides a find on the queue screen: it puts the seeded session's cookie on the page only while the admin works, and reads the find's photograph id from the local D1 file to ask for it at its public address.
- Fixtures (`e2e/support/uploadFiles.ts`): a small JPEG carrying EXIF GPS and XMP (`e2e/fixtures/photoWithLocation.jpg`), and a text file named `.jpg`.

## E2E and vertical slices

Each scenario drives the real stack end to end (browser or API, then Worker, then D1 and KV) and covers a whole slice of behaviour, so a green run means the thing works rather than that its parts do.

## Test each rule once

A rule is proven in exactly one scenario and not restated elsewhere. There are no lower layers to repeat it in.

## Touch behaviour

Nothing critical in v1 depends on a touch screen. If something does, word the scenario "using touch", tag it `@touch` and run it on `mobile` only.

## Adding tests later

Prefer a new scenario for a newly critical rule. A unit test is added only if no scenario can reach the rule, and only after agreeing it with the owner.
