---
name: component-design
description: >-
  Guide component development as part of a scalable design system. Enforces
  design token usage, prop API quality, composition patterns, and refactor
  strategy, and holds the legacy migration rules (find, copy, adapt, mark) and
  the upkeep of the codebase context file. Use when reviewing, updating, or
  building React components, when migrating code from `*/legacy/`, or when the
  user mentions design system, component quality, tokens, or reusability.
---

# Component Design System

When reviewing, updating, or building components, follow these rules in
addition to existing workspace and code-style rules.

## Design Tokens & CSS Architecture

Tokens live in `src/styles/tokens.css`. **Read that file before proposing new
tokens or questioning existing values.**

### Rules

- Replace hardcoded values with tokens when a matching token exists.
- Do not create tokens for genuinely one-off values — those belong in the
  component's CSS module.
- When a new token **is** warranted (value reused across 2+ components, or
  fills a gap in the scale), propose it with a rationale.
- Component-specific values belong in CSS modules, not `tokens.css`.
- Use the `--size-*` scale for all spacing and sizing; do not invent custom
  pixel values that already map to a scale step.

## Reusability

- Build every component so it **can** be reused, but do not create a component
  for one off cases that will not likely have more use cases in the future.
- Extract shared UI patterns into primitives when the same structure appears
  in two or more places (or is likely to).

## Component API Quality

- Keep props minimal, clear, and future-proof.
- Do not leak implementation details through the prop interface.
- Provide sensible defaults for optional props.
- Support composition only when it will not introduce duplication — accept `children` or slot props rather than embedding fixed content.
- Ensure semantic HTML and keyboard navigation; add ARIA only where native semantics do not already cover it.
  (Defer to the `fixing-accessibility` skill for detailed audits.)

## Legacy Migration (copy, do not import)

Legacy code under `src/**/legacy/` is a **behavioural reference**, not an import source.
New code must **never** import from `*/legacy/` paths. It holds domain rules and edge cases the
new app must still honour, but the redesign deliberately changes some of it: it shows how things
worked, not what is wanted.

### Finding legacy

Before writing logic, a model or a screen from scratch, check whether legacy already has it:

1. Read `docs/architecture/legacy-migration.md`: where each legacy file migrates, and whether it
   is copied, refactored, or discarded and rebuilt.
2. Search the matching `*/legacy/` folder, and its tests under `src/tests/**/legacy/`, which list
   the cases the old behaviour was held to.
3. Logic, models and constants are copied and adapted. UI (components and styles) is only a
   behavioural reference (field layout, validation, edge cases): rebuild it from design-system
   atoms and molecules, CSS modules and tokens rather than copying markup or CSS.

### Copying

When legacy already implements something you need:

1. **Copy** the file or section into the new canonical location (`src/utils/`, `src/models/`,
   `src/constants/`, etc.).
2. **Adapt** to current architecture: new models, stores, design-system atoms/molecules,
   CSS modules, UK English identifiers, no legacy store coupling.
3. **Do not** leave a re-export or thin wrapper that points at legacy.

### `@legacy-migrated` comments

Use a **searchable prefix** so migrated blocks can be found and removed later.

**Intact copy** (file or section unchanged except path/imports/file or code naming):

```typescript
// @legacy-migrated from src/utils/legacy/combat.ts — intact
```

Place at the **top of the file** for a full intact copy, or **immediately above** the
copied function/block for a partial intact section.

**Adapted copy** (substantial edits — different structure, renamed types, split logic):

```typescript
// @legacy-migrated from src/utils/legacy/dice.ts — adapted
// Changes: rollDamage takes DiceExpression instead of separate params. Omitted: isHitAtAc, rollAttack (Phase 2).
// Review: low — dice logic unchanged.
```

Add **two follow-up lines** after adapted markers:

1. **Changes** — what differs from legacy (API shape, omitted functions, new types, split/merge). Be specific but succinct.
2. **Review** — `low` | `medium` | `high`, plus a short reason:
   - **low** — logic unchanged or trivial API reshape; tests cover it; spot-check optional
   - **medium** — structural changes or partial port; skim the diff
   - **high** — substantial logic rewrite; review carefully

Use `intact` only when the only edits are path/imports — still add `Review: low`.

One file-level comment block is enough. Do **not** mark every alternating kept/changed line.

### Maintaining existing `@legacy-migrated` comments

When editing a file that already has a `@legacy-migrated` comment, **update the comment** if your
change affects what it documents. Do not leave stale migration notes.

- Re-read the **Changes** line before finishing — remove or revise anything that is no longer true
  (e.g. "Omitted: `rollAttack`" when `rollAttack` is now imported or ported).
- Keep still-relevant caveats (behavioural differences, deferred scope, review level) even when
  updating other lines.
- If a follow-up edit makes the block substantially wrong, refresh **Changes** and **Review** to
  match the current file; bump **Review** when logic or coverage meaningfully changed.
