---
name: build-next
description: Work through the next logical chunk of a breakdown/tracking document (e.g. a phase breakdown), building components with the design-system and React best-practice skills and ticking off completed tasks. Use when the user invokes /build-next with a document, or asks to "do the next part" of a breakdown doc.
---

# Build Next

## Input

The tracking document is whichever file the user attached or referenced when invoking this skill. If none was provided, use `docs/architecture/roadmap.md`, the repo's only tracking document (phases, slices and tickable tasks). Do not ask which document to use.

The other docs are reference, not trackers, so never pick one as the document to build from: `docs/architecture/README.md` (overview, routes, configuration, tooling), the rest of `docs/architecture/`, `docs/design-brief.md` (look, screens, components) and `docs/adr/`. Read them as the roadmap's tasks link to them.

## Required skills

Read each of these `SKILL.md` files in full **before starting work**, then follow them. Do not rely on the slash names alone.

- `.agents/skills/bmad-build/SKILL.md` — drives the overall build workflow
- `.agents/skills/component-design/SKILL.md` — component quality, tokens, prop APIs, legacy migration (find, copy, adapt, mark) and keeping `docs/CODEBASE_CONTEXT.md` current
- `.agents/skills/vercel-react-best-practices/SKILL.md` — React performance patterns
- `.agents/skills/grilling/SKILL.md` — use only when something needs to be decided (see below)
- `.agents/skills/create-specification/SKILL.md` — the behaviour specification. Read `references/automation-playwright-bdd.md` next to it, plus its "Lifecycle tags" and "When a scenario fails"; they govern the step bindings you write and how you treat scenarios.

## Instructions

