---
title: 'Slice 1.1: Scaffold and tooling'
type: 'chore'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: '8cc7cb8853014ffa57d46e8971eee5d5a22defd8'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/README.md', '{project-root}/docs/design-brief.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The repo has plans and supplied lint, format and TypeScript configs, but no runnable app, Worker or build, so nothing can be previewed or checked.

**Approach:** Scaffold a Vite and React (React Compiler) single-page app and a Hono Worker on the Cloudflare Vite plugin. Adopt the supplied configs with minimal changes, and add design tokens, Fontsource fonts, a layout shell and a React Router data router (roadmap Slice 1.1).

## Boundaries & Constraints

**Always:**
- Follow the repo rules: UK English identifiers, `@/` alias, CSS Modules plus tokens (no colour, spacing or font values outside `tokens.css`), components only with two or more uses, `.tsx` files export only components, no barrel files, no `React.FC`, `useMemo` or `useCallback`.
- Keep the supplied ESLint and Prettier rules. Relax one only if it blocks work, and record it in Implementation Notes.
- npm; `package.json` is `private` at version `0.0.0`; latest stable dependencies, but pin an older major (for example ESLint) if the supplied ESLint config needs it, rather than editing its rules.
- `wrangler.jsonc` as in the architecture overview (D1 and KV `<id>` placeholders, `workers_dev: true`); `run_worker_first` excludes `/assets/*` and `/static/*`.

**Never:** tests, Playwright, Vitest or stories (no critical scenario here); migrations, seed data, real pages or API routes (Slices 1.2 and 1.3); CSP and headers, deploys, Cloudflare login or account actions (Slice 1.4, Phase 0); `docs/CODEBASE_CONTEXT.md`; commits.

</frozen-after-approval>

## Code Map

- `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `tsconfig.json`, `tsconfig.node.json` -- supplied; adapt per `docs/architecture/README.md#tooling` (drop `vitest/globals` and `stories`, add `.wrangler` and generated types to `ignores`, `vite.config.ts` in the node project)
- `docs/design-brief.md#visual-language` -- colour, type and spacing values for `tokens.css`; Fraunces and Figtree
- `docs/architecture/operations.md` -- secret and variable names for `.dev.vars.example`
- `docs/architecture/README.md`, `docs/architecture/roadmap.md`, `README.md` -- update where reality differs (fonts land in `/assets/` not `public/static/`, dependency table, tsconfig layout), tick Slice 1.1, add run commands

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `package-lock.json`, `.gitignore`, `.dev.vars.example` -- scripts `dev`, `build`, `preview`, `lint`, `lint:fix`, `format`, `tsc`, `cf-typegen`, `check` (lint, type-check, build); ignore `node_modules`, `dist`, `.wrangler`, `.dev.vars`, `backups`
- [x] `vite.config.ts`, `index.html`, `wrangler.jsonc`, `worker-configuration.d.ts` -- React plugin with the compiler, Cloudflare plugin, `@` alias, `lang="en-GB"`; bindings DB, PHOTOS, IMAGES (defer any binding that will not run locally to the slice that uses it) and `PUBLIC_ORIGIN`; SPA asset fallback
- [x] `tsconfig.json`, `tsconfig.node.json`, `tsconfig.worker.json`, `eslint.config.mjs` -- app, Worker (no DOM library, Workers types, `@/` paths) and node projects each type-check; editors resolve `worker/` against the Worker project
- [x] `worker/index.ts` -- Hono app typed with generated `Env`: `/api/*` returns a JSON 404, every other request goes to `ASSETS`
- [x] `src/styles/tokens.css`, `src/styles/global.css` -- design-brief colours and element accents, `--size-*` scale, radii, fluid type steps (body at least 17 px), font families, focus ring; reset, paper background, reduced-motion safe
- [x] `src/main.tsx`, `src/router.ts`, `src/components/layout/Layout/Layout.tsx` and `.module.css`, `src/pages/Home/Home.tsx` and `.module.css` -- Fontsource variable Fraunces and Figtree, `RouterProvider`, skip link, header, `main`, footer; Home shows "The first runes are being painted"
- [x] `README.md`, `docs/architecture/README.md`, `docs/architecture/roadmap.md` -- documentation updates and ticks

