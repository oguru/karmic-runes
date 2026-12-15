---
title: 'Slice 2.2: Admin sign-in and C3'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: 'fb6db6abe655553b64827d9dcd697c2260162f16'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/admin-auth.md', '{project-root}/docs/architecture/testing.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The admin session middleware exists (Slice 2.1) but nothing can create a session, there is no `/admin` screen, and the middleware's refusals are asserted by no scenario.

**Approach:** Build the Google sign-in flow, sessions with logout and sign out everywhere, `GET /api/admin/session` and a code-split `/admin` shell that sends a visitor without a session to Google. Automate C3, the scenarios in `e2e/features/admin/admin-access.feature`, which are the acceptance criteria. Decided: no email is stored or shown (the session row stays as is), the admin home is only a heading with two sign-out buttons until Slice 2.3, and the "not authorised" page is plain Worker-rendered HTML showing the `sub`.

## Boundaries & Constraints

**Always:**
- Flow, cookies and checks exactly as `admin-auth.md`: PKCE, `state` and `nonce`; the `jose` signature, issuer, audience, expiry and nonce check on the ID token; `email_verified` true; allowlist by `sub`; a fresh 256-bit session token per login, only its SHA-256 stored; 14-day absolute expiry; `__Host-kr_oauth` (Lax, 10 minutes, HMAC-signed) and `__Host-kr_session` (Strict). Auth responses are `private, no-store`.
- `Secure` is always set: Chromium and Firefox accept it from `http://localhost`.
- Logout and sign out everywhere need the session's CSRF token and a trusted origin, like every other mutation, and are not blocked by the allowlist.
- Reuse the session lookup, request trust check and token generation; do not copy them.

**Never:** Rate limiting (POC-7), admin screens beyond the sign-out home, stone management, deploys, commits, unit tests, editing the scenarios beyond `@planned` to `@wip`.

</frozen-after-approval>

## Code Map

- `worker/lib/adminSession.ts` -- `requireAdmin`; export `findSession` and `isTrustedRequest`, and put the session on the context for `GET /session`
- `worker/lib/photos/imageRecords.ts` -- inline `createImageId`; replace with the shared `createRandomToken` in `src/utils/crypto/`
- `worker/index.ts`, `worker/routes/adminApi.ts`, `worker/routes/pages.ts`, `worker/routes/seo.ts` -- mount `/auth`; add `GET /session`; serve the shell for `/admin` and `/admin/*`; robots already disallows `/admin` and `/auth/`
- `.dev.vars.example`, `worker-configuration.d.ts` (`npm run cf-typegen`) -- add `GOOGLE_CLIENT_ID`, `AUTH_COOKIE_SECRET`; `vite.config.ts` -- e2e values for both
- `src/constants/auth.ts` -- cookie names and the sign-in, sign-out and session paths shared with the SPA; `src/router.ts` -- lazy `admin/*` route; `src/pages/Admin/` -- shell page and loader; `src/models/api/AdminSession.ts`
- `e2e/` -- `seeding.signInAdmin` options (other `sub`, expired), steps in `admin.ts` and `photos.ts`, upload senders in `actions/photos.ts`, `goToAdminArea` and `expectSignInOffered` in a new `actions/admin.ts`; `expectNotDisclosed` takes the address visited, because the page ends on Google

## Tasks & Acceptance

**Execution:**
- [x] `src/utils/crypto/randomToken.ts`, `imageRecords.ts`, `seeding.ts`, `worker/lib/nowInSeconds.ts` -- one random-token helper and one clock helper
- [x] `worker/lib/{sessions,oauthTransaction,googleSignIn,escapeHtml}.ts`, `worker/routes/auth.ts` -- sign-in, callback, not-authorised page, logout, sign out everywhere
- [x] Worker wiring, env, `package.json` (`oauth4webapi`, `jose`)
- [x] `src/**` -- admin route, loader, page with sign-out
- [x] `e2e/**` -- steps and actions for `admin-access.feature`; `@planned` to `@wip`, then `@wip` removed once green
- [x] Docs -- README status line, `admin-auth.md`, `testing.md`, `project-context.md`, roadmap ticks, `deferred-work.md` entry resolved

## Implementation Notes

- Built and verified: `npm run check` exits 0 and `npm run e2e` passes 26 of 26 on `chromium` and `mobile` (C1, C2 and C3).
- Checked by hand against the built app (throwaway scripts, deleted): `/auth/google` redirects to Google with `state`, `nonce`, an S256 challenge, `prompt=select_account` and sets the signed `__Host-kr_oauth` cookie; a callback with a wrong `state`, no cookie or a forged cookie is 400 and clears the cookie; logout and logout everywhere need the CSRF token and a trusted `Origin` (403 otherwise), delete one or all session rows and clear the cookie; a browser holding a `Secure` `__Host-` cookie on `http://127.0.0.1` loads `/admin`, shows the sign-out buttons and returns to `/` after signing out. The code exchange and a real ID token need a Google client, so only the production check (roadmap) can prove them.
- `oauth4webapi` validates the ID token's `iss` against `https://accounts.google.com` before `jose` runs, so the bare `accounts.google.com` issuer `jose` also allows is only reached if that check is ever relaxed. POC-8 confirms what each library checks.
- The sign-in redirect uses `PUBLIC_ORIGIN`, so signing in locally needs it set to the local address in `.dev.vars` (documented in the README).
- `expectNotDisclosed` now fetches the address the visitor went to (kept in the scenario state) instead of `page.url()`, because a visitor sent to Google no longer stands on the app's address.
- No email is stored or shown, and the not-authorised page is plain HTML without styles (the CSP forbids inline styles and the Worker does not know the hashed stylesheet name).

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| `takeTransaction` calls `JSON.parse` on the signed value, which throws on a non-JSON value | false | rejected | Only this Worker signs the cookie and only with a JSON string, so a value that verifies is always JSON; a forged cookie fails the signature first (hand check: 400) |
| Callback sets `SameSite=Strict` session cookie in a response to a cross-site navigation, which a browser might drop | false | rejected | A top-level navigation response is a same-site context for setting cookies; the redirect to `/admin` needs no cookie and the shell's API call is same-site |
| Three copies of `nowInSeconds` and a second base64url token routine | medium | patch | Extracted `worker/lib/nowInSeconds.ts` and `src/utils/crypto/randomToken.ts`, both reused by the photo records, sessions and the e2e seeding |
| `iss` of `accounts.google.com` accepted by `jose` is unreachable behind `oauth4webapi`'s stricter check | low | rejected | Google issues the `https://` form; the doc lists both, and relaxing the library check adds code for a case nobody has seen |
| Logout of an unknown or expired session answers 204 and clears the cookie | false | rejected | Signing out when already signed out should succeed; nothing is changed and no detail leaks |
| Sign-in, callback and logout have no scenario (only the refusals do) | low | rejected | Real Google sign-in is checked by hand per `testing.md`; the logout routes are not a critical boundary and were checked by hand |
| `Admin` page sits inside the public layout (header, footer) | low | defer | Slice 2.3 builds the admin screens and their layout |

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e` -- expected: all scenarios pass, with `@wip` removed

**Manual checks:**
- Real sign-in and a refused second Google account are the user's production task (roadmap Slice 2.2).