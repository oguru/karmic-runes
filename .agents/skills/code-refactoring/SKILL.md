---
name: code-refactoring
description: Behaviour-preserving refactoring workflow - scope, safety checks, techniques and validation commands. Use when the user asks to refactor, clean up or de-duplicate code, or when a change needs a small tidy-up first.
---

# Code Refactoring

## Scope (read first)

- Refactor only what the task covers: the code you are changing and code your change directly relates to. Do not refactor out-of-scope things, even if they look untidy.
- Duplication you meet inside that scope is refactored in the same change (see `code-style.mdc`). Never create new duplication.
- Small in-scope refactors may ride along with a feature. Large or unrelated refactors are listed in the summary (ask via AskQuestion if a decision is needed), not done.
- Refactoring never changes behaviour. A behaviour change is a separate, explicit task.

## Workflow

1. **Understand current behaviour:** inputs, outputs, side effects, invariants, edge cases, dependants (Grep usages first).
2. **Check safety:** run the existing tests for the area. If the behaviour is untested, add coverage first, following `test-placement.mdc` (user-visible behaviour is a scenario that needs approval, so ask before writing one).
3. **Change in small steps:** one technique at a time, running the tests between steps.
4. **Validate** (below) and summarise.

## Techniques

- **Extract function/hook/component:** a block with a nameable purpose, or one used more than once. Place it per `code-placement.mdc`.
- **Remove duplication:** extract the shared part and parameterise the difference. Search the repo for an existing helper before writing one.
- **Replace conditional chains:** a lookup map of functions or a discriminated-union switch instead of long if/else over a type.
- **Parameter object:** group long parameter lists into a typed object.
- **Single responsibility:** split modules that mix unrelated reasons to change (persistence vs formatting vs rules).
- **Name things:** replace magic numbers with constants, rename unclear identifiers (UK English, `naming-conventions.mdc`).
- **Flatten:** early returns instead of deep nesting.

Size and parameter counts (about 20 lines, 3 parameters) are guidelines, not goals; stop when the code is clear.

## Validation

```bash
npx vitest run
npm run tsc
npm run lint
```

Run `npx vitest run --coverage` when coverage matters. Playwright scenarios (`npm run e2e`) apply when UI behaviour or e2e support code was touched.

## Summary format

- Changes made and why
- Behaviour preserved (same inputs give same outputs, side effects and errors)
- Out-of-scope duplication or debt noticed but left alone
- Test status

## Troubleshooting

- **Tests fail after a refactor:** a behaviour change slipped in. Revert that step, isolate it, retry.
- **Code still complex:** multiple responsibilities remain; extract along clearer boundaries.
- **Performance regression:** an abstraction added work on a hot path; profile before changing further.
