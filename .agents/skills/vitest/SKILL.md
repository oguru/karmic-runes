---
name: vitest
description: Vitest API reference for this repo - configuration, test/describe hooks and fixtures, vi.fn/vi.mock/timers/spies, assertions, snapshots, coverage and type testing. Use when you need Vitest API detail beyond the repo's testing rules.
license: MIT
---

# Vitest

Vite-native, Jest-compatible test runner. This repo is already configured (`vitest.config.ts`: globals, jsdom, `**/legacy/**` excluded); do not re-scaffold it. Where and what to test is governed by `test-placement.mdc` and `testing-standards.mdc`.

## Reference Files

Load only the file relevant to the task, not all of them.

| Task                                     | File                                    |
| ---------------------------------------- | --------------------------------------- |
| Configuration, CLI, projects             | [config.md](references/config.md)       |
| test/describe, hooks, fixtures           | [test-api.md](references/test-api.md)   |
| vi.fn, vi.mock, timers, spies            | [mocking.md](references/mocking.md)     |
| expect, snapshots, coverage, filtering   | [utilities.md](references/utilities.md) |
| Environments, type testing, browser mode | [advanced.md](references/advanced.md)   |
