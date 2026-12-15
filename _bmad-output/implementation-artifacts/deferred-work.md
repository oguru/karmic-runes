# Deferred Work

- source_spec: `_bmad-output/implementation-artifacts/spec-slice-1-1-scaffold-and-tooling.md`
  summary: The Worker routing contract (`/api/*` JSON 404, shell fallback, `run_worker_first` exclusions) is checked only by hand.
  evidence: `npm run check` only compiles and builds, and no Playwright setup exists until Slice 1.3. Under `.cursor/rules/test-placement.mdc` a scenario is written only through `create-specification`, once a critical behaviour depends on it.

- source_spec: `_bmad-output/implementation-artifacts/spec-slice-2-1-image-pipeline.md`
  summary: The admin middleware's refusals (no or expired session 401; allowlist, CSRF token, `Origin` and `Sec-Fetch-Site` 403) are asserted by no scenario; C2 only passes the permitted request.
  evidence: Only `e2e/features/admin/uploading-a-photograph.feature` reaches `/api/admin`, and `e2e/steps/admin.ts` only signs an allowed admin in. Checked by hand in Slice 2.1 against all of these cases. The roadmap's Slice 2.2 C3 ("no session, expired or altered session refused; seeded session accepted") is where they get a scenario.
- source_spec: `_bmad-output/implementation-artifacts/spec-slice-2-1-image-pipeline.md`
  summary: C2 cannot prove the WebP sanitiser, because the local Images simulator (`sharp`) already drops metadata, so the scenario passes even with a no-op `sanitiseWebp`.
  evidence: `worker/lib/photos/sanitiseWebp.ts` is only reached through `transcodePhoto`; the served variants carry no `EXIF`, `XMP `, `ICCP` or `C2PA` chunks either way. Checked once by hand with a dirty WebP. The real service is covered by POC-2 and the pre-launch `exiftool` check; whether the sanitiser needs an automated proof depends on what POC-2 shows the service leaves in.
- source_spec: `_bmad-output/implementation-artifacts/spec-slice-2-1-image-pipeline.md`
  summary: `scripts/seed.mjs` builds the KV key `img:<id>:<variant>` itself instead of using `photoKey` in `worker/lib/photos/photoStorage.ts`, so a key-format change would leave `npm run db:seed` photographs unserved.
  evidence: The inline key already existed in `scripts/seed.mjs` before this slice. A plain Node script on Node 22.16 cannot import the Worker's TypeScript (type stripping is off by default there), and no scenario seeds photographs through that script.