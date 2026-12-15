---
title: Defer State Reads to Usage Point
impact: MEDIUM
impactDescription: avoids unnecessary subscriptions
tags: rerender, zustand, store, optimization
---

## Defer State Reads to Usage Point

Don't subscribe to store state (or other changing state) that you only read inside event handlers. Read it on demand with `useCombatStore.getState()` so the component does not re-render when it changes.

**Incorrect (re-renders on every `entities` change):**

```tsx
const ExportButton = () => {
  const entities = useCombatStore(state => state.entities)

  const handleExport = () => exportEntities(entities)

  return <button onClick={handleExport}>Export</button>
}
```

**Correct (reads on demand, no subscription):**

```tsx
const ExportButton = () => {
  const handleExport = () => exportEntities(useCombatStore.getState().entities)

  return <button onClick={handleExport}>Export</button>
}
```