1. Read the tracking document and determine what needs doing next: the first slice with unticked tasks you can build. Tasks that need the user outside the repo (accounts, devices, production checks, editor settings, Phase 0 proof-of-concept tasks) cannot be built: skip them, list them in your summary, and continue with the next buildable slice. If a later slice depends on the result of a skipped task (the roadmap's "Open decisions" table names which), follow the `grilling` skill about it instead of guessing. A slice marked "no automated tests" needs no scenario and no e2e run.
2. Find the specification. The roadmap names the critical scenarios (C1 to C5) and the slice that delivers each. Search `e2e/features/` for scenarios covering the area (typically tagged `@planned`) and list the ones this chunk delivers. Before Slice 1.3 the folder, the Playwright harness and the `e2e` scripts do not exist (creating them is a Slice 1.3 task), so earlier chunks are verified with `npm run check` alone. Scenarios define **what** the app does; the tracking document, architecture docs and ADRs define **how** (state shape, structure, component composition). If they conflict, follow the `grilling` skill. Scenarios exist only for critical functionality (`docs/architecture/testing.md`). If the chunk delivers a critical scenario that does not exist yet, stop and ask with `AskQuestion` whether to run `create-specification` first (recommend yes); never invent behaviour or write scenarios yourself. A chunk with no critical scenario (most chunks: screens, atoms, tokens, refactors) needs none; say so and continue without writing tests.
3. Do any necessary investigation (read-only) and determine whether the next steps are logical or if any changes need to be made. Read `docs/CODEBASE_CONTEXT.md` and find what legacy already implements for the chunk (`component-design`, "Finding legacy") only if they exist: this repo is greenfield, so today there is no legacy code and no context file, and Legacy Migration does not apply. Instead read the architecture docs, ADRs, `docs/design-brief.md` and `CONTEXT.md` that the roadmap tasks link to, and check the existing `src/` and `worker/` code for anything to reuse. If anything is conflicting, or if anything needs to be determined that cannot be found by exploring the repo, follow the `grilling` skill. Include the rework check from "Preferring a larger chunk to avoid rework" below.
4. Decide the chunk size. Default to something easy to review and small enough to handle in one prompt. A slice (if split up into "slices") or document does not need to be completed in full if doing so in 1 response would be too complex. The exception is when the rework check shows a larger chunk is worthwhile **and the user agrees to it**.
5. Change the chunk's scenarios from `@planned` to `@wip`. Leave `@postponed` scenarios as they are, and write no bindings for them: they wait on a later slice, phase or backlog item. The exception is a chunk that is the slice, phase or item the banner above them names: then change `@planned @postponed` to `@wip`. This tag change is the only edit you may make to a scenario; its wording and expected values are frozen unless the user approves a change.
6. Do the chosen steps in order, building base architecture or components before wiring things up. Migrate from legacy where it already implements something the chunk needs (`component-design`, "Legacy Migration"; skip when there is no legacy code). Write step bindings and actions as the UI appears, following the specification skill's Automation rules, and build the UI so the facts scenarios assert on can be read without parsing rendered text (roles and accessible names first, `data-*` attributes for facts that have no role). Iterate with `npm run e2e:wip` until the chunk's scenarios pass. Then remove `@wip` and run the full `npm run e2e`.
7. Update the tracking document, marking off completed tasks, and `docs/CODEBASE_CONTEXT.md` if it exists and the chunk changed what it describes (`component-design`, "Context Maintenance"). Update the README status line and any architecture doc the chunk made out of date (`documentation.mdc`).
8. New components need no stories, components page or tests (see "Testing alongside scenarios"); verify them by using them in the running app.
9. Avoid duplication. Reuse existing code, tokens, etc. where possible.

## Working with bmad-build

When `bmad-build` creates a spec file for a chunk that has scenarios, the feature files are the intent and the acceptance criteria. Point Intent at the feature file(s) and scenario names.

Compare the I/O & Edge-Case Matrix and acceptance criteria `bmad-build` drafted with the scenarios. Ask only about differences in behaviour a user can see or do: a case the scenarios do not state, or one they contradict. Show those to the user with `AskQuestion` and let them decide what to do with each; never adopt one silently. Cases that are unit-level detail (derived wording, rule permutations, event shape) are not differences to ask about and get no test. A scenario changes only when the user approves it, and only through `create-specification` (step 2). Once every difference is settled, remove the matrix and the acceptance criteria from the spec, since they would restate the scenarios in prose.

Keep the Code Map, Tasks and Design Notes for technical detail, and make Verification `npm run check`, then `npm run e2e:wip` and `npm run e2e` when the chunk delivers a critical scenario. Tasks name no unit tests: list only the critical scenario the chunk delivers, if any, and never a test that restates a scenario.

## Testing alongside scenarios

Only critical functionality is tested, and only with e2e scenarios (`docs/architecture/testing.md`). Do not write Vitest or RTL tests, and add no tests for components, utilities, hooks or stores. Check the chunk's feature files before writing anything, and leave out a test that would only duplicate a scenario.

A chunk without a critical scenario gets no tests: verify it with `npm run check` and by using it in the running app.

Each rule is proven once, in one scenario (`docs/architecture/testing.md#test-each-rule-once`). If a critical rule cannot be reached by a scenario, ask with `AskQuestion` before adding a unit test. Name tests for the behaviour and build fixtures from states the app can be in (`testing-standards.mdc`).

## Preferring a larger chunk to avoid rework

Small is the default, but not at the cost of repeatedly redoing the same work. Before settling on a chunk, check whether the upcoming tasks (the rest of the current slice plus the next slice in the tracking document) would keep changing the same files, components, types, store logic, tests or docs. If they would, doing them as separate small pieces means that code is edited, re-tested and re-reviewed several times, which can take longer overall than one larger piece.

Only raise this when the overlap is concrete and evidenced from the document and repo. Marginal or speculative savings are not a reason to enlarge the chunk; in that case just proceed with the small chunk without asking.

When the overlap is real:

1. Identify the specific overlap: which files/symbols/tests are revisited, by which tasks, and what the rework is (e.g. an API shape change in the first piece forcing call-site and test updates in the next two).
2. Compare the options: the small chunk (what it covers and what will need redoing later) against the larger chunk (what it covers, rough size, what rework it avoids, any added review or risk cost).
3. Present these findings to the user and ask with `AskQuestion` whether to take on the bigger piece of work. Options: the larger chunk (mark "(Recommended)" when the overlap is real), the small chunk only, and Other. If `grilling` questions are also pending, bundle this into the same `AskQuestion` call.
4. Do not start building until the user has answered. If they choose the larger chunk, proceed with it even though it exceeds the usual size limit.
5. If the user declines the larger chunk, proceed with the small chunk and do not re-ask about the same overlap for the rest of the session.
