# Deferred Work

- source_spec: `_bmad-output/implementation-artifacts/spec-slice-1-1-scaffold-and-tooling.md`
  summary: The Worker routing contract (`/api/*` JSON 404, shell fallback, `run_worker_first` exclusions) is checked only by hand.
  evidence: `npm run check` only compiles and builds, and no Playwright setup exists until Slice 1.3. Under `.cursor/rules/test-placement.mdc` a scenario is written only through `create-specification`, once a critical behaviour depends on it.
