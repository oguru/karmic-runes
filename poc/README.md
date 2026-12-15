# Phase 0 proof of concept

A throwaway Worker and command line that measure the platform assumptions in the [roadmap](../docs/architecture/roadmap.md#phase-0--accounts-and-proof-of-concept). Delete this folder at the end of the phase (see [Cleaning up](#cleaning-up)). Nothing here runs in production.

The app is already built on the defaults in the roadmap's [open decisions](../docs/architecture/roadmap.md#open-decisions), so none of this blocks building. It decides whether those defaults are right.

## Who does what

| Task | How |
|----|----|
| POC-2, 3, 4, 5, 7 (binding), 12 | Scripted here. You run the commands and paste the output into the chat; the docs named in each roadmap task are updated from it |
| POC-1, the rest of Slice 0.1, POC-7 (WAF rule) | You, in the Cloudflare and Google dashboards ([operations](../docs/architecture/operations.md#accounts-and-setup-phase-0), [admin-auth](../docs/architecture/admin-auth.md#google-client-lifecycle)) |
| POC-6, 8, 9, 10 | You, with real devices and accounts. They exercise code that already exists, so do them on the first `workers.dev` deploy of the real app (Slice 1.4) rather than here; see [Manual checks](#manual-checks) |

## One-off setup

Run everything from the repository root. Use `--config poc/wrangler.jsonc` on every Wrangler command: the root `.wrangler/deploy/config.json` left by the Vite build otherwise redirects Wrangler to the real app.

1. `npx wrangler login`
2. Scratch resources, separate from the real ones: `npx wrangler d1 create karmic-runes-poc` and `npx wrangler kv namespace create karmic-runes-poc`. Put the two ids in `poc/wrangler.jsonc`.
3. Schema: `npx wrangler d1 migrations apply karmic-runes-poc --remote --config poc/wrangler.jsonc`
4. `npx wrangler deploy --config poc/wrangler.jsonc`, then `npx wrangler secret put POC_TOKEN --config poc/wrangler.jsonc` (any long random string).
5. In the shell you use for the scripts (PowerShell): `$env:POC_URL = "https://karmic-runes-poc.<your-subdomain>.workers.dev"` and `$env:POC_TOKEN = "<the token>"`.
6. `node poc/run.mjs fixtures` writes three bad files to `poc/fixtures/` (git-ignored). Put your own photographs there too; they may carry your location, so never commit them.

Each command prints JSON or a table. Paste the output back; the line "record" under each task says what matters in it.

## POC-2 Images binding

Photographs to collect in `poc/fixtures/`:

- 5 real photographs of different sizes, at least one straight from an iPhone (it has GPS, XMP and a Display P3 colour profile)
- one taken in portrait with the phone turned, so its orientation is stored in EXIF rather than in the pixels
- one with Content Credentials (C2PA), such as a sample from the C2PA site or a phone that signs its photographs
- one WebP and one PNG

The free allowance counts unique source and width pairs, not quality, so this stays far below 5,000 a month.

```text
node poc/run.mjs info poc/fixtures/garbage.bin poc/fixtures/huge-dimensions.png poc/fixtures/truncated.jpg <your photos>
node poc/run.mjs webp <photo> 80 1600 poc/out-<name>.webp
node poc/run.mjs sizes <your five photos>
```

- **`info`**: record each error name and message. Note the Images usage in the dashboard before and after the bad files to see whether failures use allowance.
- **`webp`**: record `chunks` (is there an `EXIF`, `XMP `, `ICCP` or `C2PA` chunk left, and do the `VP8X` flags list `icc`, `exif` or `xmp`), `identicalToInput` for the WebP photo, and open the saved file next to the original: is it upright, and do the colours of the Display P3 photograph match?
- **`sizes`**: record the bytes at 70, 75, 80 and 85 (long edge 1,600) and at 640 (quality 75).
- Then decide ICC handling, quality and sizes and update the [limits](../docs/architecture/uploads.md#limits).

## POC-3 CPU of the whole pipeline

This runs the real `storePhotoUpload` (stream, sniff, scan, two transforms, sanitise, hash, KV put, D1 write), so it measures the code that ships. In one terminal:

```text
npx wrangler tail karmic-runes-poc --format json > poc/tail.jsonl
```

In another, with a typical photograph: `node poc/run.mjs upload poc/fixtures/<photo> 20`, then stop the tail and run `node poc/run.mjs cpu poc/tail.jsonl`. If the tail has no CPU field, read CPU time from the Worker's metrics in the dashboard. Record the median, p95 and max against the 10 ms limit, and any `5xx` or error `1102` in the run output. Over budget: follow the [fallback ladder](../docs/architecture/uploads.md#if-the-binding-falls-short-poc-2-fallback-ladder).

## POC-4 KV

`node poc/run.mjs kv` does the round trip and polls, taking up to a few minutes. Record:

- `byteIdentical` for 300 KB of random bytes
- how long a key read before it existed took to appear (the cached miss), and how long a `cacheTtl` 60 read held the old value
- read-after-write from another region: use the `key` from the round trip and open `<POC_URL>/kv/get?key=<key>&token=<POC_TOKEN>` from another location (a phone on mobile data, a VPN, or a multi-location HTTP checker). Record the `colo` seen and whether `found` was true at once

## POC-5 D1

`node poc/run.mjs d1` runs the limiter statement under 20 concurrent calls with a limit of 10, then the checks. Record `allowed` (it must be exactly 10), `rowsWrittenPerCall`, and each check's result against its title. Then:

```text
npx wrangler d1 export karmic-runes-poc --remote --config poc/wrangler.jsonc --output poc/export.sql
```

and check `poc/export.sql` contains the `CREATE VIEW` statements.

## POC-7 Rate limiting

Add this to `poc/wrangler.jsonc` and deploy again. If the deploy is refused on the Free plan, that is the answer for the binding.

```jsonc
"ratelimits": [{ "name": "LIMITER", "namespace_id": "1001", "simple": { "limit": 5, "period": 10 } }]
```

`node poc/run.mjs ratelimit` makes 20 calls: about 5 should be allowed. Repeat from another location and compare, since counters may be per location. For the free WAF rule, look in the zone's security settings for rate limiting rules and note whether Free lets you create one. Create nothing you do not want to keep.

## POC-12 Backup and restore

```text
npx wrangler d1 export karmic-runes-poc --remote --config poc/wrangler.jsonc --output poc/backup.sql
npx wrangler d1 create karmic-runes-poc-restore
npx wrangler d1 execute karmic-runes-poc-restore --remote --file poc/backup.sql
npx wrangler d1 execute karmic-runes-poc-restore --remote --command "SELECT COUNT(*) FROM stones"
npx wrangler kv key list --namespace-id <kv id> --remote
cmd /c "npx wrangler kv key get <key> --namespace-id <kv id> --remote > poc\kv-copy.bin"
```

Use `cmd /c` for the last one: PowerShell's `>` re-encodes binary output. Run the `kv` command from POC-4 first so there is a key. Compare `Get-FileHash poc/kv-copy.bin` (SHA256) with the `written.sha256` it printed. Time a loop of `kv key get` over about 20 keys, try `npx wrangler kv bulk get --help` (beta) to see whether it suits, then record which mechanism to use. Restore a key with `npx wrangler kv key put "<key>" --path poc/kv-copy.bin --namespace-id <new namespace> --remote` into a second scratch namespace.

## Manual checks

Steps only; nothing to run here.

- **POC-1 and Slice 0.1**: follow [operations](../docs/architecture/operations.md#accounts-and-setup-phase-0). Before changing nameservers, list every existing DNS record (email records especially) so none is lost. Finish by opening the billing pages and confirming there is no payment method and no paid plan.
- **POC-6 Turnstile on phones**: on the real find form (`/:id/found`) after the first deploy, open it on an iPhone and an Android phone. Leave it open until the token expires and see whether it refreshes. In the browser's developer tools (or Safari's web inspector from a Mac) list the cookies, local storage and session storage Turnstile sets, for the privacy text, and note the `siteverify` time from the Worker logs.
- **POC-8 Google sign-in**: on the real app, sign in on `workers.dev` and on `localhost` with `GOOGLE_CLIENT_ID` and the other names in `.dev.vars.example` set. Record whether Personal mode was offered, and the bootstrap page that shows your `sub`.
- **POC-9 photographs on devices**: use the real find form or an admin chapter on iPhone Safari (camera, library, a HEIC and a Live Photo), Android Chrome and a desktop. Record whether HEIC arrives as JPEG, the time it takes on a 12 MP and a 48 MP photograph, the output size, the orientation, and what happens when the network drops mid-upload.
- **POC-10 link previews**: put a link to a stone page with a WebP portrait into WhatsApp, iMessage, Facebook, X, Discord and Slack and note which show the image. Needs a public deploy.

## Cleaning up

```text
npx wrangler delete --config poc/wrangler.jsonc
npx wrangler d1 delete karmic-runes-poc
npx wrangler d1 delete karmic-runes-poc-restore
npx wrangler kv namespace delete --namespace-id <each scratch namespace id>
```

Then delete the `poc/` folder, the `poc` entry in `eslint.config.mjs` and the `poc/` lines in `.gitignore`.
