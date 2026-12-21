# Operations

Accounts, configuration, deployment, backups, migration and runbooks for a one-person, free-tier site.

## Accounts and setup (Phase 0)

1. Cloudflare account on the Free plan. Confirm no payment method is requested and none is added (POC-1).
2. List the existing DNS records of `karmic-runes.co.uk` (email records especially), add the zone, copy the records, change nameservers at the registrar and wait for Active. Keep domain auto-renew on and the registrar login protected with two-factor: every address written on a stone depends on this domain.
3. Create the D1 database `karmic-runes` (location hint `weur`), the KV namespace `karmic-runes` (bound as `PHOTOS`), and a Turnstile widget for the production hostname. The Images binding needs only Wrangler config.
4. Create the Google Cloud project and OAuth client ([admin-auth](admin-auth.md#google-client-lifecycle)).
5. Install Node LTS, run `wrangler login` (browser OAuth). Never put an API token in the repo; the only token ever needed is a read-only KV token for the backup script, kept on the local machine.
6. Set up contact email ([below](#contact-email)).

## Configuration

| Name | Type | Notes |
|----|----|----|
| `PUBLIC_ORIGIN` | Variable | `https://karmic-runes.co.uk`; used in the CSRF origin check, sign-in redirect, Open Graph tags and sitemap |
| `TURNSTILE_SITE_KEY` | Variable | Public by design; the Worker puts it in every HTML shell as a `turnstile-site-key` meta tag for the widget. It must be the key of the widget that issued `TURNSTILE_SECRET`, and that widget's hostnames must list `karmic-runes.co.uk` and `www.karmic-runes.co.uk`, or the widget reports "Invalid sitekey" |
| `GOOGLE_CLIENT_ID` | Variable | Public by design |
| `ADMIN_GOOGLE_SUB` | Variable, set in the dashboard | Comma-separated allowlist; not committed |
| `SUBMISSIONS_DISABLED` | Variable, dashboard | Emergency switch; any value except empty or `0` disables finds |
| `CLEANUP_DRY_RUN` | Variable, dashboard | Any value except empty or `0` makes the daily cleanup log its counts and change nothing |
| `GOOGLE_CLIENT_SECRET` | Secret | `wrangler secret put` |
| `TURNSTILE_SECRET` | Secret | |
| `IP_HASH_SECRET` | Secret | Rotating only resets rate-limit counters |
| `AUTH_COOKIE_SECRET` | Secret | Rotating invalidates in-flight sign-ins |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Secrets, optional | Phone ping when a find is left pending: a Telegram message from the site's bot to your chat, naming the rune. Both are needed; [setup](#phone-alerts) |
| `CONTROLLER_NAME` | Secret | The name of the person responsible for the data kept on the site (the UK GDPR "controller"), shown on `/privacy` only when a visitor presses "Show the name". A secret rather than a variable so it is not in the repo, the bundle or the page, and costs nothing. Set it with `npx wrangler secret put CONTROLLER_NAME`; unset, the button says the name could not be shown and points to `hello@` |
| `CONTACT_INBOX` | Secret | The verified personal address, or several separated by commas, that contact notes, "a find is waiting" emails and the Worker's forwarding of `hello@` go to; never in the repo or the page. Unset, `POST /api/contact` answers 503 and no find email is sent |
| `EMAIL` | Binding (`send_email`) | Sends the contact notes; in `wrangler.jsonc` |
| `RESEND_API_KEY` | Secret, optional | Lets the admin mailbox send email to anyone, from `hello@`, through Resend, and sends the emails to people watching a rune. Unset, the mailbox still reads mail but sending answers 503, and nobody watching a rune is emailed (the Worker logs `Watcher emails not sent: no mail key is set`). [Setup](#admin-mailbox) |

`GOOGLE_CLIENT_ID` is in `wrangler.jsonc`. Locally, `.dev.vars` must override `PUBLIC_ORIGIN` with the dev server's address (`http://localhost:5174`), which must also be a redirect URI on the Google client; otherwise Google sends the browser back to production. Variables marked "dashboard" are set in the Cloudflare dashboard under the Worker's Settings, Variables and Secrets. `"keep_vars": true` in `wrangler.jsonc` stops `wrangler deploy` from deleting them; without it every deploy removes anything not in the file.

Local values live in a git-ignored `.dev.vars`, using Cloudflare's dummy Turnstile keys. Nothing secret reaches the browser, logs or the bundle; the browser never touches D1, KV or any token.

## Contact email

A note sent from `/contact` is emailed to the curator by the Worker, and a copy is kept for 60 days in the [admin mailbox](#admin-mailbox). The same inbox gets a short email ("a find is waiting on rune No. 8", with a link to the admin queue and nothing else) whenever a find is left pending, so no extra setup is needed for find alerts. The address in `CONTACT_EMAIL` (`src/constants/site.ts`, `hello@` on the site's domain) is the sender of every note and the "Prefer email?" fallback on the page, so it must also work as an inbox. Both halves are free on the Workers Free plan, with no card: Email Routing forwards `hello@` to a personal address, and Email Sending (beta) may send only to addresses verified in the account, which is all the Worker ever does. Set it up once by hand, in this order:

1. **Verify the personal address.** In the dashboard, Compute, Email Service, Email Routing, add it as a destination address and click the link Cloudflare emails to it.
2. **Enable Email Routing** on the zone (Onboard Domain). Cloudflare adds three `MX` records and an SPF and a DKIM `TXT` record on the root, and locks them. If the zone already has `MX` records from another provider, onboarding fails until they are moved, so list them first. Create the rule in the same sitting: once the `MX` records point at Cloudflare, mail to an address with no rule is rejected.
3. **Add the rule.** Routing Rules, custom address `hello`, action Send to an email, the verified address. A rule has one destination, so to reach several inboxes use action Send to a Worker, `karmic-runes`, once that version is deployed: its email handler (`worker/lib/mail/receiveMail.ts`) forwards each message to every address in `CONTACT_INBOX` and keeps a copy in the admin mailbox, which a plain forward to an address cannot do. Switch the rule only after deploying, or mail to `hello@` bounces.
4. **Onboard the domain for sending.** Email Service, Email Sending, Onboard Domain. Cloudflare adds `MX` and SPF `TXT` records on `cf-bounce.<domain>`, a DKIM `TXT` on `cf-bounce._domainkey.<domain>` and, only if the zone has none, `_dmarc` as `v=DMARC1; p=reject;`. Wait for it to show as verified (usually 5 to 15 minutes).
5. **Set the secret.** `npx wrangler secret put CONTACT_INBOX`, and enter the verified address, or all of them separated by commas (each must be a verified destination address).
6. **Deploy, then test.** Send a note from `/contact`. It should arrive from "Karmic Runes website" with the visitor's name in the subject, and Reply must address the visitor, not `hello@`.

Locally, `.dev.vars` needs `CONTACT_INBOX` set to any address. `npm run dev` does not send: it logs the message and writes its text to `.wrangler/tmp/email/`. The Turnstile test token is single use per day, so clear the counters between attempts with `npm run db:reset-limits`.

If a note is refused with "could not be sent", the Worker log has `contact email not sent: <code>` (the code only, never the address); a find alert that fails logs `Admin email not sent: <code>`, and a phone ping that fails logs `Phone alert refused: <status>` or `Phone alert failed: <reason>`. Neither affects the find. Watch them live with `npx wrangler tail` while a find is sent. `E_RECIPIENT_PLAN_RESTRICTED` means `CONTACT_INBOX` is not a verified destination address; `E_SENDER_NOT_VERIFIED` means the sending domain is not onboarded.

## Admin mailbox

`/admin/mail` (signed in as the admin) lists, reads and answers email without leaving the site: mail sent to `hello@`, notes from `/contact`, and everything sent from the app, grouped into conversations by the other person's address. Receiving and forwarding work as in [Contact email](#contact-email) and never depend on the mailbox. It is plain text only, so nothing in an email can run or load anything, and it is free: D1 holds the messages and Resend sends them.

- **What is kept.** Mail to `hello@` is forwarded as before, then the Worker keeps the plain text, sender, subject and `Message-ID`, never the attachments. Only the first 128 KiB of a message is read (the Free plan allows 10 ms of CPU per request and parsing costs about 1 ms per 100 KiB), which is the whole text of any ordinary email; a message with a photograph attached keeps its text and is marked as partial. HTML-only mail has no text to show, and the full email is always in the personal inbox. Past 2,000 stored messages nothing more is kept. Notes from `/contact` are kept in full after they have been emailed.
- **Retention.** 60 days, enforced by the daily cleanup (`mail` in its log line), with a Delete button on each message for sooner. The privacy policy says so.
- **Sending.** Mail goes from `hello@` through the [Resend](https://resend.com) API, because the Email Sending binding may only write to verified addresses on Free. The free plan allows 100 emails a day and 3,000 a month, and the domain is already verified there for Thunderbird. Create an API key with Sending access limited to the domain at Resend, API Keys, then `npx wrangler secret put RESEND_API_KEY`. A reply carries `In-Reply-To` and `References`, so the other person's mail app keeps the thread together.
- **Receiving needs the Worker rule.** Only mail that arrives through the `hello@` rule "Send to a Worker, `karmic-runes`" is kept. With a plain "Send to an email" rule the mail is forwarded but never reaches the mailbox.
- **Logs.** `Mail refused: <status>` (Resend said no: 401 is a bad key, 403 an unverified domain, 429 the daily limit), `Mail not sent: <reason>`, `Mail copy not kept: <reason>` and `Contact note copy not kept: <reason>` (neither affects delivery), `Mailbox full`. None contains an address or any text.
- **Locally.** Leave `RESEND_API_KEY` empty and sending answers "not set up". To try receiving, run the built app with `npx wrangler dev -c dist/karmic_runes/wrangler.json` and post a raw message to `/cdn-cgi/handler/email?from=ann@example.com&to=hello@karmic-runes.co.uk`; `CONTACT_INBOX` must be set or the message is rejected before it is kept.
## Phone alerts

Optional, and free. A Telegram bot messages your phone when a find is left pending. ntfy.sh is not used: it blocks many of Cloudflare's shared outgoing addresses (timeouts) and caps each at 250 messages a day across every Worker, so alerts from a Worker often never arrive.

1. In Telegram, message `@BotFather`, send `/newbot`, and pick a name and a username ending in `bot`. It replies with the bot's token.
2. Open your new bot and press Start (a bot cannot message you until you do).
3. Find your chat id: open `https://api.telegram.org/bot<token>/getUpdates` in a browser and read `"chat":{"id":<number>`. The token is a password, so share it nowhere.
4. `npx wrangler secret put TELEGRAM_BOT_TOKEN` and `npx wrangler secret put TELEGRAM_CHAT_ID`, then deploy. Locally, leave both empty in `.dev.vars` and nothing is sent.

## Deploying

There is one environment, production. `workers_dev` is on only until launch, then off, with preview URLs off.

1. `npm run check` (lint, Prettier check, type-check, build).
2. `npm run backup` if the release contains a migration.
3. `npm run db:migrate:remote` (`npm run db:migrate` only touches the local database, so a migration that was only run locally leaves production without its column and the pages that read it return 500).
4. `wrangler deploy`.
5. Smoke check: a stone page, a photograph, admin sign-in.

Rollback: `wrangler rollback` for code; D1 Time Travel (7 days on Free) for data. Migrations are forward-only, so a bad one is fixed by a new migration or a Time Travel restore.

## Backups and restore

Cloudflare may end a free service and owes no retention, so a copy outside Cloudflare is essential.

- **Command.** `npm run backup` makes `backups/<yyyy-mm-dd-hh-mm>/` (UTC) holding the database and the photographs; `--local` backs up local state instead.
- **Database.** `db.sql` comes from `wrangler d1 export karmic-runes --remote` and holds the schema, the migration history, the data and `sqlite_sequence` (the export briefly blocks the database, fine at this size).
- **Photographs.** The script lists non-processing rows of `images`, fetches each KV key with `wrangler kv key get` (the POC-12 default, four calls at a time) and writes `<id>-large.webp` and `<id>-thumb.webp` plus `manifest.json` with sizes and SHA-256 values. Each variant must be a WebP of the size recorded in `images`, and the large one must match `images.sha256`; a missing key prints "Value not found" and exits 0, so that is how it is caught. Any problem exits 1 and writes no manifest. Reads count against 100,000 a day, which is ample.
- **Cadence.** Monthly, before every migration, and after large approval sessions. Keep two copies on different devices; `backups/` is git-ignored.
- **Originals.** The site stores none ([ADR-0002](../adr/0002-no-originals-retained.md)); keep your portrait originals yourself.
- **Restore drill** (once at launch, then yearly): create scratch D1 and KV, import the SQL into the empty scratch database with `wrangler d1 execute <scratch> --remote --file backups/<folder>/db.sql` (it creates the schema, so do not apply migrations first), then `npm run restore:photos -- backups/<folder> --namespace-id <scratch KV id>`. The script checks every file against the manifest, writes the keys and reads each back to compare its hash. Then compare the row counts and the highest `stones.number`. `--local` restores into local KV instead.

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

**Mail is not in the mailbox:** check the `hello@` rule is Send to a Worker (not Send to an email), that the migration `0009` ran on production (`npm run db:migrate:remote`), and `npx wrangler tail` while sending a test mail for `Mail copy not kept`. Messages older than 60 days are removed on purpose.

**Contact notes stop arriving:** check the sender (Email Service, Email Sending, Activity log) and Email Routing (the `hello@` rule and the verified address, which Cloudflare can ask to be verified again). Visitors are shown the `hello@` address when a send fails, so fix routing first.

**Quota exhausted:** nothing to do until the reset; see the levers in [free-tier](free-tier.md#first-limit-reached).

**Locked out or OAuth client deleted:** restore the client in the Google console within about 30 days, or create a new one and update `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`; update `ADMIN_GOOGLE_SUB` if the Google account changed. Meanwhile use `wrangler d1 execute` for anything urgent.

**Cloudflare ends the account:** restore the backup into another account or host using the migration path; the addresses on the stones work again once the domain points at the new host.

## Logging and retention to check

Karmic Runes writes no access log and keeps no IP address (only a keyed hash for 30 days, and never in a log), and the privacy policy says so, so review what Cloudflare keeps on its side once after launch and after any change to the Worker's settings:

- **Workers Logs and Logpush.** `observability` is not set in `wrangler.jsonc`, so Worker logs are not stored; leave it off. If it is ever turned on, set `head_sampling_rate` low and `invocation_logs` off, because an invocation log records each request, which could include the visitor's details, and note the retention in the privacy policy.
- **`wrangler tail`.** Live only, nothing kept. The Worker logs counts, status codes and error names only, never an address, a name or any text ([Admin mailbox](#admin-mailbox)).
- **Zone analytics and security events.** The dashboard shows request data (IP addresses, user agents) under Analytics and Security Events. Its retention is Cloudflare's, so read the current period there, do not export or forward it, and keep the privacy policy's "Who else handles your data" section true.
- **Bot Fight Mode and similar.** If turned on, Cloudflare may set its own cookie (`__cf_bm`); check Application, Cookies in the browser's DevTools after any such change, because the privacy policy says no cookies are set.
- **Turnstile.** The widget may keep `cf.turnstile.u` in local storage; the privacy policy discloses it. Re-check with DevTools if the widget or its settings change.
- **D1, KV and email.** D1 Time Travel keeps 7 days of history and KV holds photographs until the purge deletes them; deleted rows and photographs are therefore recoverable by Cloudflare for a short while. Email Routing and Resend keep their own delivery logs under their own retention.

## Routine checks

| When | Check |
|----|----|
| Monthly | Sign in to admin (keeps the Google client in use); clear pending finds and reports; read Cloudflare usage (Workers peak, KV storage, D1 size, Images transformations); run the backup; run the orphan check (KV keys without an `images` row) |
| Quarterly | Re-verify the limits in [free-tier](free-tier.md), Email Sending (still in beta) included; confirm no payment method has been added anywhere |
| Yearly | Re-read the privacy policy against what the site stores and the [logging checklist](#logging-and-retention-to-check); restore drill; review the Online Safety Act risk assessment; renew domain if not automatic |
