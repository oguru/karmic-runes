---
name: create-specification
description: Specify, change or review product behaviour as Gherkin scenarios (specification by example) that run as Playwright e2e tests through playwright-bdd. Invoke explicitly when the user wants behaviour specified or changed through feature files. The feature files are the living documentation; never write separate spec documents.
disable-model-invocation: true
---

# Specification by Example

The `.feature` files are the executable specification and the single source of truth for what the product does. The user reviews scenarios and a green run, not code. Do not also write prose Markdown specs, stories or requirements restating the same behaviour; they would drift from the scenarios. Technical design documents and ADRs still have a place: they record how, the scenarios record what.

This skill covers specifying behaviour and automating it against behaviour that already exists. Building unbuilt functionality is the job of the project's build workflow (see "Linked workflows" in the project context), working from the written scenarios.

## Project context

Everything specific to the repo (paths, commands, glossary, personas, linked workflows) lives in `project-context.md` next to this file. This file and `references/automation-playwright-bdd.md` are generic and portable: copy them to another repo without `project-context.md`.

Read `project-context.md` first, every time. In this skill, "the project context" means that file, and names such as "the features root" or "the actions directory" are its entries.

If `project-context.md` is missing, or still contains `TODO` markers, run the setup before anything else:

1. Inspect the repo for the answers: `package.json` scripts and dependencies (`playwright-bdd`, `@playwright/test`, the unit-test framework), the Playwright config (`defineBddConfig` features and steps globs, projects, tag filter), existing `e2e/` folders, a glossary (`CONTEXT.md`, `GLOSSARY.md`, `docs/`), documentation folders, and other skills or rules the repo has. Find the personas too (see "Personas").
2. Write `project-context.md` with the sections below, filled with what you found. Where something does not exist yet, record the path it should have.
3. Ask the user about whatever you cannot determine using the environment's native tool for asking structured questions, if available (e.g. AskQuestion, AskUserQuestion, or request_user_input). Do not guess commands or paths. If no personas exist, ask which user roles the product has (see "Personas"); never invent them.
4. If `playwright-bdd` is not installed or configured, say so and ask whether to set it up. Never install or configure tooling silently.
5. Tell the user what was written, then continue with the request.

Sections of `project-context.md`:

| Section | Holds |
|----|-----|
| Product | Product name, glossary file (domain terms to use exactly), design brief if any |
| Specification | Features root, file naming convention, spelling (for example UK English), default tags |
| Source documents | Folders and file patterns that may already describe an area (architecture notes, ADRs, breakdowns, backlogs, generated specs) |
| Commands | List existing steps, run automated scenarios, run `@wip`, lint, type-check (with known errors to ignore), the projects or viewports that must pass |
| Test layout | Steps directory, actions directory, seeding directory, parameter types file, fixtures file, input-modality files, where shared constants live |
| Personas | Where personas are defined and the naming convention for new ones; never the list itself |
| Seeding | How state is established today, repo facts about starting state, and what is expected to change |
| Linked workflows | The build workflow, the questioning skill (or the fallback), the unit-test guidance for what scenarios do not cover |
| Conventions and environment | Code conventions for e2e code, environment notes (sandbox, browsers) |
| Examples | Optional. Only what steers the agent towards this repo's way of doing things beyond the generic rules: a reference feature, house phrasings, vocabulary the user has asked for. Keep it to a handful of lines; leave it out if there is nothing the user wants to steer. |

## When to use

Use for anything a user can see or do: new functionality, changed behaviour, and bug fixes with a visible symptom (write the scenario that reproduces the bug first). Skip pure refactors and styling-only changes. If unsure, ask.