**Acceptance Criteria:**
- Given a fresh `npm install`, when `npm run check` runs, then lint, all three type-checks and the build pass with no warnings.
- Given `npm run dev`, when `/` and a made-up path are opened, then each shows the shell with Fraunces headings and Figtree text on the paper background, and `/api/anything` returns a JSON 404 from the Worker.
- Given `npm run build` then `npm run preview`, when `/` loads, then scripts, styles and fonts come from `/assets/` and only Latin font files download.
- Given the token pairs used for text, when contrast is calculated, then body, secondary and link text on paper and text on night panels reach 4.5:1 (3:1 for large or UI parts), adjusting values if not.
- Given a source file with wrong formatting, when `npm run lint:fix` runs, then it is fixed in line with Prettier and ESLint without conflict.

## Implementation Notes

- Pins that differ from latest, with reasons: TypeScript `~6.0.3` (typescript-eslint rejects 7.0), ESLint `^9` with `@eslint/js` `^9` (`eslint-plugin-react` breaks on ESLint 10), `@cloudflare/vite-plugin` `^1` (2.x drops `wrangler.jsonc` for `cloudflare.config.ts`), and an `overrides` entry giving `eslint-plugin-react-hooks` `zod-validation-error` `^4.0.0` (its `/v4` export crashed ESLint). Recorded under Tooling in `docs/architecture/README.md`.
- React Compiler: `@vitejs/plugin-react` 6 has no `babel` option, so `vite.config.ts` uses `@rolldown/plugin-babel` with `reactCompilerPreset` (plus `@babel/core` and `@types/babel__core`).
- `tsconfig.node.json` and `tsconfig.worker.json` are `composite` with `emitDeclarationOnly` into `node_modules/.tmp`; `tsc -b` rejects referenced projects that do not emit.
- No ESLint or TypeScript rule was relaxed. `ignores` gained `.wrangler` and `worker-configuration.d.ts`.
- Router: a pathless `Layout` route with a `*` child rendering `Home`, a temporary catch-all until Slice 1.3 adds `NotFound`. A `*` child under a `/` parent did not match `/`.
- Bindings DB, PHOTOS and IMAGES are declared and the dev server and preview start with them, so none was deferred. `worker-configuration.d.ts` is generated and committed.
- AC checks: `npm run check` passes; dev and preview serve `/` and `/made-up/path` as the shell and `/api/anything` as a JSON 404; fonts load only Latin faces (2 of 5 declared); fonts total 85.5 KB Latin; app JS 98.8 KB gzipped (budget 120 KB, so the router and React already take most of it); contrast calculated, all text pairs at least 4.5:1, `--colour-line` 1.4:1 so decorative only. Auto-format: `format`, `lint:fix`, `lint` and `prettier --check` agree; fix-on-save in the editor is unverified.
- `npm audit` reports 2 high findings, both `zod` inside the deprecated `eslint-plugin-react-compiler` (dev only); two `wrangler` copies exist (4.171.0 nested in the plugin, 4.172.1 top level); Miniflare asks for Node 22.19 and works on 22.16.
- After review: `format:check` (`prettier --check` over the same paths as `format`) was added and `check` runs it after `lint`; the acceptance criterion about `lint:fix` is met by `npm run format` and `lint:fix` together, since ESLint does not run Prettier.
- Fraunces `opsz` variant chosen over `soft` (60 KB) to keep optical sizing within the 100 KB font budget.

## Spec Change Log

## Review Triage Log

