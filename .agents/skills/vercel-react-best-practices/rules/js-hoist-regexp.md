---
title: Hoist RegExp Creation
impact: LOW-MEDIUM
impactDescription: avoids recreation
tags: javascript, regexp, optimization
---

## Hoist RegExp Creation

Don't create a RegExp with a static pattern inside a function that runs often (render, loops, handlers). Hoist it to module scope. A pattern built from props or state can be created inline; escape user input first.

**Incorrect (new RegExp on every call):**

```tsx
const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const EmailField = ({ value }: EmailFieldProps) => {
  const pattern = new RegExp('^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$')
  return <input aria-invalid={!pattern.test(value)} />
}
```

**Correct (hoisted):**

```tsx
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const EmailField = ({ value }: EmailFieldProps) => (
  <input aria-invalid={!EMAIL_REGEX.test(value)} />
)
```

**Warning (global regex has mutable state):**

Global regex (`/g`) has mutable `lastIndex` state:

```typescript
const regex = /foo/g
regex.test('foo')  // true, lastIndex = 3
regex.test('foo')  // false, lastIndex = 0
```