The user should be able to read a rule once, in its feature file, and know every case it covers. Put every case that matters in the scenario's `Examples` or data table: one row per distinct case (each equivalence class and boundary), not one per raw combination, and with no cap on rows. Scenarios are the tests for the behaviour they state: do not re-list the same cases in unit tests or write component tests that assert the same thing. Two things stay out of feature files, and unit tests cover them instead: exact wording derived from data (summaries, headings, per-line text; see "Derived wording") and pure calculation logic with many permutations (multipliers, rule resolution, ordering, validation). The feature keeps one scenario per outcome a persona can observe. Unit and component tests cover only what scenarios do not (see the unit-test guidance in "Linked workflows"), including derived wording and widget mechanics such as dismissal by Esc or backdrop, focus and keyboard handling. A scenario may state that a journey works with the keyboard alone (`Given Pat Shopper uses only the keyboard`), but never names keys.

## Workflow

1. **Locate.** Find the existing feature and `Rule:` for the area and update it in place; create a `.feature` file only for a new capability, under `<features root>/<app-area>/<capability>.feature` (kebab-case unless the project context says otherwise). Read the glossary and use its terms exactly. Run the list-steps command to see existing steps and find the registered personas (see "Personas").
2. **Gather existing documentation.** Look for documents that already describe the area (the source documents in the project context, and anything the user attached). Convert their behavioural statements (rules, journeys, happy and unhappy paths, limits, edge cases) into scenarios. Technical design (state shape, file layout, component composition) stays in the docs. Documents describe intent; if one disagrees with the code or the running app, or contradicts another document, resolve which is right with the questioning skill (in the same batch as step 3) instead of choosing. Behaviour the app does not yet have is still specified, as `@planned`.
3. **Draft.** Write scenarios per "Writing scenarios". Anything you cannot derive from the request, the documents, the code or the running app (starting state, limits, defaults, messages, outcomes) is not yours to invent. Collect every such gap, plus any contradictions from step 2, and resolve them with the questioning skill (a single `AskQuestion` with a recommendation is enough when only one decision is open). If the user defers, put `# OPEN QUESTION: ...` above the `Rule:` and list it in the report.
4. **Check** before writing the file:
   - step order, allowed keywords and one phrasing per action hold in every scenario (see "Writing scenarios"), including each `Background` and `Examples` row
   - every scenario has a concrete, observable `Then`
   - every step changes what the scenario shows (cut the rest)
   - each `Then` asserts only the item or collection the scenario is about, order is stated once or not at all, no widget or interaction mechanic is named, and every confirmation has its proceed, decline and cannot-proceed cases
   - no scenario quotes text the UI renders (summaries, headings, badge or label wording, arrows and other glyphs); events and options are named by what they are (see "Assert facts, not rendered text")
   - each rule has the happy path plus its relevant negative and boundary cases
   - no undefined `<placeholders>`; wording matches the glossary and existing steps
   - preservation: walk the user's request and every source document claim by claim; each behavioural claim is in a scenario, explicitly deferred, or flagged as contradictory
5. **Write the file.** Write the scenarios straight to their `.feature` file (update in place or create it), tagging every scenario that has no automation `@planned`. Do not paste the feature into the chat: the user reviews the file and asks for changes in another prompt. Write no steps, actions or app code in this pass.
6. **Automate** only when the user asks for it (or the build workflow builds the behaviour), and only where the behaviour already exists (locators and bindings cannot be verified against a UI that is not built). Read `references/automation-playwright-bdd.md` and reuse first. Keep new or changed bindings to what the scenarios need. The rest stay `@planned` (see "Lifecycle tags"). Never write bindings or actions for a `@postponed` scenario unless the user names it: it waits on behaviour that is not built.
7. **Verify** automated scenarios with the project's commands: the full automated run must pass on every project or viewport listed (a capability-tagged scenario only on the projects that run it), plus lint and type-check (ignoring the known errors the project context lists).
8. **Report** briefly, linking the file: scenarios added or changed; the decisions made and why; step bindings the scenarios will need (new, changed and reused); open questions; what is covered by unit tests instead; document sections now fully covered by scenarios (the user decides whether to trim them; never edit or delete documents without asking). End with the report, not a question.

## Writing scenarios

