# Deferred Work

- source_spec: `_bmad-output/implementation-artifacts/spec-slice-1-1-scaffold-and-tooling.md`
  summary: The Worker routing contract (`/api/*` JSON 404, shell fallback, `run_worker_first` exclusions) is checked only by hand.
  evidence: `npm run check` only compiles and builds, and no Playwright setup exists until Slice 1.3. Under `.cursor/rules/test-placement.mdc` a scenario is written only through `create-specification`, once a critical behaviour depends on it.

- source_spec: `_bmad-output/implementation-artifacts/spec-slice-2-1-image-pipeline.md`
  summary: C2 cannot prove the WebP sanitiser, because the local Images simulator (`sharp`) already drops metadata, so the scenario passes even with a no-op `sanitiseWebp`.
  evidence: `worker/lib/photos/sanitiseWebp.ts` is only reached through `transcodePhoto`; the served variants carry no `EXIF`, `XMP `, `ICCP` or `C2PA` chunks either way. Checked once by hand with a dirty WebP. The real service is covered by POC-2 and the pre-launch `exiftool` check; whether the sanitiser needs an automated proof depends on what POC-2 shows the service leaves in.
- source_spec: `_bmad-output/implementation-artifacts/spec-slice-2-1-image-pipeline.md`
  summary: `scripts/seed.mjs` builds the KV key `img:<id>:<variant>` itself instead of using `photoKey` in `worker/lib/photos/photoStorage.ts`, so a key-format change would leave `npm run db:seed` photographs unserved.
  evidence: The inline key already existed in `scripts/seed.mjs` before this slice. A plain Node script on Node 22.16 cannot import the Worker's TypeScript (type stripping is off by default there), and no scenario seeds photographs through that script.
- source_spec: `_bmad-output/implementation-artifacts/spec-slice-3-2-submit-endpoint.md`
  summary: Admin photograph uploads are not counted against the monthly Images transformation guard, so the count the limiter keeps can understate real use.
  evidence: `storePhotoUpload` calls `transcodePhoto` twice per photograph without taking from the `transformations:month` bucket that finds now use; a few admin uploads a month against a 4,000 allowance (platform 5,000) make it small, and counting them is a change to the admin routes, outside Slice 3.2.
- source_spec: `_bmad-output/implementation-artifacts/spec-slice-3-3-cleanup-cron.md`
  summary: The cleanup cron's CPU time with a full batch of 400 photographs against the 10 ms free-tier limit is unmeasured (maybe-false, would be medium).
  evidence: A normal run touches no rows; a full batch is 800 KV deletes and a few D1 queries, mostly I/O wait. The user's dry run against real data, or a seeded local run, would settle it.

- source_spec: `_bmad-output/implementation-artifacts/spec-slice-4-1-moderation-queue.md`
  summary: The `.actions` flex-row CSS (wrap, centre, `--size-3` gap) is repeated in eight CSS modules, including the new admin queue, and could be one shared piece.
  evidence: `AdminStone.module.css`, `PhotoManager.module.css`, `ConfirmDialog.module.css`, `ShareRune` and the other admin screens each declare it; extracting it touches all of them, which is a refactor beyond this slice.
