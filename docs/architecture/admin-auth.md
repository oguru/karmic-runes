# Admin authentication

One admin, Google sign-in, as little code as possible. No authentication-as-a-service.

## Decisions

| Concern | Choice |
|----|----|
| Protocol | Google OpenID Connect, authorisation code flow with PKCE, `state` and `nonce` |
| Libraries | `oauth4webapi` for the flow and `jose` to verify the ID token. We verify the signature, issuer, audience, expiry and nonce ourselves with `jose` whatever `oauth4webapi` also does (confirmed in POC-8) |
| Who may sign in | An explicit allowlist of Google `sub` values in `ADMIN_GOOGLE_SUB`. Email is display only, because emails can change hands; `email_verified` must be true |
| Sessions | Server-side in D1; the cookie holds a random token and D1 stores only its SHA-256 |
| Scopes | `openid email`; nothing else, ever |

## Google client lifecycle

- Create a Google Cloud project with **no billing account**; sign-in does not need one. Never enable a paid Google service.
- Prefer **Personal mode** on the consent configuration: only the creating account can sign in, no verification, no seven-day token expiry. It cannot be changed afterwards. The fallback is External in Testing with one test user and only `openid email profile`, which has no seven-day expiry either. POC-8 decides.
- Web application client with redirect URIs `https://karmic-runes.co.uk/auth/google/callback` and `http://localhost:5174/auth/google/callback`.
- **Unused OAuth clients are deleted after six months**, restorable for about 30 days. Signing in to admin at least monthly keeps it in use; there are no keep-alive requests. If it is deleted, restore it or create a new client and update `GOOGLE_CLIENT_ID` and the secret ([operations](operations.md#runbooks)).

## Flow

1. `GET /auth/google` creates `state`, `nonce` and a PKCE verifier, stores them in a signed transaction cookie and redirects to Google (`prompt=select_account`). Nothing is written to D1, so this route cannot be used to burn database writes.
2. Google redirects to `GET /auth/google/callback?code&state`.
3. The Worker checks the cookie signature (HMAC with `AUTH_COOKIE_SECRET`), its 10-minute expiry and that `state` matches, then exchanges the code with the verifier and client secret at Google's token endpoint.
4. `jose.jwtVerify` checks the ID token against Google's JWKS (`createRemoteJWKSet`): signature, `iss` of `https://accounts.google.com` or `accounts.google.com`, `aud` equal to our client id, `exp`, and the `nonce`. Endpoints are constants, with no discovery request per login.
5. `sub` must be in the allowlist. Otherwise a plain "not authorised" page (403, rendered by the Worker) shows the signed-in `sub`, which is also how the first admin finds the value to put in `ADMIN_GOOGLE_SUB`. No email is stored or shown.
6. A new 256-bit session token is created (never reused across logins), its hash stored with a CSRF token and a 14-day absolute expiry, the cookie set, the transaction cookie cleared, and the browser sent to `/admin`.
7. `POST /auth/logout` deletes the session row and cookie; `POST /auth/logout-everywhere` deletes every session. Both need the CSRF token and a trusted origin like any other change, but not the allowlist, so a removed admin can still sign out.

## Cookies

| Cookie | Holds | Attributes | Lifetime |
|----|----|----|----|
| `__Host-kr_oauth` | `state`, `nonce`, verifier, expiry, HMAC | HttpOnly, Secure, Path=/, **SameSite=Lax** (the callback is a cross-site navigation) | 10 minutes |
| `__Host-kr_session` | Random session token | HttpOnly, Secure, Path=/, **SameSite=Strict** | 14 days, absolute |

The `__Host-` prefix forbids a `Domain` attribute and requires Secure and `Path=/`, which blocks cookie injection from other subdomains. `Secure` is always set: Chromium and Firefox accept it from `http://localhost` and `http://127.0.0.1`, so local development needs no relaxation (Safari does not store them there).

## Protecting requests

- Every `/api/admin/*` route runs one middleware: cookie, hash, D1 lookup, not expired, and `sub` **still** in the allowlist, so deleting an allowlist entry revokes access at once.
- Non-GET requests also need `X-CSRF-Token` equal to the session's token, `Origin` equal to `PUBLIC_ORIGIN`, and a `Sec-Fetch-Site` that is not `cross-site`.
- The `/admin` HTML shell is the same public code for everyone; protected data only flows from the API. An unauthenticated shell gets 401 (or 403 when the `sub` is no longer allowed) from `GET /api/admin/session`, which returns the session's CSRF token, and goes to `/auth/google`. The shell is a lazy route, so public pages never load admin code.
- Responses are 401 (no or expired session) and 403 (CSRF or allowlist), with no detail. All admin responses are `Cache-Control: private, no-store`.
- Auth routes use the Rate Limiting binding where available (POC-7).

## Left out on purpose

More than one admin, roles, passkeys, refresh tokens (no Google API is called after sign-in), remember-me and email login.

## Review checklist (Phase 5)

Redirect URI matches exactly; `state`, `nonce` and PKCE all verified; signature, issuer, audience and expiry checked; allowlist by `sub`; cookie flags as above; CSRF enforced on every mutation; logout and revoke work; the client bundle contains no secret names; admin responses are not cacheable.

Worked through against the code and a production build in Slice 5.3: every item holds, and empty allowlist entries are ignored so a blank `ADMIN_GOOGLE_SUB` can never match. Only the redirect URI against the Google console is left for the by-hand production check ([roadmap](roadmap.md), Slice 2.2).