- `Feature:` with a one or two line description (add what is deliberately out of scope when not obvious). Group scenarios under `Rule: <business rule>`. Name scenarios by business outcome.
- Steps sit on separate indented lines, never bullets. Aim for 3–7 steps. Use only the keywords `Given`, `When`, `Then` and `And`; never `But` or `*`.
- Strict step order, in every scenario: `Given` establishes relevant state (then any `And`s) → exactly one `When`, the action or event under test → `Then` asserts observable results (then any `And`s).
  - Nothing follows the `When` except `Then`: never an `And` directly under it, and never a second `When`. Any other action the scenario needs is a `Given` using that action's one phrasing (see below), so it reads as setup.
  - Never go from `Then` back to `When`. If the rule has several moments to check (before and after, first press and second press), write one scenario per `When`, not a When/Then/When/Then chain.
  - Every scenario has a `When`, and it is something the persona does, in a verb that survives a redesign (`selects`, `applies`, `ends`, `confirms`, `goes to`). If the only thing to check is a state that already exists, find the real action that exposes it instead of adding a no-op `When`. Never use a perception or state verb (`views`, `sees`, `is on`) for the `When` when it already names the result, so the `Then` can only repeat it. `views` is allowed when it only reveals something that stays hidden until the persona looks (a preview), and the `Then` asserts facts read from what was revealed.
- One phrasing per persona action, used under `Given` or `When` alike: `Given Pat Shopper checks out` and `When Pat Shopper checks out` are the same step. Step matching ignores keywords (`matchKeywords` is off), so a differently worded `Given` twin (`has checked out`) would need a second, near-duplicate binding. The shared wording is the `When`'s action form (present tense). `Given` steps that only describe state and are never a `When` may read as state (`has opened the shop`, `is preparing an order with:`).
- Name where the persona is and what they work with using product terms (glossary, design brief): pages (`the "Orders" page`) and domain objects (the order history, the basket, an invoice). Never name widgets or interaction mechanics (dialog, modal, panel, tab, strip, button, link, click, press, Esc, backdrop, open or closed), so anyone can read or write a scenario and the UI can be redesigned without the scenario changing. Say what the persona does or what is true (`is asked to confirm clearing the order history`, `confirms the order`, `goes to the "Orders" page`); the action layer decides which control that is. The one mechanic a step may name is the input modality, as `using the keyboard` or `using touch` (see the automation reference). Test: would a redesign that keeps the behaviour force this wording to change? Use one phrasing per concept across features so a step stays bindable without guessing.
- Be declarative: describe the persona's intent and the outcome, not clicks, selectors, routes or setup. Test: would the wording change if the implementation changed? If so, rewrite it. Include a limit or ordering only when it is the requirement.
- Assert facts, not rendered text. A `Then` states what is true (what was recorded, for whom, how much, before and after, how many, which state), never the strings, glyphs, punctuation, badge or label wording, icons or layout the UI uses to show it. Test: if the copy were reworded or the layout redesigned, would a scenario line have to change? If so, rewrite it; only the action layer should change.
  - Name events and other rendered items by what they are (type, entities, effect, amount) or by position (`the newest order history entry`), never by the text shown for them. Use one description form per type of item and reuse it in every feature.
  - State a status as a fact (`is overdue`, `is removed`), never by how it looks (colour, icon, strikethrough). A status the app shows by colour alone is an accessibility defect to raise, not something to assert.
  - Table headers are domain facts (`item`, `stock before`), and cells hold values, not rendered strings. Name a control's choices in domain terms (`by date, newest first`), not by its label.
  - Exact wording is never specified in a feature (see "Derived wording"). Refer to derived text by meaning, never by its string, so a rewording changes no scenario. Quote UI text only for a name the persona uses to reach something (a page or named feature, such as `the "Orders" page` or `Clear All`).
