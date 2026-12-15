# Project context: Karmic Runes

Repo-specific settings for the `create-specification` skill. Sections are defined in `SKILL.md`.

## Product

- Name: Karmic Runes
- Glossary: `CONTEXT.md` (use its terms exactly: rune, portrait, traits, journey, chapter, release, find, whereabouts, visitor, finder, admin, pending, approved, rejected, report)
- Design brief: `docs/design-brief.md` (intended look, screens and components)

## Specification

- Features root: `e2e/features/`; files are `e2e/features/<app-area>/<capability>.feature` (kebab-case), areas `public` and `admin`
- Spelling: UK English
- Default tags: none beyond the lifecycle tags
- Capability tags: `@touch` (scenarios worded `using touch`), only if something critical ever depends on touch; run on `mobile` only
- `@postponed`: a later stage is a later slice or phase of `docs/architecture/roadmap.md`. The banner names the slice, the phase and the backlog item it waits on
- Only critical functionality is specified: C1 to C5 in `docs/architecture/testing.md`. Anything else is not specified, however visible

## Source documents

`docs/architecture/<area>.md` (start at `README.md`), ADRs in `docs/adr/`, `docs/design-brief.md`, `docs/architecture/roadmap.md` (which slice delivers which scenario), `_bmad-output/implementation-artifacts/spec-*.md`.

- Greenfield: there is no legacy code and no `docs/CODEBASE_CONTEXT.md`. The code under `src/` and `worker/` shows what exists.

## Commands

| Purpose | Command |
|----|-----|
| List existing steps | `npm run e2e:steps` |
| Run automated scenarios | `npm run e2e` (builds and serves the production app on port 4173 with fresh local state, regenerates tests from the features) |
| Run `@wip` scenarios | `npm run e2e:wip` |
| Lint | `npm run lint` |
| Type-check | `npm run tsc` (covers `e2e/`) |
| Everything static | `npm run check` |

`npm run e2e` must pass on both Playwright projects: `chromium` (Desktop Chrome) and `mobile` (iPhone 14 viewport, touch, Chromium engine). Playwright runs one worker because every scenario resets the one local database. Set `PLAYWRIGHT_BROWSERS_PATH` as the shell rules say.

## Test layout

| Item | Path |
|----|-----|
| Steps directory | `e2e/steps/` (`runes.ts`, `admin.ts`, `photos.ts`) |
| Fixtures file | `e2e/steps/fixtures.ts` (exports `test`, `Given`, `When`, `Then`; an automatic `seeding` fixture resets the database before every scenario, and a `scenario` fixture holds what one scenario's steps hand to each other, typed in `e2e/support/scenarioState.ts`) |
| Parameter types file | `e2e/steps/parameterTypes.ts` (`persona`, `runeState`, `uploadFile`, `uploadSender`, listed in `e2e/support/uploadFiles.ts` and `e2e/support/uploadSenders.ts`) |
| Actions directory | `e2e/support/actions/` (`<area>.ts`) |
| Input-modality files | none yet; add `e2e/support/InputModality.ts` and `modality` when a scenario first needs keyboard or touch |
| Seeding directory | `e2e/support/seeding/` (`seeding.ts`) |
| Shared constants | `src/constants/` (page headings the actions locate by live in `pageHeadings.ts`) |

## Personas

- Defined in `e2e/support/personas/` (type `Persona.ts`, one file per persona, registry `personas.ts`).
- Names are alliterative, and the surname is the glossary role: Vera Visitor. Ada Admin is the admin; add a Finder (for example Fenn Finder) when a scenario needs one.

## Seeding

Givens carry the essential data in their text and data tables. `e2e/support/seeding/seeding.ts` writes it straight into the local D1 SQLite file the running app reads (`LOCAL_STATE_DIR`, set by `playwright.config.ts`), after emptying the runes, chapters, photographs and admin sessions. `signInAdmin` inserts a session row for the e2e allowlist entry (`e2e/support/e2eEnvironment.ts`), or for another Google account, or already expired, or with an altered token, and returns its token and CSRF token, which admin actions send as headers. The schema comes from `migrations/`, applied by `scripts/e2eServer.mjs` at the start of each run. The app has no test-only routes. Photograph bytes are not seeded; a scenario that needs a photograph uploads one through the app (`e2e/fixtures/`).

## Linked workflows

- Build workflow: `build-next` (`.agents/skills/build-next/SKILL.md`)
- Questioning skill: `grilling`
- No unit or component tests: if a critical rule cannot be reached by a scenario, ask first (`test-placement.mdc`)

## Examples

- Reference feature for shape: `e2e/features/public/visiting-a-rune.feature`.
- House phrasings: runes are named by number (`rune 1`, `goes to rune 1`); state is `is published with:` or `is a draft with:` and a table; chapters are `has these approved chapters:` and asserted with `the journey includes these chapters:`.

## Conventions and environment

- E2E code follows the repo rules in `.cursor/rules/`: camelCase files, no arbitrary comments (JSDoc where needed), early returns, no barrel files.
- Locate by role and accessible name. Rendered strings the actions parse (chapter titles) are read back into facts in `e2e/support/actions/runes.ts` only.
- If Playwright reports a missing browser executable inside a sandbox, set `PLAYWRIGHT_BROWSERS_PATH` to `%LOCALAPPDATA%\ms-playwright`, or run `npx playwright install chromium`.