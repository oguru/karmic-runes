---
title: Use toSorted() Instead of sort() for Immutability
impact: MEDIUM-HIGH
impactDescription: prevents mutation bugs in React and store state
tags: javascript, arrays, immutability, react, state, mutation
---

## Use toSorted() Instead of sort() for Immutability

`.sort()` mutates the array in place, which causes bugs with React props and state and with Zustand store state. Use `.toSorted()` to create a new sorted array without mutation.

**Incorrect (mutates original array):**

```typescript
const UserList = ({ users }: UserListProps) => {
  const sorted = users.sort((a, b) => a.name.localeCompare(b.name))
  return <div>{sorted.map(renderUser)}</div>
}
```

**Correct (creates new array):**

```typescript
const UserList = ({ users }: UserListProps) => {
  const sorted = users.toSorted((a, b) => a.name.localeCompare(b.name))
  return <div>{sorted.map(renderUser)}</div>
}
```

**Why this matters:**

1. Props and state are read-only. Mutating them breaks React's immutability model and can skip re-renders.
2. Mutating arrays inside closures (callbacks, effects, store actions) causes stale-state bugs.

If the TypeScript `lib` target does not include `toSorted`, use `[...items].sort(...)`.

**Other immutable array methods:**

- `.toReversed()` - immutable reverse
- `.toSpliced()` - immutable splice
- `.with()` - immutable element replacement