- Use concrete, synthetic examples with explicit expected results.
- Put structured input and expected output in pipe-delimited data tables under the step, with headers and one row per item. Choose data that can expose the rule: unsorted input for ordering, mixed included and excluded records for filtering, enough records to cross an agreed limit.
- Assert only what the scenario is about. When the action adds or changes one item in a collection (a log, a list, a roster), assert that item (`the newest order history entry reads "Order 1002"`), not the whole collection and not the items that were already there. Assert the whole collection only when the collection is the subject (search or filter results, sorting, retention limits), and then use a count or the specific items that prove the rule. To show nothing was added or removed, assert the count or the newest item rather than re-listing everything.
- A `Then` that says nothing happened (`no invoice is shown`) also passes when the `When` is broken or never ran, so show the same `When` working elsewhere: pair it with a scenario or `Examples` row that differs only in the condition under test and ends in a positive `Then`. For example, selecting a cancelled order's name shows no invoice, and selecting a completed order's name in the same entry shows its invoice.
- State order once, or not at all. A table's row order is the order; never also label the step (`lists, newest first:` over a table). If order is not the subject (search and filter results, for example), do not assert it: it has its own scenarios, and incidental order only makes scenarios brittle. When order is the subject, state the sort or direction in the `Given`/`When` that sets it and assert the order with the table; otherwise rely on the default. Name the sort in domain terms (`by date, newest first`), not by the label on the control; the action maps it.
- A confirmation or prompt gets all of its behaviour specified, each case as its own scenario: when it appears and what it tells the persona; what confirming does; that declining it changes nothing; and the degenerate case where proceeding is impossible (for example nothing valid to proceed with). The ways to dismiss it (cancel or close button, Esc, backdrop) are widget mechanics: they are component tests, not scenarios, and no `Examples` row names one. Confirm each claim against the requirement or the code before writing it: do not say a prompt "offers only Close" if a disabled Confirm is also shown.
- Same rule with different values: `Scenario Outline:` with `<parameter>` placeholders and an `Examples:` table defining every parameter; the outline runs once per row, and each row is an independent case. List every case that matters (see "When to use"). Data tables describe a collection within one case and do not replace `Examples`. A plain `Scenario` has no placeholders.
- Every `Examples` row must produce a unique test title, or Playwright refuses to load the whole feature file: the `<parameter>`s in the outline's title must differ between every pair of rows, so name more of them or put a `# title-format: ...` comment above `Examples:` listing the columns that differ (see `entities-adding.feature`).
- Keep scenarios independent. `Background` is only for short `Given`/`And` preconditions shared by every scenario in the file, never an earlier workflow with `When`/`Then`.
- Use the spelling the project context specifies. Never assume the starting state; confirm it by running the scenario (for example, a page that seeds demo data is never empty).
- Existing feature files show vocabulary and available steps, not a quality template. Scenario text is not proof of automation: it is only done when the automated run executes it.

```gherkin
# Imperative: breaks whenever the UI changes
When I click the "Orders" link in the header
# Declarative: states intent
When Pat Shopper goes to the "Orders" page
```

```gherkin
# Wrong: The When names the result, so the Then repeats it
When Pat Shopper views the invoice for "Order 1001"
Then Pat Shopper is viewing the invoice for "Order 1001"
# Right: The When is the act, the Then is what the app shows
When Pat Shopper selects "Order 1001" in the order history
Then the invoice for "Order 1001" is shown
# Also right: views only reveals the preview, the Then asserts facts read from it
When Pat Shopper views "Order 1001" in the order history
Then the order preview shows that "Order 1001" is overdue
```

```gherkin
# Wrong: And under the When, a second When, When after a Then, and a But
When Pat Shopper places an order
And Pat Shopper ends the session
Then the order history has 1 order
When Pat Shopper ends the session
But the basket is not empty
# Right: one scenario, one When
Given Pat Shopper places an order
When Pat Shopper ends the session
Then the order history has 1 order
And the basket is empty
```

```gherkin
# Brittle: quotes the rendered summary, its wording and its glyphs
Then the newest order history entry reads "Refunded Tea: £12.00, balance £60.00 → £48.00"
# Behavioural: asserts what was recorded; only the action layer knows how the history shows it
Then the newest order history entry records a refund of 12.00 for "Tea"
And the newest order history entry records these outcomes:
  | item | refund | balance before | balance after |
  | Tea  | 12.00  | 60.00          | 48.00         |
```

## Derived wording

Text a pure function derives from data (summaries, headings, per-line text) is not specified in features. It is copy: a redesign or a reword must not touch a scenario.

