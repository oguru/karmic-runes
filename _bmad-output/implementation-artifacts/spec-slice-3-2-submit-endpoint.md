---
title: 'Slice 3.2: Submit endpoint and C4'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: '11b2770c2df186c2ecc7345d8bcade6efd58963e'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/abuse-and-moderation.md', '{project-root}/docs/architecture/uploads.md', '{project-root}/docs/architecture/data-model.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The find form (Slice 3.1) posts to `POST /api/stones/:id/finds`, which does not exist, so no find can be left. C4 (a find is refused when submissions are off, when a limit is reached and when it has no verification) is specified in `e2e/features/public/leaving-a-find.feature` and waits on this endpoint.

**Approach:** Build the endpoint with the [submission gates](../../docs/architecture/abuse-and-moderation.md#submission-gates) in order, the D1 limiter primitive, settings and kill switches, the pending, storage and monthly guards, the existing photo pipeline with the transformation budget reserved between inspect and transcode, status by moderation mode, the link-hold rule and the optional webhook. Automate the seven scenarios.

## Boundaries & Constraints

**Always:**
- Gate order and refusal codes as the doc; every refusal is `{ code, message }` with a plain-English message the form shows as is, and a limit refusal carries `Retry-After`. No D1 write before a valid Turnstile token. Failure to read settings or reach Turnstile refuses (fail closed).
- Write order per `data-model.md#d1-and-kv-together`: reserve event (`processing`, `submission_id` = idempotency key) and image, two KV puts, finalise both in one `db.batch()`. A repeated key returns the existing result, or 409 while it is still processing.
- Text is plain: control characters stripped, whitespace collapsed, lengths capped (`FIND_LIMITS`). Any text with `http://`, `https://` or `www.` is held as `pending` even in `auto`.
- Network key: `CF-Connecting-IP`, IPv6 as its /64, HMAC-SHA-256 with `IP_HASH_SECRET`, truncated to 128 bits. No raw address is stored or logged.
- The optional `NOTIFY_WEBHOOK_URL` ping is a plain-text POST body naming the rune number only, sent without delaying the response, and its failure never affects the find.

**Never:** admin screens, the moderation queue, reports, the cleanup cron, the Rate Limiting binding or WAF rule (POC-7), changes to the admin upload routes, client changes, deploys, commits, unit tests.

</frozen-after-approval>

## Code Map

- `src/constants/finds.ts` -- field names, header names and `FIND_LIMITS`, reused by the route and the e2e action
- `src/constants/auth.ts` -- private `SECONDS_PER_DAY`; move it with `SECONDS_PER_MINUTE` into new `src/constants/time.ts` (adds `SECONDS_PER_HOUR`), reused by the limiter and the e2e seeding
- `worker/lib/photos/readPhotoUpload.ts` -- split into `readUploadForm` (capped read, `FormData`) and `readPhotoPart`; `readPhotoUpload` composes both for the admin routes
- `worker/lib/photos/{inspectPhoto,transcodePhoto,photoStorage,imageRecords}.ts` -- reused as they are (`reserveImage` takes an `eventId`, `prepareFinaliseImage` returns an unrun statement)
- `worker/lib/finds/` -- new: `acceptFind` (the gates in order, then the pipeline), `findRefusals` (`FindRefusedError`, the code table), `verifyTurnstile`, `readNetwork`, `rateLimiter` (the one atomic statement, window helpers), `readSettings`, `assertRoomForFind` (pending, storage), `findInput` (Zod, text clean-up, link hold), `findRecords` (reserve and finalise the chapter), `notifyAdmin`
- `worker/routes/finds.ts` -- new route, mounted from `worker/routes/publicApi.ts` so it keeps `no-store`
- `worker/lib/publicQueries.ts` -- new `getPublicVisibility` (`published`, `archived` or `null` for a draft or unknown number), which is all gate 5 needs; `getPublicStone` is too heavy
- `src/utils/crypto/toHex.ts`, `src/models/turnstile/TurnstileAction.ts` -- shared by the hash helpers and the widget and verifier
- `.dev.vars.example`, `worker-configuration.d.ts` (via `npm run cf-typegen`), `vite.config.ts` -- `SUBMISSIONS_DISABLED`, `NOTIFY_WEBHOOK_URL` (empty means unset); e2e `vars` gain `TURNSTILE_SECRET` (the always-pass dummy) and `IP_HASH_SECRET`
- `e2e/` -- persona `fennFinder.ts`; steps `finds.ts`; actions `finds.ts`; seeding gains `setFindLimit`, `switchSubmissionsOff`, `retireRune`, `countPendingFinds` and a reset of settings, rate limits and events; parameter types for the limited party and period; `scenarioState` holds the last find
- `docs/architecture/{abuse-and-moderation,README,uploads,roadmap,testing}.md`, `README.md` -- status line, gate table where the code differs, tick Slice 3.2

## Tasks & Acceptance

**Execution:**
- [x] `src/constants/time.ts`, `src/constants/auth.ts` -- shared time constants; remove the private copy
- [x] `worker/lib/photos/readPhotoUpload.ts` -- split the capped read from the photo part
- [x] `worker/lib/finds/*`, `worker/routes/finds.ts`, `worker/routes/publicApi.ts` -- the gates, limiter, guards, records, webhook and route
- [x] `.dev.vars.example`, `worker-configuration.d.ts`, `vite.config.ts` -- variables and e2e vars
- [x] `e2e/**` -- everything for `leaving-a-find.feature`; `@planned` to `@wip`, remove `@wip` once green
- [x] Docs -- as listed in the Code Map

## Implementation Notes

- Built and verified: `npm run check` exits 0 and `npm run e2e` passes 44 of 44. The feature has six scenarios, which run as nine cases (the outline has four rows), on both projects; the Intent's "seven" was a miscount.
- Checked by hand with a throwaway server (deleted): a repeated `Idempotency-Key` returns 200 and records one chapter; a bad key is 400 and a missing place 422; text is cleaned; `auto` publishes a plain find (its photograph then serves) and holds one with `www.` or `https://` as pending; a monthly budget of 1, a backlog cap of 0 and a 1,000 byte storage cap refuse with `capacity`, `backlog` and `full`; a limit refusal carries `Retry-After` and a wait in the message; no `processing` rows are left. An over-cap body returns 413 from the Worker but `vite preview`'s proxy turns it into a 500 (as in Slice 2.1). The webhook was not run: it needs a live address and nothing tests it.
- Cloudflare's test secret is called for every find, so the e2e run needs network access.
- Refusals after the chapter is reserved (`capacity`, a failed pipeline) leave `processing` rows for the Slice 3.3 cron, as the admin upload does.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| A token is spent before the limits, so a find refused for a limit also burns its token | low | rejected | The form asks for a fresh token after any refusal, and the doc counts every attempt that passed Turnstile |
| A find refused by a later limit has already spent the earlier counters | low | rejected | Accepted in the doc ("limits count attempts"), and refusing is the case that matters |
| A repeated key whose first request failed after reserving answers 409 until the cron runs | low | rejected | The form sends a new key after any server answer; only a lost response reuses a key |
| `holdsLink` matches `www.` inside a longer word | low | rejected | It only holds a find for review, the safe side |
| Webhook, `auto` mode, link hold, repeated key, capacity, backlog, storage and over-cap refusals have no scenario | n/a | not a gap | Not critical per `testing.md`; checked by hand and listed above |
| Admin uploads do not count against the monthly transformation budget | medium | defer | Pre-existing (Slice 2.1) and rare; logged in `deferred-work.md` |

## Design Notes

- Turnstile's dummy secret answers `success` with hostname `example.com`, no `action` and `metadata.result_with_testing_key`. The `action` (`find`) and `hostname` (`PUBLIC_ORIGIN`) checks are skipped for that flag only, which a live secret never returns.
- A missing `CF-Connecting-IP` (local and e2e) falls back to one shared network key, which is the stricter choice.
- A missing token is 403 `verification_failed`, not the 400 the gate table says; a bad `Idempotency-Key` stays 400. A draft or unknown rune is 404 `not_found`; a retired rune is 404 `not_taking_finds`, as it is already public.
- A limit of 0 refuses without touching D1, because the limiter's first insert is not bounded by the limit.
- Fixed windows mean a scenario that submits twice can straddle a window boundary; accepted, as the doc accepts the burst.
- Admin uploads are not counted against the monthly transformation guard (unchanged from Slice 2.1).
- The scenarios read pending finds straight from D1 through the seeding module: nothing public or admin shows a pending find until Slice 4.1.

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e:wip` -- expected: the six scenarios pass on `chromium` and `mobile`
- `npm run e2e` -- expected: all scenarios pass, with `@wip` removed

**Manual checks:**
- A repeated `Idempotency-Key`, an over-cap body, a link in the comment under `auto`, and an exhausted monthly budget behave as the doc says (throwaway script, deleted afterwards)
