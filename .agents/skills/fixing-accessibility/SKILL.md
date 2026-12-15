---
name: fixing-accessibility
description: Audit and fix HTML accessibility issues including semantics, accessible names, keyboard navigation, focus management, contrast, announcements and form errors. Use when adding interactive controls, forms, dialogs, or reviewing WCAG compliance.
---

# fixing-accessibility

Fix accessibility issues.

## how to use

- `/fixing-accessibility`
  Apply these constraints to any UI work in this conversation.

- `/fixing-accessibility <file>`
  Review the file against all rules below and report:
  - violations (quote the exact line or snippet)
  - why it matters (one short sentence)
  - a concrete fix (code-level suggestion)

Do not rewrite large parts of the UI. Prefer minimal, targeted fixes.

## when to apply

Reference these guidelines when:
- adding or changing buttons, links, inputs, menus, dialogs, tabs, dropdowns
- building forms, validation, error states, helper text
- implementing keyboard shortcuts or custom interactions
- working on focus states, focus trapping, or modal behavior
- rendering icon-only controls
- adding hover-only interactions or hidden content

## rule categories by priority

| priority | category | impact |
|----------|----------|--------|
| 1 | native semantics before ARIA | critical |
| 2 | accessible names | critical |
| 3 | keyboard access | critical |
| 4 | focus and dialogs | critical |
| 5 | page structure | high |
| 6 | forms and errors | high |
| 7 | announcements | medium-high |
| 8 | contrast and states | medium |
| 9 | media and motion | low-medium |
| 10 | tool boundaries | critical |

## quick reference

### 1. native semantics before ARIA (critical)

ARIA is a fallback for what HTML cannot express. If a native element or attribute already conveys the role, state or property, add no ARIA for it.

- use button, a, input, select, textarea, details, dialog, nav, main, ul/ol, table instead of role-based hacks
- no `role="button"` on a button, `role="list"` on a ul, `role="navigation"` on a nav
- no `aria-disabled` beside `disabled`, no `aria-required` beside `required`, no `aria-checked` on a native checkbox
- if a role is used, its required aria attributes must be present
- ARIA that is still needed with native elements: `aria-label` or `aria-labelledby` when there is no visible text, `aria-describedby` for errors and hints, `aria-invalid`, `aria-expanded` and `aria-controls` on custom disclosure buttons, `aria-hidden` on decorative icons

### 2. accessible names (critical)

- every interactive control must have an accessible name
- icon-only buttons must have aria-label or aria-labelledby
- every input, select, and textarea must be labeled
- links must have meaningful text (no "click here")
- decorative icons must be aria-hidden

### 3. keyboard access (critical)

- do not use div or span as buttons without full keyboard support
- all interactive elements must be reachable by Tab
- focus must be visible for keyboard users
- do not use tabindex greater than 0
- Escape must close dialogs or overlays when applicable

### 4. focus and dialogs (critical)

- prefer the native `<dialog>` (opened with `showModal()`) over a custom modal; it traps focus and handles Escape
- custom modals must trap focus while open
- restore focus to the trigger on close
- set initial focus inside dialogs
- opening a dialog should not scroll the page unexpectedly

### 5. page structure (high)

- use landmarks (header, nav, main, footer); one main per page
- provide a skip link to main content when there is repeated navigation
- one h1 per page; do not skip heading levels
- lists must use ul or ol with li
- tables must use th for headers when applicable

### 6. forms and errors (high)

- link errors and helper text to fields using aria-describedby
- required fields use the native `required` attribute (which announces them) and a visible indication
- invalid fields must set aria-invalid
- disabled submit actions must explain why

### 7. announcements (medium-high)

- status messages use `role="status"` (polite) and critical errors use `role="alert"`; these imply a live region, so do not add aria-live as well
- loading states should use aria-busy or status text
- toasts must not be the only way to convey critical information

### 8. contrast and states (medium)

- text contrast at least 4.5:1 (3:1 for large text, icons and control borders)
- hover-only interactions must have keyboard equivalents
- disabled states must not rely on colour alone
- do not remove focus outlines without a visible replacement
- use the project's design tokens for colours; never hardcode values to satisfy contrast

### 9. media and motion (low-medium)

- images must have correct alt text (meaningful or empty)
- videos with speech should provide captions when relevant
- respect prefers-reduced-motion for non-essential motion
- avoid autoplaying media with sound

### 10. tool boundaries (critical)

- prefer minimal changes, do not refactor unrelated code
- do not add aria when native semantics already solve the problem
- do not migrate UI libraries unless requested

## common fixes

```html
<!-- icon-only button: add aria-label -->
<!-- before --> <button><svg>...</svg></button>
<!-- after -->  <button aria-label="Close"><svg aria-hidden="true">...</svg></button>

<!-- div as button: use native element -->
<!-- before --> <div onclick="save()">Save</div>
<!-- after -->  <button onclick="save()">Save</button>

<!-- redundant aria beside native semantics: remove it -->
<!-- before --> <input required aria-required="true" /> <button disabled aria-disabled="true">Save</button>
<!-- after -->  <input required /> <button disabled>Save</button>

<!-- form error: link with aria-describedby -->
<!-- before --> <input id="email" /> <span>Invalid email</span>
<!-- after -->  <input id="email" aria-describedby="email-err" aria-invalid="true" /> <span id="email-err">Invalid email</span>
```

## review guidance

- fix critical issues first (semantics, names, keyboard, focus, tool boundaries)
- prefer native HTML before adding aria
- quote the exact snippet, state the failure, propose a small fix
- for complex widgets (menu, dialog, combobox), prefer established accessible primitives over custom behavior