- Scenarios assert the facts the text conveys, including which facts an item shows and which it omits (`the opened entry shows no balance change for "Tea"`, a status such as `overdue` in a table cell). They never repeat the string.
- The exact strings live only in the unit tests of the function that derives them, and the same cases never appear in a scenario as well. Pure calculation logic with many permutations (multipliers, rule resolution, ordering, validation) is covered the same way.
- If the text is only reachable through a store action or component, ask whether to extract a pure function (an app change); otherwise a component test covers the wording.
- Covering the wording in unit tests does not replace the scenario for the behaviour that produces the event; that scenario still asserts the facts.
- Where a fact can be read only by parsing the rendered text, the action layer parses it (see the automation reference); do not quote the text in the scenario to reach it, and never expose the fact as a `data-*` attribute.
- Search is the one exception: a search term is something the persona types, so a scenario may use a word the text happens to contain. Say so in the feature description, because rewording the text may then change that row.

## Personas

- Every scenario names an actor from the persona registry. The `{persona}` parameter type throws on unknown names; register a persona instead of working around it.
- The registered personas are never copied into the project context, so they cannot go stale. Find them in the code each time: follow the `{persona}` parameter type (its `defineParameterType` call imports the registry), or search for a `Persona` type or the personas named in existing features. The project context records the location as a hint and the naming convention. If the recorded location no longer exists, rescan and update the location, not a list.
- If the repo has no personas, ask the user which roles use the product (with a recommended default drawn from the glossary or docs), then create them following the naming convention (asking for one if none is recorded) and record the convention in the project context.
- Add a persona only when a requirement needs it and 2+ scenarios reuse it (a new role or a standing configuration). Do not create one per situation ("Pat with 3 orders").
- A situation is a persona plus `Given` steps that carry the essential data in the scenario, for example `Given Pat Shopper has an order "Weekly Shop" with 3 items`. That wording illustrates the style; the step must exist or be created through the workflow.
- Essential data stays visible: any value an assertion depends on (counts, names, amounts) appears in the step text, a data table or `Examples`. Incidental data the UI merely needs gets domain defaults in the automation, never in feature text. Never rely on a hidden default for an asserted value.
- How personas, builders and seeding are implemented is in the automation reference.

## Lifecycle tags

- Untagged: must pass; runs in the automated run.
- `@planned`: specified but not built or automated yet. The scenarios count as agreed unless the user asks for changes. Excluded from every run; missing steps are allowed. Whoever builds the feature changes it to `@wip`.
- `@wip`: being built now. Excluded from the automated run; run with the project's `@wip` command. Remove it when green.
- `@postponed`: agreed, but deferred to a later stage of delivery than the rest of its file (a later release, milestone or iteration). Always written as `@planned @postponed` on one tag line, on the `Rule:` when the whole Rule moved (the line directly above it), and grouped at the end of the file under a comment banner naming where it went. The build workflow leaves it alone, so it stays `@planned` even when the rest of the file is built, until the build that delivers what the banner names removes `@postponed` along with `@planned`. A scenario that waits on behaviour a later slice or phase delivers (an undo engine, a log filter) is `@postponed` rather than plain `@planned`, so no `# Needs` comment has to be read to know it is not for the current build.
- Capability tags (for example `@touch`): the scenario depends on an input device that only some of the project's Playwright projects have. A narrow viewport is not a touch screen, so a difference that only follows the viewport stays in the action layer, but behaviour that depends on touch input (an extra confirmation on a touch screen, no hover hints) is worded `using touch` and tagged. The project context lists the tags and which projects run each; the others exclude it, so the scenario must pass wherever it runs.
- Others: `@smoke` and area tags as useful. Built-in `@skip`, `@fixme` and `@only` exist; never leave `@only` in.

## When a scenario fails

The app, the automation or the spec is wrong; work out which. Fix the app or the automation. Never change scenario wording or expected values, or loosen or delete an assertion, to get green without the user's approval. If a scenario shows the spec describes behaviour that does not exist, report it and ask (the answer may be `@planned`). A scenario whose `Then` never really checked anything is not green.
