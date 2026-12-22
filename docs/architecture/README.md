# Architecture

Karmic Runes is a small site for hand-painted stones released into the world. It runs entirely on free Cloudflare plans from one Worker, with no payment details, no keep-alive requests and no paid fallback. This page is the index and the overview; each concern has its own document.

## Documents

| Document | Covers |
|----|----|
| [data-model.md](data-model.md) | Schema, identifiers, statuses, whereabouts, D1 and KV consistency |
| [uploads.md](uploads.md) | Photo limits, client and server pipelines, the WebP sanitiser, serving and caching |
| [abuse-and-moderation.md](abuse-and-moderation.md) | Submission gates, limits, Turnstile, moderation, takedown, retention, UK notes |
| [admin-auth.md](admin-auth.md) | Google sign-in, allowlist, sessions, CSRF |
| [free-tier.md](free-tier.md) | Verified limits, service classification, storage and traffic estimates |
| [operations.md](operations.md) | Setup, configuration, deploying, backups, migration path, runbooks |
| [testing.md](testing.md) | The critical-only testing policy |
| [roadmap.md](roadmap.md) | Phases, slices, tasks, open decisions |
| [../design-brief.md](../design-brief.md) | Look, feel, screens, components, accessibility, performance |
| [../../CONTEXT.md](../../CONTEXT.md) | Glossary |
| [../adr/](../adr/) | Decision records |

## Overview

```text
Browser (React single-page app)
   |  HTML with page data, JSON, photographs
   v
Cloudflare edge
   |-- hashed scripts, styles, fonts: served as static assets, no Worker invocation
   v
Worker (Hono) ----> D1       all data, rate limits, sessions (the authority)
   |         ----> KV       photograph bytes only
   |         ----> Images   re-encode and verify uploads
   |         ----> Turnstile  siteverify on every submission
   '-- daily cron: cleanup and retention

Admin sign-in only: Worker <----> Google OpenID Connect
```

## Decisions at a glance

