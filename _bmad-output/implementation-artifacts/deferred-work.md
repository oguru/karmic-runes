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

- source_spec: `_bmad-output/implementation-artifacts/spec-slice-2-2-admin-sign-in.md`
  summary: The admin shell renders inside the public layout (public header and footer).
  evidence: Slice 2.3 builds the admin screens; the design brief wants them utilitarian, so the layout is decided there.