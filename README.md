# Karmic Runes

The home of [karmicstones.co.uk](https://karmicstones.co.uk): a project of unique hand-painted stones released into the world. Each Karmic Rune has its own name, lore and journey; people who find one scan its code, share a photograph and where they found it, and leave it for the next person.

**Status:** planning complete and the scaffold is in place (Slice 1.1). Next is Phase 0 (accounts and proof of concept), then Slice 1.2, in the [roadmap](docs/architecture/roadmap.md).

## How it is built

A single Cloudflare Worker with Static Assets, D1, Workers KV, the Images binding and Turnstile, all on free plans. React, Vite and TypeScript on the front end; Hono on the Worker; Google sign-in for the one admin. No payment details, no keep-alive requests, no accounts for visitors. Linting and formatting use the repo's own ESLint and Prettier configs.

## Documentation

- [Architecture index and overview](docs/architecture/README.md)
- [Roadmap and task tracking](docs/architecture/roadmap.md)
- [Design brief](docs/design-brief.md)
- [Glossary](CONTEXT.md)
- [Decision records](docs/adr/)

## Testing

Critical paths only, with a handful of end-to-end scenarios and no unit tests ([policy](docs/architecture/testing.md)).

## Running it

Needs Node 22 (Miniflare asks for 22.19 or newer but runs on 22.16 with an engine warning) and npm.

```text
npm install
npm run dev          Vite dev server with the Worker running in the Workers runtime
npm run check        lint, Prettier check, type-check (app, Worker, Vite config) and build
npm run preview      serve the production build locally
npm run format       Prettier over src, worker and the Vite config (lint:fix does not run Prettier)
npm run lint:fix     ESLint with fixes (import order and the rest)
npm run cf-typegen   regenerate worker-configuration.d.ts after editing wrangler.jsonc
```

Copy `.dev.vars.example` to `.dev.vars` for local secrets (git-ignored). Tooling choices and version pins are under [Tooling](docs/architecture/README.md#tooling).
