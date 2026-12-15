---
title: 'Slice 2.1: Image pipeline and C2'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: 'a030e775d1908e0d2d21589454fe871662492714'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/uploads.md', '{project-root}/docs/architecture/data-model.md', '{project-root}/docs/architecture/admin-auth.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Nothing can put a photograph on the site, and nothing proves an upload is re-encoded and carries no location data. The roadmap's C2 needs an upload endpoint behind an admin session, which only arrive in Slices 2.3 and 2.2.

**Approach:** Build the server pipeline (roadmap Slice 2.1), the admin session middleware without the Google flow, and `POST /api/admin/stones/:id/images` for portraits, with no UI, so C2 is automated now. The scenarios in `e2e/features/admin/uploading-a-photograph.feature` are the acceptance criteria. Decided with the user: build on the roadmap defaults for POC-2 and POC-3 (1,600 px at 80, 640 px at 75, ICC dropped, binding viable).

## Boundaries & Constraints

**Always:**
- Pipeline, limits and sanitiser exactly as `uploads.md`; no output is published unless the sanitiser and verifier pass, and nothing falls back to the original.
- Two stages, so Slice 3.2 can reserve the transformation budget between them: inspect (stream cap, sniff, animation scan, `info()` checks) then transcode (two variants, sanitise, verify, hash).
- Write order per `data-model.md#d1-and-kv-together`: reserve `processing` row, two KV puts, finalise `approved` in one `db.batch()`.
- Every `/api/admin/*` request passes one middleware: cookie, SHA-256, D1 lookup, unexpired, `sub` still in `ADMIN_GOOGLE_SUB`; non-GET also needs the CSRF token, `Origin` equal to `PUBLIC_ORIGIN` and a `Sec-Fetch-Site` that is not `cross-site`. Refusals are 401 or 403 with no detail; responses are `private, no-store`.
- No metadata is read or kept, the capture date included: the client re-encode already removes it before upload, a photograph's date is often not the find's date, and the find form has no date field (a find is dated when it is submitted).
- Upload refusals return `{ code, message }` with plain-English messages. Limits live in `src/constants/uploads.ts`; token hashing lives in one util used by the Worker and the seeding.

**Never:** Google sign-in, session creation or logout; alt text, ordering, other admin endpoints, admin screens; Turnstile, limiter, finds, cron (Slices 3.x); client pipeline; deploys, commits, unit tests.

</frozen-after-approval>

## Code Map

- `src/constants/uploads.ts` -- has only `THUMB_LONG_EDGE`; add the server limits and variant specs from `uploads.md#limits`
- `worker/lib/photos/` -- new: `readPhotoUpload`, `inspectPhoto`, `transcodePhoto`, `sanitiseWebp`, `verifyWebp`, `photoStorage` (`putPhoto`, `getPhoto`, `deletePhoto`), `imageRecords` (`reserveImage`, `prepareFinaliseImage`), `photoErrors`
- `src/utils/images/webpChunks.ts` -- new: RIFF chunk reader and writer shared by the sanitiser and the scenarios; `src/utils/crypto/sha256Hex.ts` -- new, Web Crypto SHA-256 for tokens and photographs; `src/constants/auth.ts` -- cookie and CSRF header names
- `worker/lib/adminSession.ts`, `worker/routes/adminApi.ts` -- new middleware and portrait route; `worker/index.ts` mounts `/api/admin` before `publicApi`, whose `use("*")` would overwrite `Cache-Control`
- `worker/routes/images.ts` -- replace its inline KV key and read with `getPhoto`
- `worker-configuration.d.ts`, `.dev.vars.example`, `package.json` -- `ADMIN_GOOGLE_SUB` in `Env` via `wrangler types --env-file .dev.vars.example` (verify the flag)
- `vite.config.ts`, `playwright.config.ts` -- e2e-only `vars` (`PUBLIC_ORIGIN`, `ADMIN_GOOGLE_SUB`) through the plugin's `config` option (verify)
- `e2e/` -- steps `admin.ts`, `photos.ts`; actions `photos.ts`; persona `adaAdmin.ts`; `signIn` in seeding; fixture `e2e/fixtures/photoWithLocation.jpg` (small, EXIF GPS and XMP, made once outside the repo)
- `tsconfig.worker.json`, `tsconfig.e2e.json` -- include `src/utils/images` and `src/utils/crypto`

## Tasks & Acceptance

**Execution:**
- [x] `src/constants/uploads.ts`, shared utils -- limits, variant specs, chunk walker, token hash
- [x] `worker/lib/photos/*` -- inspect, transcode, sanitise and verify, hash, storage, reserve and finalise
- [x] `worker/lib/adminSession.ts`, `worker/routes/adminApi.ts`, `worker/index.ts`, `worker/routes/images.ts` -- middleware, portrait route, mount, `getPhoto`
- [x] Config and types -- `Env`, `.dev.vars.example`, e2e vars
- [x] `e2e/**` -- persona, `signIn`, fixture, steps, actions for `uploading-a-photograph.feature`; `@planned` to `@wip` (done), remove `@wip` once green
- [x] `README.md`, `docs/architecture/{README,roadmap,uploads,testing}.md` -- status line, route table, tick Slice 2.1 tasks, document the seeded session

## Implementation Notes

