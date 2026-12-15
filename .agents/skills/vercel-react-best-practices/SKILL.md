---
name: vercel-react-best-practices
description: React performance and correctness patterns for this Vite + React 19 app (React Compiler enabled, Zustand stores). Covers re-render and effect pitfalls, rendering, code splitting and JavaScript hot paths. Use when writing, reviewing or refactoring React components and hooks.
license: MIT
metadata:
  author: vercel
  version: "1.0.0"
---

# React Best Practices

Trimmed from Vercel Engineering's React guide for this repo: a Vite single-page app on React 19 with React Compiler and Zustand. Next.js, RSC, SWR and hydration rules are removed, as are rules the React Compiler makes redundant (`useMemo`, `useCallback`, `memo`, JSX hoisting).

## Repo rules win

- The React Compiler is on: do not add `useMemo`, `useCallback` or `memo` (see `react-patterns.mdc`).
- Examples may use short parameter names or other styles; follow `naming-conventions.mdc` and `code-style.mdc`, not the example.
- Persistence and migration policy is in `agent-behavior.mdc`.

## When to Apply

- Writing new React components or hooks
- Reviewing or refactoring React code for performance or stale-state bugs
- Adding code splitting or touching hot paths (lists, combat log, store selectors)

## Rules

Read the individual rule file in `rules/` for the explanation and examples.

### Async (CRITICAL)

- `async-defer-await` - Move await into the branches where it is used
- `async-parallel` - Use Promise.all() for independent operations

### Bundle (CRITICAL)

- `bundle-dynamic-imports` - React.lazy for heavy components
- `bundle-conditional` - Load modules only when a feature is activated

### Re-render (MEDIUM)

- `rerender-defer-reads` - Don't subscribe to state only read in callbacks
- `rerender-dependencies` - Use primitive dependencies in effects
- `rerender-derived-state` - Subscribe to derived booleans, not raw values
- `rerender-functional-setstate` - Functional setState avoids stale closures
- `rerender-lazy-state-init` - Pass a function to useState for expensive values
- `rerender-move-effect-to-event` - Put interaction logic in event handlers
- `rerender-transitions` - startTransition for non-urgent updates
- `rerender-use-deferred-value` - Defer expensive renders to keep input responsive
- `rerender-use-ref-transient-values` - Refs for transient, frequently changing values
- `rerender-no-inline-components` - Don't define components inside components

### Rendering (MEDIUM)

- `rendering-activity` - Activity component for show/hide
- `rendering-conditional-render` - Ternary, not `&&`, when the condition can be 0
- `rendering-content-visibility` - content-visibility for long lists

### JavaScript (LOW-MEDIUM)

- `js-batch-dom-css` - Group CSS changes via classes
- `js-cache-function-results` - Cache function results in a module-level Map
- `js-cache-property-access` - Cache object properties in loops
- `js-cache-storage` - Cache localStorage/sessionStorage reads
- `js-combine-iterations` - Combine multiple filter/map passes
- `js-flatmap-filter` - flatMap to map and filter in one pass
- `js-hoist-regexp` - Hoist static RegExp creation
- `js-index-maps` - Build a Map for repeated lookups
- `js-length-check-first` - Check array length before expensive comparison
- `js-min-max-loop` - Loop for min/max instead of sort
- `js-set-map-lookups` - Set/Map for O(1) lookups
- `js-tosorted-immutable` - toSorted() instead of sort()

### Browser and Advanced (LOW)

- `client-passive-event-listeners` - Passive listeners for scroll and touch
- `advanced-event-handler-refs` - useEffectEvent for stable handlers in effects
- `advanced-init-once` - Initialise the app once, not per mount
