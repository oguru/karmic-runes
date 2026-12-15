---
title: Lazy-Load Heavy Components
impact: CRITICAL
impactDescription: directly affects initial load time
tags: bundle, lazy, code-splitting, suspense
---

## Lazy-Load Heavy Components

Use `React.lazy` with `Suspense` to code-split large components that are not needed on initial render (for example PixiJS canvases or editors).

**Incorrect (heavy module is in the main chunk):**

```tsx
import { PixiCanvas } from './PixiCanvas'

const MapPanel = ({ entities }: MapPanelProps) => <PixiCanvas entities={entities} />
```

**Correct (loads on demand):**

```tsx
import { lazy, Suspense } from 'react'

const PixiCanvas = lazy(() => import('./PixiCanvas').then(module => ({ default: module.PixiCanvas })))

const MapPanel = ({ entities }: MapPanelProps) => (
  <Suspense fallback={<MapSkeleton />}>
    <PixiCanvas entities={entities} />
  </Suspense>
)
```