Three inline passes (blind, edge-case with claims check, verification-gap) over the 26.6 KB hand-written diff; `package-lock.json`, the generated `worker-configuration.d.ts` and this spec were left out of the review copy. Floor N = min(floor(sqrt(26.6) + 1), 10) = 6. No finding needed a patch or a loopback.

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| `.gitignore` lacks `.env*` and `.dev.vars.*` variants | low | rejected | Secrets use `.dev.vars` only (`docs/architecture/operations.md`); no `.env` file is read anywhere, and widening the pattern is unlikely to matter. |
| `<id>` placeholders in `wrangler.jsonc` would fail `wrangler deploy` | false | rejected | The spec requires the placeholders and puts deploys out of scope; `npm run dev` and `npm run preview` started with the bindings. |
| `--colour-focus` is `--colour-ink`, which is invisible on night surfaces | false | rejected | No night surface exists in the diff; the token is the single place to override later. |
| `@types/node` ^26 against Node 22 | low | rejected | Only `vite.config.ts` uses Node types and `tsc -b` passes. |
| No `engines` field or `.nvmrc` | low | rejected | The README states the Node version, and a pin would add config for no visible failure. |
| `/favicon.ico` and other missing files return the shell, and there is no meta description | low | rejected | The interim SPA fallback is documented under Design Notes and in the architecture README; Slice 1.3 adds real 404s and Slice 5.x the metadata. |
| `theme-color` hard-codes `#14122b` outside `tokens.css` | low | rejected | A meta tag cannot read a CSS variable, so it cannot be avoided without a script. |
| `font-weight: 600` is not a token | low | rejected | The brief defines no weight tokens; adding them is more than a correction for a value that changes rarely. |
| Skip link target `<main id="main">` is not focusable | false | rejected | Current browsers move the sequential focus start to the fragment target, so the next Tab lands inside `main`. |
| Non-GET requests to non-API paths go to `ASSETS` unguarded | low | rejected | No other routes exist yet and the method behaviour of `ASSETS` was not tested; method handling belongs with the Slice 1.3 routes. |
| `tsconfig.worker.json` `include` omits shared `src/` files, so a first shared import would raise TS6307 | maybe-false | rejected | If true it surfaces at once as a compile error with a one-line fix in Slice 1.2, so it would only be low. |
| No `errorElement` on the router | low | rejected | Adding one needs a new component with a second use; error pages arrive with Slice 1.3. |
| Claim "editors resolve `worker/` against the Worker project" | maybe-false | rejected | The editor diagnostics for `worker/index.ts` and `vite.config.ts` are clean, and if wrong the harm is editor squiggles only (low). |
| Claim "`lint:fix` is in line with Prettier" is false, and `check` never runs `prettier --check` (same root cause: Prettier sits outside ESLint) | low | resolved by the user's decision | `lint:fix` only applies ESLint fixes; formatting needs `npm run format`. After review the user chose to add `format:check` and run it from `npm run check`; the README says `lint:fix` does not run Prettier. |
| `Home` has one use and `src/pages/` is missing from `code-placement.mdc` (claim "components only with two or more uses") | low | resolved by the user's decision | Route pages are not reusable components and the spec itself requires `Home`. After review the user chose to add `src/pages/` and the exemption to `.cursor/rules/code-placement.mdc`. |
| Worker routing is verified by hand only | low | defer | Verification-gap layer, disposition `defer`: no critical scenario yet and Playwright arrives in Slice 1.3. See `deferred-work.md`. |

## Design Notes

- Until Slice 1.3 adds real routes and 404s, `ASSETS` serves the shell for unknown paths (`not_found_handling: "single-page-application"`).
- The router lives in a `.ts` file so the `.tsx` files export only components.
- Fonts come from Fontsource imports in `src/main.tsx`; Vite hashes them into `/assets/` and `unicode-range` limits downloads to Latin. Preloading is deferred to Slice 5.2. If either font disappoints on screen, the brief's fallbacks are Young Serif and Atkinson Hyperlegible.

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run build; npm run preview` -- expected: shell loads; assets under `/assets/`

**Manual checks (if no CLI):**
- Open the dev server in the browser at 320 px and desktop widths: fonts, colours, focus ring and skip link look right.