| Area | Decision |
|----|----|
| Hosting | One Worker with Static Assets on `karmic-runes.co.uk`; free plans only |
| Front end | React, Vite and TypeScript single-page app, React Router data router, CSS Modules and design tokens; no UI kit, state library or CSS framework |
| First paint | The Worker inlines the page's data and Open Graph tags into the HTML, and a stone page also gets a preload hint for its portrait, so a first visit needs no extra fetch and the photograph downloads while the script loads |
| API | Hono, Zod validation at every boundary, raw parameterised SQL |
| Data | D1 for everything but photograph bytes; KV for photographs ([ADR-0003](../adr/0003-photographs-in-workers-kv.md)) |
| Identifiers | Public rune numbers are chosen by the admin from those no published rune has, and held by published and archived runes only ([ADR-0001](../adr/0001-sequential-public-ids.md)) |
| Photographs | Re-encoded to WebP on upload, no originals kept ([ADR-0002](../adr/0002-no-originals-retained.md)) |
| Moderation | Approve before publishing by default, switchable |
| Contact | Notes from `/contact` are emailed to the curator through Cloudflare Email Sending (the `EMAIL` binding), and a copy is kept for 60 days in the admin mailbox |
| Mailbox | Admin-only: mail to `hello@` is forwarded to the inboxes and a plain-text copy kept in D1, the admin reads and answers it (sent through the Resend API) at `/admin/mail`; see [operations](operations.md#admin-mailbox) |
| Watchers | A finder can leave an email address to hear when someone else finds that rune. After approval they are emailed through Resend, with an unsubscribe link in every email; see [data model](data-model.md#watchers) |
| Admin | Google sign-in, one `sub` allowlist, sessions in D1 |
| Tests | Critical-path end-to-end scenarios only |
| Naming | "Rune" and "chapter" in copy, `stone` and `event` in code; `type`, never `kind`; UK English |

## Routes

| Page | Purpose |
|----|----|
| `/` | Home |
| `/:id` | A rune (digits only; `/008` and `/8/` redirect to `/8`) |
| `/:id/found` | The find form |
| `/unsubscribe/:token` | Stops a watcher's emails for one rune once they press the button; `noindex`, linked only from those emails |
| `/about` | About: what the runes are, how karmic power and properties work (`#how-the-runes-work`, linked from the find form), how to take part and a privacy summary |
| `/privacy` | The privacy policy; `noindex` and not in the sitemap. Linked from the footer, the find form, the contact form and the About page |
| `/support` | Why the runes are free, and a link out to the Ko-fi page (`KOFI_URL` in `src/constants/site.ts`) |
| `/contact` | A note to the curator, sent by email (`?rune=N` fills the optional rune number) and kept in the admin mailbox for 60 days. Linked from the header, the footer and every rune page |
| `/admin`, `/admin/:id`, `/admin/queue`, `/admin/settings` | Admin rune list, editor, finds and reports to review, and settings with usage, in their own layout |
| `/admin/mail`, `/admin/mail/new`, `/admin/mail/:id` | Admin mailbox: the messages newest first, a new email, and a conversation with the reply form above it |
| `/design/numbers` | `npm run dev` only, unlinked and `noindex`: mock-ups of ways to show a rune's number (`src/pages/DesignNumbers`), deleted once a direction is chosen |
| `/design/contact` | `npm run dev` only, unlinked and `noindex`: three working arrangements of the contact page with a pretend send (`src/pages/DesignContact`; the letter, wired to `/contact`, is in `src/pages/Contact`), deleted once one is chosen |
| `/sitemap.xml`, `/robots.txt` | Generated; admin, API and auth paths disallowed |

| Public API | Purpose |
|----|----|
| `GET /api/stones` | Published runes, paged by `before` |
| `GET /api/stones/:id` | One rune with its whereabouts |
| `GET /api/stones/:id/events` | Approved chapters, paged by `before` |
| `POST /api/stones/:id/finds` | Submit a find (multipart, with Turnstile and idempotency headers; `place`, `comment`, optional `email` to hear about later finds) |
| `GET /api/privacy/controller` | The name of the person responsible for the site's data, from the `CONTROLLER_NAME` secret, for the privacy page's "Show the name" button: 200 `{ name }`, or 404 when the secret is unset. It is in neither the code nor the pages |
| `POST /api/unsubscribe/:token` | Stop a watcher's emails for one rune: 200 with the rune's `id` and `name`, or 404 for a token already used or never issued. Also the target of mail apps' one-click unsubscribe |
| `POST /api/reports` | Report a chapter (JSON `eventId`, `reason`, optional `note`, with the Turnstile header): 201, or 200 when this network already reported it |
| `POST /api/contact` | Email a note to the curator (JSON `name`, `email`, `message`, optional `runeNumber`, with the Turnstile header): 201, with the visitor's address as `Reply-To`; see [abuse](abuse-and-moderation.md#contact-notes) |
| `GET /images/:id`, `/images/:id/thumb` | Approved photographs |

| Admin API (`/api/admin`, session and CSRF) | Purpose |
|----|----|
| `session` | Current session and CSRF token |
| `stones`, `stones/:id`, `stones/:id/visibility` | List, create (a draft, with an optional chosen number), edit, change visibility and delete |
| `stones/numbers` | The numbers no published or archived rune has, for the number dropdown |
| `stones/:id/events`, `events/:id`, `stones/:id/images`, `events/:id/images` | Add, edit and remove release and note chapters; upload portraits and chapter photographs |
| `images/:id`, `images/:id/thumb`, `images/order`, `images/:id/view` | Preview any photograph, describe, reorder and remove them; set how a photograph is framed (`PUT`, [uploads](uploads.md#reframing-a-stored-photograph)) |
| `queue`, `events/:id/approve`, `events/:id/reject` | Pending finds oldest first, paged by `before` (the last find already listed), and the decision on one: it and its photographs become approved or rejected together, and a find that is not pending is a 404 |
| `events/:id/moderation`, `images/:id/reject` | Edit or clear a pending find's place and comment, with an optional `moderation_note` (`PUT`); reject one pending photograph and leave the find as text (`POST`). Anything not pending is a 404 |
| `reports`, `reports/:id/hide`, `reports/:id/dismiss` | Open reports newest first, paged by `before`, each with its chapter; hide rejects the chapter and its photographs and closes every open report on it, dismiss closes one. A report that is not open is a 404 |
| `mail`, `mail/:id` | The mailbox newest first, paged by `before` (the id of the last message listed), without bodies; one conversation (every message to or from that address, newest first) which marks its received mail read, a message that does not exist being a 404; send an email (`POST`, JSON `to`, `subject`, `body`, optional `replyToId`: 201 with the id of the stored copy, or 503 `mail_not_configured`, 429 `mail_limit_reached`, 502 `mail_not_sent`); delete one message (`DELETE`, 204) |
| `settings`, `usage` | Read and replace (`PUT`, 204) the switches, moderation mode, limits and storage cap, validated against the maxima (storage cap 950,000,000 bytes, transformations 5,000); read the counters against them: storage used, finds today, transformations this month, pending finds, open reports |

Auth routes: `GET /auth/google`, `GET /auth/google/callback`, `POST /auth/logout`, `POST /auth/logout-everywhere`. Without `GOOGLE_CLIENT_ID` and `AUTH_COOKIE_SECRET` they answer 503.

## Cloudflare configuration

Target shape of `wrangler.jsonc`. The file exists from Slice 1.1 without the routes and custom domain, which arrive in Slice 1.4; the cron arrived in Slice 3.3. The Vite plugin supplies the assets directory, so none is set. After editing the file, run `npm run cf-typegen` to regenerate the committed `worker-configuration.d.ts`. The script also reads the names in `.dev.vars.example`, so a new secret or dashboard variable such as `ADMIN_GOOGLE_SUB` gets its type from there.

```jsonc
{
  "name": "karmic-runes",
  "main": "worker/index.ts",
  "compatibility_date": "2026-12-01",
  "workers_dev": true, // false at launch
  "assets": {
    "binding": "ASSETS",
    "run_worker_first": ["/*", "!/assets/*", "!/static/*"]
  },
  "d1_databases": [{ "binding": "DB", "database_name": "karmic-runes", "database_id": "<id>", "migrations_dir": "migrations" }],
  "kv_namespaces": [{ "binding": "PHOTOS", "id": "<id>" }],
  "images": { "binding": "IMAGES" },
  "send_email": [{ "name": "EMAIL" }],
  "triggers": { "crons": ["17 3 * * *"] },
  "routes": [{ "pattern": "karmic-runes.co.uk", "custom_domain": true }],
  "vars": { "PUBLIC_ORIGIN": "https://karmic-runes.co.uk" }
}
```

- Vite emits hashed scripts, styles and fonts (bundled from Fontsource) to `/assets/`; the paper grain, favicon, touch icon and default share image (used as `og:image` for any page without a portrait) live in `public/static/`, cached for a day. Both are excluded from `run_worker_first` so they never count as Worker requests. Everything else passes through the Worker, which serves the HTML shell for known routes and a real 404 otherwise. Under `npm run dev` only, `vite.config.ts` also excludes `/@*`, `/src/*` and `/node_modules/*` so Vite serves its client and source modules instead of the Worker answering 404.
- The `send_email` binding sends contact notes ([operations](operations.md#contact-email)). It has no restriction attribute, because the Worker only ever sends to `CONTACT_INBOX`; on the Free plan Cloudflare itself refuses any recipient that is not a verified destination address. Locally, `npm run dev` does not send: it logs the message and writes its text to `.wrangler/tmp/email/`.
- Workers Cache stays off ([free-tier](free-tier.md#platform-behaviours-that-shape-the-design)).
- The cron is cleanup, not a keep-alive; nothing breaks if it never runs.

## Security headers

Set by `worker/lib/securityHeaders.ts` on every response (a header a route already set is kept, as for photographs), with `public/_headers` covering hashed assets (long cache, `nosniff`). The Content-Security-Policy is skipped under `npm run dev`, whose hot reloading needs inline scripts and styles; `npm run preview` and the scenarios run with it:

- `Content-Security-Policy`: `default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com https://ko-fi.com; connect-src 'self' https://challenges.cloudflare.com; img-src 'self' data: blob:; style-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`. Inline styles are avoided. The policy was audited in Slice 5.3 against a production build: no violations on the public pages, the find form or the admin screens. `https://ko-fi.com` is allowed as a frame only, for the Support page's donation dialog; none of Ko-fi's script or styles run on the site.
- The HEIC decoder ([uploads](uploads.md#client-pipeline-ux-only)) is a same-origin module worker running WebAssembly from `/assets/*`. `default-src 'self'` covers the worker, and since static assets carry no CSP header the policy needs no `'wasm-unsafe-eval'`; a CSP added to `/assets/*` would.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: geolocation=(self), camera=(), microphone=()`, and HSTS once launch checks pass.
- The inlined page data escapes `<` so it can never close its script element.

## Planned layout

```text
e2e/          critical scenarios only (features, steps, support)
migrations/   forward-only D1 SQL
public/       static files: static/, _headers
scripts/      seed, backup and restore helpers
worker/       Worker: routes, lib (queries, limiter, pipeline, sanitiser, photos, sessions), cron
src/          React app: components, pages, hooks, models, constants, utils, styles
docs/
eslint.config.mjs, .prettierrc, tsconfig*.json   supplied configs, see Tooling
```

Types, constants and pure helpers needed by both the app and the Worker live in `src/models`, `src/constants` and `src/utils`, following the repo's code-placement rules; the Worker imports them through the `@/` alias.

## Tooling

The repo already contains ESLint, Prettier and TypeScript configs (`eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `tsconfig.json`, `tsconfig.node.json`), carried over from another project. They are used as supplied, apart from these changes made in Slice 1.1:

- `tsconfig.json`: `vitest/globals` and `stories` are removed, the `@/` alias is kept, and it references the other projects.
- `tsconfig.worker.json` (new): the Worker uses the generated Workers types, which clash with the DOM types the app needs, so `worker/` has its own project without the DOM library. It also includes the shared `src/models`, `src/constants` and `src/utils` (`crypto`, `images`, `runes`) that the Worker imports. It also loads the `vite/client` types, for `import.meta.env.DEV`. `tsconfig.node.json` covers `vite.config.ts`, and `tsconfig.e2e.json` covers `e2e/`, `playwright.config.ts` and the `src/models`, `src/constants` and `src/utils` (`crypto`, `images`) the scenarios import. All are `composite` with declaration-only output under `node_modules/.tmp`, because `tsc -b` requires referenced projects to emit.
- `eslint.config.mjs`: `ignores` gains `.wrangler`, the generated Workers types, `.features-gen` (BDD output) and `.e2e-state`, and the plugins it imports are installed (React, React Compiler, hooks, refresh, jsx-a11y, simple-import-sort, `@stylistic`, `typescript-eslint`, `eslint-config-prettier`, `globals`).
- Speed beats strictness: `strict` and the supplied rules are kept, and nothing has needed relaxing. If friction appears, the candidates are `noUnusedLocals`, `noUnusedParameters` and the `@stylistic` padding rules.
- Version pins, to revisit as the ecosystem catches up: TypeScript `~6.0` (typescript-eslint does not support 7 yet), ESLint 9 (`eslint-plugin-react` is not ESLint 10 compatible), `@cloudflare/vite-plugin` 1.x (2.x replaces `wrangler.jsonc` with `cloudflare.config.ts`), and an `overrides` entry giving `eslint-plugin-react-hooks` `zod-validation-error` 4.x. `npm audit` reports a high-severity `zod` advisory inside the deprecated `eslint-plugin-react-compiler`; that is a lint-time dependency and never reaches the build.
- The React Compiler runs through `@rolldown/plugin-babel` with `reactCompilerPreset`, because `@vitejs/plugin-react` 6 has no `babel` option.
- Formatting is Prettier (width 100, double quotes, no trailing commas) plus ESLint `--fix`, applied on save. ESLint does not run Prettier, so `npm run format` formats and `npm run check` verifies. `.prettierignore` excludes `*.md` and `*.mdc`.
- `no-console` allows only `warn` and `error`, which is what Worker logging uses. Logs never contain addresses, tokens or photograph data.
- Scripts: `dev`, `build`, `preview`, `lint`, `lint:fix`, `format`, `format:check`, `tsc` (`tsc -b`), `cf-typegen`, `db:migrate`, `db:migrate:remote`, `db:reset-limits`, `db:seed`, `db:seed:photos`, `backup`, `restore:photos` and `check` (lint, Prettier check, type-check, build). `e2e`, `e2e:wip` and `e2e:steps` (Playwright with `playwright-bdd`, see [testing](testing.md#running-the-scenarios)).

## Dependencies

Kept deliberately small. Versions are chosen at scaffold time; at planning Hono was 5.x, `oauth4webapi` 3.x and `jose` 6.x.

| Runtime | Development |
|----|----|
| `react`, `react-dom`, `react-router`, `hono`, `zod`, `@fontsource-variable/fraunces`, `@fontsource-variable/figtree`; `oauth4webapi`, `jose` | `vite`, `@vitejs/plugin-react`, `@rolldown/plugin-babel` with `@babel/core` and `babel-plugin-react-compiler`, `@cloudflare/vite-plugin`, `wrangler`, `typescript`, `eslint` and its plugins, `prettier`, `@playwright/test`, `playwright-bdd` |

Deliberately absent: a UI kit, CSS framework, state library, ORM, Storybook, Vitest or React Testing Library, and `browser-image-compression`.
