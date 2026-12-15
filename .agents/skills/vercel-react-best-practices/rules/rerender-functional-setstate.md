---
title: Use Functional setState Updates
impact: MEDIUM
impactDescription: prevents stale closures
tags: react, hooks, useState, closures, effects
---

## Use Functional setState Updates

When updating state from its current value, use the functional form of the setter instead of reading the state variable. A callback that outlives a render (timer, interval, event listener, async continuation, effect) otherwise sees a stale value, and effects need extra dependencies.

**Incorrect (stale closure):**

```tsx
const Counter = () => {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setCount(count + 1), 1000)
    return () => clearInterval(id)
  }, [])

  return <span>{count}</span>
}
```

The effect captured `count` as `0`, so the counter never gets past `1`. Adding `count` to the dependencies fixes it but restarts the interval on every tick.

**Correct (always uses the latest state, no dependency):**

```tsx
const Counter = () => {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setCount(current => current + 1), 1000)
    return () => clearInterval(id)
  }, [])

  return <span>{count}</span>
}
```

**Use functional updates when:**

- The next state depends on the current state
- The setter is called from a timer, listener, effect or async code

**Direct updates are fine when:**

- Setting a static value: `setCount(0)`
- Setting from props or arguments only: `setName(newName)`
