# Project context: TurnKeeper

Repo-specific settings for the `create-specification` skill. Sections are defined in `SKILL.md`.

## Product

- Name: TurnKeeper
- Glossary: `CONTEXT.md` (use its terms exactly)
- Design brief: `docs/design-brief.md` (intended end-goal design; its "Current State (Legacy Context)" section describes the old app, not the target). If design-brief conflicts with the architecture or phase docs, it is probably out of date.

## Specification

- Features root: `e2e/features/`; files are `e2e/features/<app-area>/<capability>.feature` (kebab-case)
- Spelling: UK English
- Default tags: none beyond the lifecycle tags
- Capability tags: `@touch` (scenarios worded `using touch`) and `@hover` (scenarios that need a mouse, such as `points at …`); see the projects under "Commands"
- `@postponed`: a later stage is a later slice or phase of `docs/architecture/roadmap.md`. The banner names the slice, the phase and the backlog item it waits on

## Source documents

`docs/architecture/<area>.md`, ADRs in `docs/adr/`, `docs/design-brief.md`, `docs/phase-*-breakdown.md` journeys, `_bmad-output/implementation-artifacts/spec-*.md`, `docs/backlog/`.

- What is implemented today: `docs/CODEBASE_CONTEXT.md` (the code wins if it is stale). Use it to tell which behaviour exists from what is `@planned`.
- Legacy app (`src/**/legacy/` and its tests in `src/tests/**/legacy/`): the old implementation, read for rules and edge cases the documents leave out. The redesign deliberately changes some of it, so it shows how things worked, not what is wanted: carry a rule over only when a document or the user confirms it, through the step 3 questions. `docs/architecture/legacy-migration.md` says what migrates and what is discarded.

## Commands

| Purpose | Command |
|----|-----|
| List existing steps | `npm run e2e:steps` |
| Run automated scenarios | `npm run e2e` (builds and serves the production app on port 4173, so dev-only UI never affects results, and regenerates tests from the features) |
| Run `@wip` scenarios | `npm run e2e:wip` |
| Lint | `npm run lint` |
| Type-check | no `tsc` errors under `e2e/` (`npm run tsc` has pre-existing errors in `stories/`; ignore those) |

`npm run e2e` must pass on all three Playwright projects: desktop (`chromium`, Desktop Chrome, no touch), `tablet` (iPad Mini) and `mobile` (iPhone 14). All run the Chromium browser; only `tablet` and `mobile` have touch, so `@touch` scenarios run on those two and `chromium` excludes the tag in `playwright.config.ts` (`grepInvert`). `@hover` scenarios run on `chromium` only: `tablet` and `mobile` exclude them, because a touch screen has no hover.

## Test layout

| Item | Path |
|----|-----|
| Steps directory | `e2e/steps/` |
| Fixtures file | `e2e/steps/fixtures.ts` |
| Parameter types file | `e2e/steps/parameterTypes.ts` (regexps built from constants in `src/constants/`; `modality` is built from its `MODALITY_BY_SUFFIX` map) |
| Actions directory | `e2e/support/actions/` (`<area>.ts`) |
| Input-modality files | `e2e/support/InputModality.ts`, `e2e/support/actions/keyboard.ts`, `e2e/support/actions/pointer.ts` (`press`, `preview`, `check`: a tap on a touch project, a click or hover otherwise; `drag`: a swiped finger on a touch project, a mouse press and move otherwise) |
| Seeding directory | `e2e/support/seeding/` (created at first need) |
| Shared constants | `src/constants/` |

## Personas

- Defined in `e2e/support/personas/` (registry: `personas.ts`).
- Names are alliterative and the surname signals the role (Dunmas = dungeon master).

## Seeding

Today only settings persist (localStorage) and combat data is in memory, so seeding drives the real UI through actions. When persistence arrives, change the seeding module's internals only. The `CombatPage` seeds a demo roster, so the starting state is never empty.

## Linked workflows

- Build workflow: `build-next` (`.agents/skills/build-next/SKILL.md`)
- Questioning skill: `grilling`
- Unit-test guidance for what scenarios do not cover: `build-next`, "Testing alongside scenarios"; Vitest for pure logic, derived wording and widget mechanics
## Examples

- Reference feature for shape (`Rule`, `Scenario Outline`, `Examples`): `e2e/features/navigation/main-navigation.feature`. Other features show vocabulary only.
- House phrasings: pages are `the "Combat" page`; combat log items are named by what they record (`the newest combat log event records 12 damage to "Gandalf"`); keyboard journeys end `using the keyboard`; touch behaviour ends `using touch` and is tagged `@touch`.
- Roster vocabulary follows `CONTEXT.md`: taking an entity off the roster is `removes "X" from the encounter` and taking it out of the turn order is `clears the initiative of "X"`; never "removed from combat" for either. The log events for adding and removing an entity read `"X" being added to the encounter` and `"X" being removed from the encounter`, never "joining" or "leaving" combat. Whether a removed entity is deleted (Combat Setup) or kept (Active Combat) is the app's choice from the phase, so the scenario sets the phase with an earlier `Given Danny Dunmas begins combat` and never words the removal step differently.

## Conventions and environment

- E2E code follows the repo rules in `.cursor/rules/`: camelCase files, no arbitrary comments (JSDoc where needed), early returns, no barrel files.
- If Playwright reports a missing browser executable inside a sandbox, set `PLAYWRIGHT_BROWSERS_PATH` to the normal install (`%LOCALAPPDATA%\ms-playwright`) or run `npx playwright install chromium`.
