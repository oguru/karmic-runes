# Free-tier verification, limits and estimates

Everything runs on free plans with no payment method on file. Limits were checked against vendor documentation on **15 December 2026**. Vendors change them, so they are re-checked in Phase 0, before launch and quarterly ([operations](operations.md#routine-checks)). Items marked **(PoC)** are not yet proven on a real account; see [roadmap](roadmap.md#phase-0--accounts-and-proof-of-concept).

## Classification

| Service | Class | Payment details | Inactivity | At the limit |
|----|----|----|----|----|
| Workers + Static Assets (Free) | Free, limits enforced | None | No pause documented; no keep-alive | Requests fail until 00:00 UTC; assets excluded from `run_worker_first` keep serving |
| D1 (Free) | Free, limits enforced | None | No pause documented | Queries error until the daily reset; no overage billing on Free |
| Workers KV (Free) | Free, limits enforced | None | No pause documented | Operations error; no overage billing on Free |
| Images binding (Free) | Free, limits enforced | None expected **(PoC)** | None | Past 5,000 unique transformations a month, new ones fail with error `9422`; no charge |
| Turnstile (Free) | Free, limits enforced | None | None | 20 widgets; verifications unlimited |
| Email Routing (Free) | Free, unlimited inbound | None | None | Not applicable |
| Email Sending (Workers Free, beta) | Free to verified destination addresses only | None | None | A send to any other recipient is refused with `E_RECIPIENT_PLAN_RESTRICTED`; no overage |
| Resend (Free), admin mailbox and watcher emails | Free, limits enforced | None | None | Past 100 emails a day or 3,000 a month the mailbox is refused (429) and says so, and watcher emails are not sent and are lost (logged as `Mail refused`); nothing is billed |
| Cloudflare DNS and proxy (Free zone) | Free, limits enforced | None | None | Not applicable |
| Google sign-in (basic scopes only) | Free | No billing account | **OAuth client deleted after 6 months unused**, restorable for about 30 days | See [admin-auth](admin-auth.md#google-client-lifecycle) |
| *Rejected:* R2 | Free allowance, **card required** | Payment method needed to enable | n/a | Automatic overage billing |
| *Rejected:* Supabase Free | **Pauses inactive projects** | n/a | Project pauses | n/a |

None of the chosen services is in the overage, card-required, pausing or manual-reactivation classes. Workers and Images paid plans are never enabled: a Free plan cannot incur overage, and upgrading needs an explicit action. Workers isolates start in milliseconds and D1 and KV need no reactivation, so nothing has to be woken up.

## Verified limits (Free plan)

| Service | Limit | Value |
|----|----|----|
| Workers | Requests | 100,000 a day (resets 00:00 UTC) |
| | CPU time | 10 ms per invocation, including cron |
| | Memory | 128 MB |
| | Subrequests | 50 external, 1,000 internal per invocation |
| | D1 queries | 50 per invocation; a `db.batch()` counts as one |
| | Cron Triggers | 5 per account |
| | Request body | 100 MB on Free zones, so we enforce our own cap |
| Static Assets | Requests | Free and unlimited when the Worker is not invoked |
| | Size | 20,000 files, 25 MiB each |
| D1 | Rows read | 5,000,000 a day |
| | Rows written | 100,000 a day; indexes add written rows |
| | Storage | 500 MB per database, 5 GB per account, 10 databases |
| | Time Travel | 7 days |
| KV | Storage | 1 GB |
| | Reads | 100,000 a day; a read of a missing key counts |
| | Writes, deletes, lists | 1,000 a day each |
| | Value size | 25 MiB |
| | Consistency | Eventually consistent; changes take 60 s or more to propagate; misses are cached too (`cacheTtl` minimum 30 s) |
| Images binding | Transformations | 5,000 unique a month; `.info()` is free |
| | Input size | 20 MB; `format` is required in `.output()`; `anim: false` available |
| | Metadata | The binding does not expose `metadata`; default `copyright` keeps the EXIF copyright tag and C2PA; if the source is returned unchanged all metadata survives |
| | Billing unit | One unique source and parameter set is counted once a month; `format` and `quality` are ignored, so two widths are two transformations |
| Turnstile | Widgets | 20; verifications unlimited |
| | Token | Valid 300 s, single use; replay detection is eventually consistent |
| Email Sending | Recipients | Workers Free: only verified destination addresses in the account (free, uncounted); any recipient needs Workers Paid |
| Resend | Emails | 100 a day, 3,000 a month, 3 custom domains on Free; one verified domain is used ([operations](operations.md#admin-mailbox)) |
| Email Routing | Rules, inbound size | 200 rules a domain, 200 destination addresses an account, 25 MiB a message |
| WAF rate limiting (Free) | Rules | 1 rule, IP characteristic only, 10 s period |
| Google | OAuth clients | Unused for 6 months are deleted |

## Platform behaviours that shape the design

- **Workers Cache stays off.** Enabling it bills static-asset requests as Worker requests on Free. Our photographs are stored once, not re-transformed per request, so there is nothing to cache.
- **`run_worker_first` uses negative patterns** (`!/assets/*`) so hashed files never invoke the Worker. Positive patterns return 429 once the quota is spent; negative ones keep serving assets.
- **The Images binding may return the source untouched** with all metadata intact, and cannot be told to strip it. Every output is sanitised and verified by our own code ([uploads](uploads.md#webp-sanitiser)).
- **KV is not the authority on visibility.** D1 decides what is public on every image request ([abuse-and-moderation](abuse-and-moderation.md#consistency-and-takedown)).
- **KV writes (1,000 a day) allow about 500 photos a day** at two variants each, far above the submission caps.
- **Turnstile replay detection is eventually consistent**, so we add our own single-use guard in D1.
- **Email Sending is in beta and sends only to verified addresses on Free.** Contact notes go to one verified personal address, which is within the rule; the Worker never sends to a visitor, so no paid plan is needed ([operations](operations.md#contact-email)). Email Service also needs the zone on Cloudflare DNS and adds its own records, so it is set up after the zone is moved.
- **Resend carries the admin mailbox's outgoing email and the emails to people watching a rune**, because the Email Sending binding cannot write to anyone but verified addresses on Free. Its free plan needs no card and is far above one person's use, but the 100 a day is shared: one find on a rune with 90 watchers uses most of a day ([operations](operations.md#admin-mailbox)).
- **Google deletes unused OAuth clients after 6 months.** Signing in to admin at least monthly keeps it in use; no keep-alive requests are made.
- **Cloudflare may terminate free services at its discretion** and owes no content retention, so backups are independent ([operations](operations.md#backups-and-restore)).
- **A custom domain needs the zone on Cloudflare**, meaning nameservers move. Existing DNS records (email especially) must be copied first.

## Estimates

Assumes about 0.3 MB per photo (large about 250 KB plus thumbnail about 40 KB), one portrait per stone, application storage cap 800 MB ([defaults](abuse-and-moderation.md#defaults)). The size is confirmed in POC-2.

| Scenario | Photos | KV used at 0.3 MB | Of 1 GB | At 0.5 MB each |
|----|----|----|----|----|
| 50 stones, no finds | 50 | 15 MB | 1.5% | 25 MB |
| 100 stones, 1,000 finds | 1,100 | 330 MB | 33% | 550 MB |
| 100 stones, 2,500 finds | 2,600 | 780 MB | 78% | 1,300 MB (cap reached at 1,600 photos) |
| 500 stones, 1,000 finds | 1,500 | 450 MB | 45% | 750 MB |
| 500 stones, 2,500 finds | 3,000 | 900 MB | 90% (cap reached at about 2,170 finds) | 1,500 MB (cap reached at 1,600 photos) |

D1 stays under 5 MB in every scenario (about 1 KB a stone, 0.6 KB an event), apart from the admin mailbox, which is capped at 2,000 messages of at most 20,000 characters (under 40 MB, against 500 MB). Two Images transformations per photo means 2,500 finds over a year is about 420 a month, against 5,000.

## First limit reached

| Pressure | First limit | Roughly when |
|----|----|----|
| Content growth | **KV storage** (1 GB, application cap 800 MB) | 2,200 to 2,700 photos |
| Traffic | **Worker requests** (100,000 a day), with **KV reads** (100,000 a day) a close second | A stone page costs about 12 requests (HTML, hero, up to 10 thumbnails), so about 8,000 views a day; the home page with 24 thumbnails costs 25, so about 4,000 |
| Not binding | D1 reads and writes, KV writes, Images transformations at the default caps, cron, Turnstile, Email Routing and Sending (at most 40 notes a day) | |

Levers if traffic ever nears the ceiling: lazy-load thumbnails, show 12 stones per home page, raise the image `max-age` from 1 hour to 1 day, answer `If-None-Match` with 304 without reading KV, microcache public JSON for 60 s.

## When a limit is reached

- The page shell, scripts and styles still load (they do not invoke the Worker); API calls show a friendly "the archive is resting" state.
- Submissions fail closed: if settings cannot be read, finds are refused.
- Admin shares the same quotas, so a spent Worker or D1 quota also blocks admin until 00:00 UTC.
- The admin dashboard shows the counters we track ourselves (storage used, submissions today, transformations this month); the Cloudflare dashboard shows platform usage and is checked in the routine checks.

## To confirm in Phase 0

Images binding usable on a fresh Free account without a card (POC-1, POC-2); Rate Limiting binding on Free (POC-7); Google Personal mode (POC-8); cookies and storage Turnstile sets, for the privacy text (POC-6).

## Sources

- Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Static Assets billing and limits: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- Custom domains: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- D1 limits and pricing: https://developers.cloudflare.com/d1/platform/limits/ and https://developers.cloudflare.com/d1/platform/pricing/
- KV limits, pricing, consistency: https://developers.cloudflare.com/kv/platform/limits/, https://developers.cloudflare.com/kv/platform/pricing/, https://developers.cloudflare.com/kv/concepts/how-kv-works/
- Images binding: https://developers.cloudflare.com/images/optimization/binding/
- Images parameters and metadata: https://developers.cloudflare.com/images/optimization/features/
- Images pricing and limits: https://developers.cloudflare.com/images/pricing/ and https://developers.cloudflare.com/images/get-started/limits/
- Turnstile plans and validation: https://developers.cloudflare.com/turnstile/plans/ and https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- Rate limiting: https://developers.cloudflare.com/waf/rate-limiting-rules/ and https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
- Cloudflare terms (free services): https://www.cloudflare.com/terms/
- Google OIDC: https://developers.google.com/identity/openid-connect/openid-connect (client deletion and Personal mode are in Google Auth Platform help for managing OAuth clients and consent)
