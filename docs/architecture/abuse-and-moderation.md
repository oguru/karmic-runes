# Abuse prevention and moderation

Anonymous submission is the only public write path. This doc covers what stops it being abused, what the admin reviews, and how a takedown is guaranteed to work. Upload handling is in [uploads](uploads.md); tables are in [data-model](data-model.md).

## Scope of the defence

| Defended | Not fully preventable on free plans |
|----|----|
| Offensive or unlawful photographs and text going public | A determined flood spending the shared daily Workers, D1 and KV allowances ([below](#free-tier-denial-of-service)) |
| Malicious or oversized files | A finder photographing something sensitive that moderation misses |
| Scripted floods reaching D1 writes, KV writes or Images transformations | Copies of a photograph already downloaded before a takedown |
| Leaking location metadata or IP addresses | |
| A hidden photograph staying reachable | |

## Submission gates

Cheap checks run first and **no D1 write happens before a valid Turnstile token**, so unauthenticated garbage costs a Worker invocation but no database writes.

| # | Gate | Refusal |
|----|----|----|
| 1 | `SUBMISSIONS_DISABLED` variable set (no D1 needed) | 503 `paused` |
| 2 | Route, stone id format (404), `Content-Length` at most 3.25 MiB (413), `Idempotency-Key` (UUID, else 400) and `X-Turnstile-Token` (missing is 403 `verification_failed`) headers | 400 / 403 / 404 / 413 |
| 3 | Workers Rate Limiting binding or WAF rule, if available (POC-7); in memory, no D1 | 429 |
| 4 | Turnstile `siteverify` with the visitor IP; unreachable service fails closed | 403 `verification_failed` / 503 |
| 5 | Read settings and the stone: `submissions_enabled`, stone `published` (a retired stone is 404 `not_taking_finds`, a draft or unknown number 404 `not_found`) | 404 / 503 `paused` |
| 6 | Token replay guard in D1 (one use per token) | 403 |
| 7 | Limiter takes: network per hour, network per day, stone per day, global per day | 429 with `Retry-After` |
| 8 | Backlog (`pending` count under the cap) and storage (`used + 2 MiB` within the cap) | 503 `backlog` / `full` |
| 9 | Stream the body with a hard cap and validate fields (Zod) | 413 / 422 |
| 10 | Reserve the event with its unique `submission_id` | 409 or the existing result |
| 11 | Reserve two Images transformations against the monthly guard | 503 `capacity` |
| 12 | [Pipeline](uploads.md#server-pipeline-the-security-boundary), then finalise | 415 / 422 / 500 / 201 |

Every refusal returns JSON `{ code, message }` with a plain-English message the form shows as is.

## Defaults

The single place these numbers are written; the migration seeds `settings` from here and all are editable in admin.

| Setting | Default | Meaning |
|----|----|----|
| `submissions_enabled` | on | Master switch |
| `moderation_mode` | `manual` | `manual` holds every find; `auto` publishes first |
| `limit_ip_hour` | 3 | Finds per network per hour |
| `limit_ip_day` | 10 | Finds per network per day |
| `limit_stone_day` | 10 | Finds per stone per day |
| `limit_global_day` | 40 | Finds across the site per day |
| `limit_pending` | 100 | Unreviewed finds before submissions pause |
| `limit_transformations_month` | 4,000 | Images transformations we allow ourselves (platform allows 5,000) |
| `storage_cap_bytes` | 800,000,000 | Stop accepting photographs; never deletes anything. Admin can raise it to at most 950,000,000 |

Report limits are code constants: 10 per network per day, 100 per day overall.

**Evaluation.** Three an hour and ten a day suits a household: an honest finder sends one, perhaps two. They can throttle shared networks (school trips, hotels, festivals, mobile carriers sharing one address), so the refusal states when to try again and the limits are editable. IPv6 is keyed by /64, which stops a household rotating addresses but not an attacker with many prefixes; the global cap of 40 is the real backstop, against an expected 0 to 5 a day. On a genuinely viral day finds beyond 40 are refused rather than risk the allowances; raise the setting deliberately. The monthly guard (4,000) sits under the platform's 5,000, and the daily cap alone already keeps use near 2,400. Fixed windows allow a short burst at a boundary (up to twice the limit); acceptable here.

Limits count attempts that passed Turnstile, including failed uploads, so scripted retries cannot dodge them.

## Rate-limit primitive

One atomic statement in D1 serves every limit (network, stone, global, monthly transformations, Turnstile replay). KV counters are not used: reads and writes are not atomic, changes propagate slowly, and writes are capped at 1,000 a day.

```sql
INSERT INTO rate_limits (bucket, window_start, expires_at, count)
VALUES (?1, ?2, ?3, ?5)
ON CONFLICT (bucket, window_start) DO UPDATE SET count = count + ?5 WHERE count + ?5 <= ?4
RETURNING count;
```

No returned row means the limit is reached. `?4` is the limit and `?5` the cost (1 for a find, 2 for transformations). Buckets look like `ip:<hash>:hour`, `stone:8:day`, `global:day`, `transformations:month`, `ts:<token-hash>`. Rows carry `expires_at` and the cron removes them a day later.

**Network key.** From `CF-Connecting-IP`: IPv4 whole address, IPv6 the /64 prefix, then `HMAC-SHA-256` with `IP_HASH_SECRET`, truncated to 128 bits. Raw addresses are never stored or logged. Rotating the secret only resets counters. A request without the header (local development) shares one network. A limit of 0 refuses without a database call, because the first insert for a window is not bounded by `?4`.

## Turnstile

- The widget appears only on the find form, report dialog and contact page, mode Managed, `refresh-expired` automatic so a slow form never submits an expired token.
- The Worker verifies server-side with the secret, the token and the visitor IP, and checks `success`, the expected `action` (`find`, `report` or `contact`) and `hostname`. Client-side verification is never trusted.
- Single use is enforced twice: Turnstile's own check and our D1 replay guard, because Turnstile's duplicate detection is eventually consistent.
- Verification service down: refuse with 503 and a friendly retry message; never skip it.
- Tests and local development use Cloudflare's documented dummy keys. Their answer carries no `action` and a fixed hostname but says it came from a testing key, so the `action` and `hostname` checks are skipped for that answer only.

## Contact notes

`POST /api/contact` is the third anonymous write path. The note is emailed to `CONTACT_INBOX` and a copy is kept for 60 days in the admin mailbox ([operations](operations.md#admin-mailbox)), readable only by the admin; the other rows written are rate-limit counters, which expire with their window. The gates run in the same order as for finds, and the body is not read until Turnstile has passed:

| # | Gate | Refusal |
|----|----|----|
| 1 | `CONTACT_INBOX` configured | 503 `contact_unavailable` |
| 2 | `Content-Length` at most 12 KiB, `X-Turnstile-Token` header present | 422 `invalid_contact` / 403 |
| 3 | Turnstile `siteverify` with action `contact`, then the single-use replay guard in D1 | 403 / 503 |
| 4 | Limiter: 3 per network per hour, 6 per network per day, 40 per day overall (constants in `worker/lib/contact/acceptContact.ts`) | 429 `contact_limit_reached` |
| 5 | Validate (Zod): name up to 80 characters, a valid email up to 254, message up to 2,000, optional rune number; control characters become spaces and runs of blank lines collapse | 422 `invalid_contact` |
| 6 | Send through the `EMAIL` binding, then keep the copy (a failure to keep it is logged and never refuses the note) | 503 `contact_unavailable` |

The email is sent **from** the site's own address with the visitor as `Reply-To`, never the other way round, so a visitor cannot make the site send as someone else. The display name is stripped of `<`, `>`, `"`, `\` and `@`. The failure log line names only the error code. `SUBMISSIONS_DISABLED` does not affect contact: it is a way to write to the curator when finds are paused.

## Watcher emails

The optional email on the find form is the one way a visitor can make the site write to someone else, so it is held back and limited ([data model](data-model.md#watchers)):

- It rides on the find, through the same gates (Turnstile, limits, kill switch). A malformed address is refused with 422 `invalid_find_email`; it is stored lower case on the event only.
- Nothing is sent, and nobody is subscribed, until the find is approved: by the admin in `manual` mode, or by the usual text checks in `auto` mode. A rejected find never subscribes anyone, and its address is deleted with the event at the purge.
- An email holds only what the admin wrote about the rune and the find's place, never the finder's photograph or comment, so `auto` mode cannot be used to put chosen text in front of a list. A place with a link is held for review like any other.
- Every email has an unsubscribe link and the mail apps' own one-click unsubscribe. The link opens a page that needs a button press, so a scanner that follows links unsubscribes nobody.
- There is no confirmation email: an address typed by someone else receives only emails about a rune the admin approved a find on, each easy to stop. The volume is bounded by the find limits above and, in practice, by Resend's 100 emails a day ([free tier](free-tier.md)). If that proves abusable, add a confirmation step before subscribing.
- A rune's watchers are not capped. A find on a rune with more watchers than the day's remaining Resend allowance goes partly or wholly unsent, and is not retried.
## Kill switches

- **Settings** (`submissions_enabled`), toggled in admin.
- **`SUBMISSIONS_DISABLED`** Worker variable, editable in the Cloudflare dashboard, works when D1 itself is unavailable.
- If settings cannot be read, submissions are refused (fail closed).
- A single stone is paused by archiving it.
- Reports stay available while submissions are off.

## Free-tier denial of service

An attacker willing to send enough traffic can spend the shared daily Workers, D1 and KV allowances and degrade the whole site, admin included, until 00:00 UTC. That cannot be prevented on free plans; the design limits the damage:

- Hashed scripts, styles and fonts never invoke the Worker, so the shell keeps loading.
- Cloudflare's network-level DDoS protection is included on Free and absorbs volumetric floods before the Worker.
- Writes need a Turnstile token and sit behind hard caps, so the 100,000 daily D1 writes are hard to burn.
- Public list endpoints are microcached for 60 s with the Cache API to reduce D1 reads under a flood.
- One free WAF rate-limiting rule on `/api/*` and the Rate Limiting binding are used if POC-7 shows they are available.
- Failure is closed, friendly and self-healing at the reset. No charge is possible.

## Moderation

### Recommendation: approve before publishing

`manual` is the default. Photographs are the only user-generated content, volume is tiny, and one inappropriate public image costs far more than a delay. The cost is lag, so the confirmation sets expectations ("The curator checks every find; yours will appear soon") and the finder is never blocked waiting. Each find left pending emails the curator's inbox (`CONTACT_INBOX`) and, if `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are set, messages the admin phone, with the stone number only and no personal data. If review becomes a chore, set `auto`: finds publish immediately and reports plus after-the-fact review take over. In both modes any text containing `http://`, `https://` or `www.` is held for review, and links are never rendered as clickable.

Text is plain: control characters stripped, whitespace collapsed, lengths capped, rendered by React as text.

### Admin actions

| Action | Effect |
|----|----|
| Approve a find | Event and its pending photograph become `approved` together |
| Reject a find | Event and photograph become `rejected`; purged after 30 days |
| Remove a photograph only | Photograph `rejected`; the chapter stays as text (pending finds, in the queue) |
| Edit or clear a comment or place | Text edited in place; an optional `moderation_note` records why (pending finds, in the queue) |
| Remove a published chapter | Same as reject; reversible until the purge |
| Switch submissions off | Settings or the variable above |
| Retire a stone | `archived`: readable, unlisted, no new finds |

### Reports

Every public chapter with a photograph has "Report this" (reason, optional note, Turnstile). A report names the chapter, so `image_id` stays empty. One report per network and chapter, and a repeat succeeds without storing a second; limits above. The gates run in the same order as for finds, with the report limits and without the settings, so reports work while submissions are off. Reports never hide anything by themselves, so they cannot be weaponised. The admin sees open reports newest first on the queue page and either hides the chapter or dismisses the report. Hiding rejects the chapter and its photographs, as for a published chapter in the table above, and closes every open report on it.

### Consistency and takedown

- Public requests read only the views; hiding changes D1 and applies to the next request.
- KV values are deleted only by the purge, never on hide, so KV's propagation delay is irrelevant and un-hiding is instant.
- Browsers may keep a copy for up to the 1-hour `max-age`. Workers Cache is off, so Cloudflare keeps no shared copy. Nothing can recall a file already downloaded.
- The SQL takedown for emergencies is in [operations](operations.md#runbooks).

### Retention

| Data | Kept | Then |
|----|----|----|
| Rejected events and photographs | 30 days from `moderated_at` | Hard delete: reports, then images (KV bytes first), then events; at most 400 photographs per run, `processing` ones included |
| `ip_hash` on events and reports | 30 days | Set to null |
| `processing` rows | 15 minutes | Deleted with any KV keys |
| Rate-limit rows | Expiry plus 1 day | Deleted |
| Admin mailbox (contact notes, mail to `hello@`, mail sent from the app) | 60 days from receipt, capped at 2,000 messages; plain text only, attachments never | Hard delete in the daily cleanup, or by the admin at any time |
| Admin sessions | Until expiry | Deleted |
| A finder's email on their find (`events.notify_email`) | Until the find is approved or purged | Moved into watchers on approval; deleted with a rejected event at the purge |
| Watchers (`watchers`) | Until they unsubscribe | Deleted by the unsubscribe link; the admin can delete the row from the database at any time |
| Pending finds | Until reviewed | Never auto-deleted |
| Approved content | Indefinitely | Removed on request or takedown |

The purge touches only `rejected` and `processing` rows and never `approved` ones. A rejected row with no `moderated_at` is never purged, and an event is purged only once it has no photograph left. The cron logs its counts as one JSON line. With `CLEANUP_DRY_RUN` set it logs what it would remove and changes nothing; run it that way once against real data before first use.

## UK regulatory notes

Not legal advice; check the regulator's current guidance.

- **Online Safety Act.** A site where users share content is a user-to-user service, so illegal-content duties apply even when small. Ofcom expects an illegal-content risk assessment within three months of launch, recorded and reviewed yearly. For a low-risk service the basic measures are easy-to-find terms, a report tool backed by a process, the ability to review and remove illegal content quickly, and a named person responsible. The report button, takedown tools, About-page terms and a named contact cover these. Source: Ofcom, "Helping small services navigate the Online Safety Act".
- **UK GDPR.** Photographs, comments and keyed-hash network keys may be personal data. Email addresses left to hear about a rune are personal data too. Articles 13 and 14 require privacy information at the point of collection, so the `/privacy` page (linked from the footer, the find form and the contact form) names the controller, the purposes and lawful basis (legitimate interests for finds, notes, reports and abuse control; consent for watcher emails), the retention above, recipients and international transfers (Cloudflare and Resend, in the US, under the UK-US data bridge with standard contractual clauses as back-up), the rights and the ICO complaint route. The ICO data protection fee may apply to the controller: check with the ICO's self-assessment (ico.org.uk/fee-checker).
- **PECR.** Only strictly necessary cookies are set (admin session and sign-in state), so no consent banner, and the privacy policy lists them. Turnstile keeps `cf.turnstile.u` in local storage (strictly necessary for security, so exempt from consent, and disclosed); POC-6 confirms what it stores. Since the Data (Use and Access) Act 2025 the exemptions are in regulation 6 of PECR as amended. Watcher emails are only what the finder asked for, carry nothing promotional, and each has a working unsubscribe.
- **Defamation.** The website-operator defence relies on a prompt complaints and takedown process, which reports and the runbook provide.
- **Child sexual abuse material.** Never keep or share it; remove it and report it to the Internet Watch Foundation.