- Built and verified on both projects: `npm run check` exits 0, `npm run e2e` passes 10 of 10 (C1 and C2 on `chromium` and `mobile`).
- The two sanitiser claims were checked by hand with a throwaway bundle (deleted): a WebP carrying `ICCP`, `EXIF`, `XMP `, `C2PA` and an unknown chunk comes out with image chunks only, `VP8X` flags 0x3c become 0x10, a second pass changes nothing, an `ANMF` file and a truncated file are rejected, and the verifier rejects the dirty file.
- The middleware and pipeline were checked by hand against a throwaway preview server (deleted): no, unknown or expired session 401; `sub` off the allowlist, wrong or missing CSRF token, wrong `Origin` and `Sec-Fetch-Site: cross-site` 403; unknown or malformed rune 404; non-multipart, 100 px, over-6 MP and GIF uploads refused with the documented codes; PNG and WebP uploads accepted; no `processing` rows left behind. An over-cap body returns 413 from the Worker, but `vite preview`'s proxy turns it into a 500 because the Worker answers before reading the body, so that case cannot be scenario-tested locally.
- `PUBLIC_ORIGIN` and `ADMIN_GOOGLE_SUB` are overridden for e2e through the plugin's `config` option in `vite.config.ts` (values from `webServer.env`). `cf-typegen` now passes `--env-file .dev.vars.example` so `ADMIN_GOOGLE_SUB` is typed without a local `.dev.vars`; the three secret names became typed too.
- `scripts/seed.mjs` still writes `img:<id>:<variant>` keys itself, because a plain Node script cannot import the Worker's TypeScript.
- The admin refusals send no body (401 and 403) and the portrait route returns `201 { id }`; the shape of C3's expectations is for Slice 2.2.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| `isAllowlisted`: an empty `ADMIN_GOOGLE_SUB` splits to `[""]`, which matches a session whose `sub` is empty | low | rejected | A session only exists after a verified Google ID token, whose `sub` is never empty; the guard would protect a state that cannot occur |
| Refusal message hardcodes "3 MB" beside `MAX_IMAGE_BYTES` | low | patch | `photoErrors.ts` now interpolates `MAX_IMAGE_BYTES / MEBIBYTE`, so the limit has one source |
| Unexpected failure after `reserveImage` leaves a `processing` row and possibly a KV key | false | rejected | Every public query reads `approved` rows only, and the purge removes `processing` rows after 15 minutes (`abuse-and-moderation.md`) |
| Result of the finalising `db.batch()` is not checked, so a vanished row would still return 201 | false | rejected | The row is seconds old and the purge only takes rows older than 15 minutes |
| Stone removed between `stoneExists` and `reserveImage` fails the foreign key with a 500 | false | rejected | No endpoint removes a stone yet, and there is one admin |
| `createImageId` collision | false | rejected | 128 random bits |
| e2e `PUBLIC_ORIGIN` becomes `http://undefined:undefined` if `LOCAL_STATE_DIR` is set without `E2E_HOST` and `E2E_PORT` | low | rejected | Only `playwright.config.ts` sets `LOCAL_STATE_DIR`, and `scripts/e2eServer.mjs` refuses to start without all three; the fix is a guard for a state nobody reaches |
| `{persona} is signed in` signs in the admin whichever persona is named | low | rejected | Ada Admin is the only persona any scenario signs in; Slice 2.2's C3 reshapes the step when a second kind of user needs it |
| `ADMIN_GOOGLE_SUB` is typed as always present, so an unconfigured production Worker throws on `.split` for a signed-in request | low | rejected | The throw is a 500, so it fails closed, and a session only exists once an allowlisted admin has signed in |
| `METADATA_CHUNK_TYPES` in the e2e action is a second list beside `IMAGE_CHUNK_TYPES` | false | rejected | The assertion has to be independent of the code under test; sharing the allow-list would let a mistake there pass |
| Request body is buffered and copied before `formData()` | false | rejected | At most 3.25 MiB, against 128 MB of Worker memory |
| Unused `eventId` and `pending` branches in `imageRecords.ts` | false | rejected | The roadmap task names the reserve and finalise helpers, and the chapter batching they allow is Slice 3.1's contract; no harm is named |
| An e2e build left in `dist/` carries e2e `vars` into a deploy | false | rejected | `operations.md` runs `npm run check`, which rebuilds `dist/`, before `wrangler deploy` |
| Admin refusals (401, 403 variants) have no scenario | medium | defer | Needs C3, planned for Slice 2.2; checked by hand today; logged in `deferred-work.md` |
| C2 does not prove the WebP sanitiser | medium | defer | The local simulator drops metadata itself; documented in `testing.md`, logged in `deferred-work.md`, and raised with the user |
| `scripts/seed.mjs` builds the KV key itself | low | defer | Pre-existing; Node 22.16 cannot import TypeScript from a plain script; logged in `deferred-work.md` |
| Size, dimension, animation and format refusals have no scenario | n/a | not a gap | `uploading-a-photograph.feature` lists them as out of scope, and they are not critical |

## Design Notes

- The local Images simulator is `sharp`, which drops metadata itself, so C2 passes even with a no-op sanitiser. Check the sanitiser once by hand with a throwaway WebP carrying `EXIF`, `XMP ` and `ICCP` chunks, then delete the script.
- Admin uploads skip the budget reservation, which arrives with the limiter in Slice 3.2 between the two stages.

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e:wip` -- expected: both scenarios pass on `chromium` and `mobile`
- `npm run e2e` -- expected: all scenarios pass, with `@wip` removed
