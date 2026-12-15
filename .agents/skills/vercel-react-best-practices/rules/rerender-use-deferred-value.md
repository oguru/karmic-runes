---
title: Use useDeferredValue for Expensive Derived Renders
impact: MEDIUM
impactDescription: keeps input responsive during heavy computation
tags: rerender, useDeferredValue, optimization, concurrent
---

## Use useDeferredValue for Expensive Derived Renders

When user input triggers expensive computations or renders, use `useDeferredValue` to keep the input responsive. The deferred value lags behind, so React prioritises the input update and renders the expensive result when idle.

**Incorrect (input feels laggy while filtering):**

```tsx
const Search = ({ items }: SearchProps) => {
  const [query, setQuery] = useState('')
  const filtered = items.filter(item => fuzzyMatch(item, query))

  return (
    <>
      <input value={query} onChange={event => setQuery(event.target.value)} />
      <ResultsList results={filtered} />
    </>
  )
}
```

**Correct (input stays snappy, results render when ready):**

```tsx
const Search = ({ items }: SearchProps) => {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const filtered = items.filter(item => fuzzyMatch(item, deferredQuery))
  const isStale = query !== deferredQuery

  return (
    <>
      <input value={query} onChange={event => setQuery(event.target.value)} />
      <div style={{ opacity: isStale ? 0.7 : 1 }}>
        <ResultsList results={filtered} />
      </div>
    </>
  )
}
```

**When to use:**

- Filtering/searching large lists
- Expensive visualisations reacting to input
- Any derived state that causes noticeable render delays

Reference: [React useDeferredValue](https://react.dev/reference/react/useDeferredValue)
