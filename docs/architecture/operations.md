# Operations

Accounts, configuration, deployment, backups, migration and runbooks for a one-person, free-tier site.

## Accounts and setup (Phase 0)

1. Cloudflare account on the Free plan. Confirm no payment method is requested and none is added (POC-1).
2. List the existing DNS records of `karmicstones.co.uk` (email records especially), add the zone, copy the records, change nameservers at the registrar and wait for Active. Keep domain auto-renew on and the registrar login protected with two-factor: every address written on a stone depends on this domain.
3. Create the D1 database `karmic-runes` (location hint `weur`), the KV namespace `karmic-runes-photos`, and a Turnstile widget for the production hostname. The Images binding needs only Wrangler config.
4. Create the Google Cloud project and OAuth client ([admin-auth](admin-auth.md#google-client-lifecycle)).
5. Install Node LTS, run `wrangler login` (browser OAuth). Never put an API token in the repo; the only token ever needed is a read-only KV token for the backup script, kept on the local machine.

## Configuration

| Name | Type | Notes |
|----|----|----|
| `PUBLIC_ORIGIN` | Variable | `https://karmicstones.co.uk`; used in the CSRF origin check, sign-in redirect, Open Graph tags and sitemap |
| `TURNSTILE_SITE_KEY` | Variable | Public by design; the Worker puts it in every HTML shell as a `turnstile-site-key` meta tag for the widget |
| `GOOGLE_CLIENT_ID` | Variable | Public by design |
| `ADMIN_GOOGLE_SUB` | Variable, set in the dashboard | Comma-separated allowlist; not committed |
| `SUBMISSIONS_DISABLED` | Variable, dashboard | Emergency switch; any value except empty or `0` disables finds |
| `CLEANUP_DRY_RUN` | Variable, dashboard | Any value except empty or `0` makes the daily cleanup log its counts and change nothing |
| `GOOGLE_CLIENT_SECRET` | Secret | `wrangler secret put` |
| `TURNSTILE_SECRET` | Secret | |
| `IP_HASH_SECRET` | Secret | Rotating only resets rate-limit counters |
| `AUTH_COOKIE_SECRET` | Secret | Rotating invalidates in-flight sign-ins |
| `NOTIFY_WEBHOOK_URL` | Secret, optional | Moderation ping: a plain-text POST naming the rune, sent when a find is left pending |

Local values live in a git-ignored `.dev.vars`, using Cloudflare's dummy Turnstile keys. Nothing secret reaches the browser, logs or the bundle; the browser never touches D1, KV or any token.

## Deploying

There is one environment, production. `workers_dev` is on only until launch, then off, with preview URLs off.

1. `npm run check` (lint, Prettier check, type-check, build).
2. `npm run backup` if the release contains a migration.
3. `wrangler d1 migrations apply karmic-runes --remote`.
4. `wrangler deploy`.
5. Smoke check: a stone page, a photograph, admin sign-in.

Rollback: `wrangler rollback` for code; D1 Time Travel (7 days on Free) for data. Migrations are forward-only, so a bad one is fixed by a new migration or a Time Travel restore.

## Backups and restore

Cloudflare may end a free service and owes no retention, so a copy outside Cloudflare is essential.

- **Database.** `wrangler d1 export karmic-runes --remote --output backups/<date>/db.sql` writes schema and data (the export briefly blocks the database, fine at this size).
- **Photographs.** `scripts/backup-photos` reads `images` from the export, fetches each KV key and writes `<id>-large.webp` and `<id>-thumb.webp` plus `manifest.json` with SHA-256 values; the large hash is compared with `images.sha256`. The fetch mechanism (a `wrangler kv key get` loop or the REST API) is chosen in POC-12; reads count against 100,000 a day, which is ample.
- **Cadence.** Monthly, before every migration, and after large approval sessions. Keep two copies on different devices; `backups/` is git-ignored.
- **Originals.** The site stores none ([ADR-0002](../adr/0002-no-originals-retained.md)); keep your portrait originals yourself.
- **Restore drill** (once at launch, then yearly): create scratch D1 and KV, apply migrations, import the SQL, run `scripts/restore-photos`, compare counts and hashes, and make sure `sqlite_sequence` for `stones` is at least the highest id ever printed so numbers are never reissued.

## Migration path

- **Photographs to R2 or any object store:** implement `putPhoto`, `getPhoto` and `deletePhoto` in `worker/lib/photos.ts`, copy objects to the same keys, switch over, keep KV a week. `/images/<id>` URLs do not change, so pages keep working ([ADR-0003](../adr/0003-photographs-in-workers-kv.md)).
- **Database elsewhere:** the export is plain SQLite and all SQL sits in `worker/lib/`.
- **Other hosting:** the React app is static; only the Worker's bindings, Turnstile and the Images service are Cloudflare-specific. Leaving Cloudflare means moving DNS; the addresses on the stones depend only on the domain.

## Runbooks

**Emergency takedown** (works without the admin UI):

```powershell
wrangler d1 execute karmic-runes --remote --command "UPDATE events SET status='rejected', moderated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=123"
wrangler d1 execute karmic-runes --remote --command "UPDATE images SET status='rejected', moderated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id='<image id>'"
```

It applies to the next request; browsers may keep a copy for up to an hour.

**Submissions under attack:** set `SUBMISSIONS_DISABLED=1` in the dashboard, watch usage, do not raise limits, wait for the 00:00 UTC reset.

**Quota exhausted:** nothing to do until the reset; see the levers in [free-tier](free-tier.md#first-limit-reached).

**Locked out or OAuth client deleted:** restore the client in the Google console within about 30 days, or create a new one and update `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`; update `ADMIN_GOOGLE_SUB` if the Google account changed. Meanwhile use `wrangler d1 execute` for anything urgent.

**Cloudflare ends the account:** restore the backup into another account or host using the migration path; the addresses on the stones work again once the domain points at the new host.

## Routine checks

| When | Check |
|----|----|
| Monthly | Sign in to admin (keeps the Google client in use); clear pending finds and reports; read Cloudflare usage (Workers peak, KV storage, D1 size, Images transformations); run the backup; run the orphan check (KV keys without an `images` row) |
| Quarterly | Re-verify the limits in [free-tier](free-tier.md); confirm no payment method has been added anywhere |
| Yearly | Restore drill; review the Online Safety Act risk assessment; renew domain if not automatic |
