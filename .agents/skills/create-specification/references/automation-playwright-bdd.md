# Automation with playwright-bdd

Read when automating scenarios (step 6 of the workflow). Directory names (steps, actions, seeding), file names and commands come from the project context. If the repo uses a different runner, replace this file; `SKILL.md` does not depend on it.

## Layout

```
<features root>/<area>/*.feature   specs (the living documentation)
<steps dir>/*.ts                   thin step definitions, global to every feature
<fixtures file>                    the single Given/When/Then export (add custom fixtures here)
<parameter types file>             {persona} and closed-list types
<actions dir>/<area>.ts            reusable UI actions and assertions
<persona registry>/                 Persona type, one file per persona, registry
<seeding dir>/                     the one module that establishes state (created at first need)
```

## Steps and actions

- Steps are global: any feature can use any step. Parameterise or extend an existing step instead of adding a near-duplicate (one phrasing, one step).
- Quote a value only when it is a name or free text the persona types or picks (`{string}`: entity names, notes, search terms). Leave numbers (`{int}`) and words from a closed list (types, statuses) bare, and give each list a custom parameter type in the parameter types file with its regexp built from the app's constant (the shared constants location in the project context), not a retyped list.
- A step is a one-liner calling an action. Locators, clicks, waits and assertions live in the actions directory as plain async functions taking `Page` and parameters, so any step file and the seeding module can import them (for example `openQuickApplyPanel(page)`). Never call a step from a step; call the shared action.
- Actions absorb viewport differences (for example `goToPage` opens the mobile menu when collapsed) so scenarios stay viewport-agnostic.
- Actions take domain values (names, amounts, event descriptions, sort choices) and own how the UI shows them: locators, rendered strings, and reading a row or summary back into facts. Every piece of UI wording a test depends on lives in the actions directory, and each interaction is written once as one action, so a copy change or a flow change (an extra confirmation, a new step) is one edit there, not in features or steps.
- Every step phrased with `{persona}` must declare its parameter (`_persona: Persona` when unused) or generation fails the arity check.
- Follow the code conventions in the project context.

## Input modality

Input modality is part of what the persona does, so it is stated on the action, never as a `Given` trait unless we are testing an outcome of using the keyboard. When the requirement is that something works with the keyboard alone, the step ends `using the keyboard` (`When Pat Shopper removes "Tea" from the basket using the keyboard`); every step of a journey that must go by keyboard says so, `Given`s included. Without the suffix the persona uses a pointer. `modality` is a custom parameter type in the parameter types file: it matches an optional trailing ` using the keyboard` or ` using touch` and yields `pointer` (suffix absent), `keyboard` or `touch`. If the repo has none, add it there; supporting another modality means adding its suffix in that one place. A step supports it by ending in `{modality}` (no space before it; the suffix carries the leading space) and passing the value to its action, which owns the keys and focus handling (the input-modality files in the project context). That keeps one step per action. Name the modality, never a key or a widget.

Touch is the second modality, for behaviour that depends on a touch screen: the step ends `using touch`, which `modality` yields as `touch`, and the action taps (`locator.tap()`) instead of clicking, which also sends the touch events that hover and focus handlers see. `tap()` throws in a context without touch support, so tag every scenario that uses it with the project's touch tag (`@touch`) and exclude that tag with `grepInvert` on each Playwright project that has no touch (`hasTouch`, as the iPhone and iPad device presets set). Touch is an input device, not a viewport: do not infer it from the width, and keep layout-only differences in the actions. When a step must work on every project and the app merely asks for an extra step on a touch device (a confirmation), the action may check the device (`matchMedia("(pointer: coarse)")`) and absorb it; use `using touch` only when the scenario asserts the touch behaviour itself. Pointer actions never call `click()`, `hover()` or `check()` directly: they go through the project's pointer helpers (the input-modality files in the project context), which tap on a touch project and click or hover otherwise, so a touch project never runs a mouse interaction a finger cannot do. The mirror case is behaviour only a mouse can show (pointing at a control for its hint, which a tap does not do): tag the scenario with the project's hover tag and exclude it on the touch projects.

## Locating and asserting

- Locate by role and accessible name first. Use a test id or a value-less `data-*` marker (`data-order-history-entry=""`) only for what has no role (log rows, custom widgets). Never select by CSS class, DOM structure or position (`nth`).
- Never expose a domain value (counts, indices, event types, targets, amounts) as a `data-*` attribute or any other test-only DOM attribute. The production DOM is readable by every client, so a raw value in an attribute bypasses whatever the component deliberately shows or hides, and will leak in any audience-specific view. Read facts from roles, accessible names and the visible text; the action layer owns parsing that text, so a reword is one edit there.
- If an element has no accessible handle, say so; fixing the accessible name or adding a value-less marker is usually right but is an app change, so ask first.
- Where a control's label is a constant in the app, import it instead of retyping the string, so a rename changes the app and the tests together. Never use this to assert derived content (that would be circular).
- Use web-first assertions (`expect(locator)...`) and Playwright's auto-waiting; never fixed sleeps.

## Personas and seeding

- Register each persona in the persona registry (one file per persona, plus the registry; the location is in the project context, see "Personas" in `SKILL.md`). Add a persona only as `SKILL.md` allows.
- Variations such as no records, N records, records without children, or different user types are parameterised `Given` steps backed by typed builders in the test support code. Build only what a scenario needs now and extend as new scenarios demand.
- State setup goes through one seeding module so a single place knows how state is established. When state persistence changes, change that module's internals (Playwright `addInitScript` or storage state for localStorage/IndexedDB, file upload for import, emulator or `page.route` for a backend); features and steps stay unchanged. `When` and `Then` always use the real UI. The project context records how seeding works today.
- The first scenario with two personas at once needs a browser context per persona via a fixture; do not share one `page`.
