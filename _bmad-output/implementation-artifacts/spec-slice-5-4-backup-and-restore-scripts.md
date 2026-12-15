---
title: 'Slice 5.4 backup and restore scripts'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
baseline_revision: 'd0f7e4bb58c65c17a56095f1acad432efddfc8c5'
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Cloudflare owes no retention, and the only copy of the runes and photographs is on Cloudflare. Slice 5.4 needs `npm run backup` and a restore script ([operations](../../docs/architecture/operations.md#backups-and-restore)).

**Approach:** `scripts/backup.mjs` exports D1 and copies every photograph variant out of KV with `wrangler kv key get` (the open-decision default for POC-12), checking sizes and the large variant's SHA-256 against `images`. `scripts/restorePhotos.mjs` verifies a backup against its manifest, bulk-puts it into a named KV namespace and reads it back. No automated tests ([testing](../../docs/architecture/testing.md)).

</frozen-after-approval>

## Implementation Notes

- Added `scripts/backup.mjs`, `scripts/restorePhotos.mjs` and shared `scripts/lib/` (`wrangler.mjs`, `photoBackup.mjs`); `seed.mjs` now uses the same runner and key format.
- `wrangler kv key get` exits 0 with "Value not found" for a missing key, so variants are checked for WebP magic, recorded size and (large) hash.
- Local KV state fails under concurrent wrangler calls, so concurrency is 1 for `--local` and 4 for `--remote`.
- Verified locally: backup of 6 seeded photographs, then restore with read-back verification. The remote path is not exercised until the first real backup.

## Review Triage Log

- low, rejected: `d1 export` and `d1 execute` are two calls, so a photograph deleted between them fails the run as a missing key; rerunning fixes it.
- low, rejected: remote `--json` stdout is unverified; a parse failure is loud and harmless.

## Verification

**Commands:**
- `npm run check` -- expected: passes
- `node scripts/backup.mjs --local` then `node scripts/restorePhotos.mjs <dir> --local` against seeded local state -- expected: manifest hashes match, restore verifies
