---
title: Conditional Module Loading
impact: HIGH
impactDescription: loads large data only when needed
tags: bundle, conditional-loading, lazy-loading
---

## Conditional Module Loading

Load large data or modules only when a feature is activated.

**Example (lazy-load animation frames):**

```tsx
const AnimationPlayer = ({ enabled, onLoadError }: AnimationPlayerProps) => {
  const [frames, setFrames] = useState<Frame[] | null>(null)

  useEffect(() => {
    if (!enabled || frames) return
    import('./animation-frames.js')
      .then(module => setFrames(module.frames))
      .catch(onLoadError)
  }, [enabled, frames, onLoadError])

  if (!frames) return <Skeleton />
  return <Canvas frames={frames} />
}
```