- Remove the entire comment only when legacy is no longer the source of truth **and** nothing in
  the block helps future readers (e.g. legacy file deleted, port complete, no remaining caveats).
- Do not add new `@legacy-migrated` markers to code that was not migrated from legacy in this task
  unless you are performing a migration.

### Agent reporting

After migrating from legacy, **report back** in the task summary:

| Report | When |
|--------|------|
| `intact` + source path | Whole file or section copied with no logic changes |
| `adapted` + source path + brief note | Heavy edits; list what changed (models, store, UI) |
| `new` | No meaningful legacy source |

If migration was `adapted` and line-by-line comments would be noisy, rely on the
file-level `@legacy-migrated … adapted` comment and the report — not per-line markers.

### Migrated tests

Apply `test-placement.mdc` to legacy tests: a legacy component test that asserts what a user sees
or does is not ported to RTL. If no scenario covers it, its cases are input to
`create-specification` (ask first) and the legacy test stays as the reference.

**Colocate tests with the new canonical module** (e.g. `src/utils/dice/roll.test.ts`
beside `src/utils/dice/roll.ts`), not under `src/tests/`.

Mark migrated test files at the top with the same `@legacy-migrated` prefix:

```typescript
// @legacy-migrated from src/tests/utils/dice.test.ts — adapted
// Covers roll.ts only; attack resolution tests remain on legacy dice.test.ts (Phase 2).
// Review: low — ported assertions, no new behaviour.
```

Use `adapted` when assertions, imports, or coverage scope changed; use `intact` when
the suite is a straight port with only import path updates. Apply the same
**Changes** + **Review** lines as source files.

**Legacy reference tests** (still exercising `*/legacy/` source) belong under a
`legacy/` subfolder mirroring the source layout (e.g. `src/tests/utils/legacy/dice.test.ts`
for `src/utils/legacy/dice.ts`). Mark them:

```typescript
// @legacy-test — behavioural reference for legacy source; canonical migrated coverage lives beside new modules
```

Do not delete legacy reference tests until the legacy source file is removed.

## Refactor Strategy

When reviewing an existing component, consider:

| Signal | Action |
|---|---|
| Poorly structured | Propose a refactor with reasoning |
| Too specific / tightly coupled | Generalise the API |
| Shared pattern across 2+ components | Extract a shared primitive |
| Doing too much (multiple responsibilities) | Split into smaller parts |
| Hardcoded values that match tokens | Replace with tokens |

## Codebase Context

Before reviewing, updating, or building a component:

1. Read `docs/CODEBASE_CONTEXT.md` if it exists.
2. Use it to understand the current architecture, component relationships,
   domain concepts, state flow, and known constraints.
3. Treat the actual code as authoritative if the context file conflicts with
   the implementation.
4. Check relevant architecture/design/phase documents when the task involves
   requirements, intended behaviour, or planned architecture (start at
   docs/architecture/README.md, which indexes the per-concern architecture docs,
   plus docs/design-brief.md and docs/phase-*-breakdown.md). Agreed behaviour lives/to live (wip) in
   the scenarios under `e2e/features/` (see `create-specification`).
5. If the context file is materially stale, update it after completing the
   implementation.

The context file describes **current implementation**.
Architecture/phase/design documents describe **intent, requirements, and planned
behaviour**.

When they disagree, determine whether:
- the code is wrong and should change,
- the documentation is stale,
- or the implementation is intentionally transitional.

Do not silently assume which is correct.

## Review Checklist

For each component touched, note:

- **Status**: keep / update / rebuild / create new / migrate from legacy
- **Reasoning**: why that status
- **Legacy migration**: source path, `intact` vs `adapted`, `@legacy-migrated` comment placed (if applicable)
- **Token compliance**: any hardcoded values replaced or new tokens proposed
- **Reusability notes**: composition points, generalisation opportunities
- **Documentation**: whether relevant information exists in the architecture,
  design brief, backlog, or codebase context.
- **Context impact**: whether the work changed architecture, component
  relationships, state flow, domain concepts, design-system patterns, or other
  information represented in `docs/CODEBASE_CONTEXT.md`.

## Context Maintenance

After completing work, determine whether `docs/CODEBASE_CONTEXT.md` is now
stale.

Update it when the work changes any of the following:

- architecture or module boundaries
- important component relationships
- state ownership or data flow
- domain models or concepts
- significant reusable patterns
- design-system architecture
- persistence/data access
- important implementation decisions
- important constraints or gotchas
- documented inconsistencies

Do not update it for routine implementation changes that do not alter the
architectural picture.

When updating it, describe the **resulting implementation**, not the development
process or a list of changes made.

Never add planned functionality to the context file merely because it was
discussed during the task.

Use the `AskQuestion` tool when anything is unclear or more context is needed.
Do not produce one-off hacks, workarounds, or components with no reuse path.
