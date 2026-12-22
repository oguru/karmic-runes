# Data model

D1 (SQLite) is the single authority for what exists and what is public. KV holds photograph bytes only. Terms follow [CONTEXT.md](../../CONTEXT.md); in code a rune is a `stone` and a chapter is an `event`.

## Principles

- **D1 decides visibility.** Nothing is public because a KV key exists; every image request checks D1.
- **The public sees data only through views** (`public_stones`, `public_events`, `public_images`). They list columns explicitly, so private columns (`ip_hash`, `moderation_note`, `submission_id`, byte counts) can never leak, and the visibility rule lives in one place.
- **Times are unix seconds (UTC)**, bound from the Worker rather than defaulted in SQL.
- **CHECK constraints only for control flow** (statuses, types, lengths, JSON validity). Free-form lists such as a rune's properties live in JSON columns validated in the app.
- **Parameterised SQL only.** Queries are plain functions in `worker/lib/`; no ORM.
- **Schema changes ship as forward-only Wrangler migrations** in `migrations/`. Before any real data exists `0001_init.sql` may be rewritten (breaking: wipe D1 and KV).

## Identifiers

| Option | For | Against | Verdict |
|----|----|----|----|
| Sequential integer (`/8`) | Shortest URL, easy to read and paint on a stone; collectible "No. 8" feel; memorable | Guessable and shows the count (all public anyway) | **Chosen** ([ADR-0001](../adr/0001-sequential-public-ids.md)) |
| Zero-padded (`/008`) | Uniform look | Longer, wastes space on a small stone, caps at 999 | No. Padded input redirects to the canonical form |
| Short random (`/k7f2`) | Unguessable | Not memorable or ordered, needs collision handling, secrecy is not needed | No |

- `stones.id` is an internal key (`INTEGER PRIMARY KEY AUTOINCREMENT`) used by the admin screens and every foreign key. It is never public.
- `stones.number` is the public number, chosen by the admin from a dropdown (`GET /api/admin/stones/numbers`: every number from 1 to `RUNE_NUMBER_LOOKAHEAD` beyond the highest one chosen, except those a published or archived stone has). It is `NULL` until chosen, and publishing needs one. Only a published or archived stone holds its number: the unique index `stones_live_number` covers those two states, so drafts may share a number. When a stone is published, in the same batch as the visibility change, every other draft that had chosen its number loses that choice. A draft's number cannot be taken by a live stone when it is chosen (409 `number_taken`), and a live stone's number cannot be changed. Unpublishing leaves the number as a draft's choice, so it is free for anything else to publish. Any stone may be hard-deleted, which frees its number.
- The public views key stones by that number: `public_stones.id` and the `stone_id` of `public_events` and `public_images` are `stones.number`. Public code only ever sees numbers, and the one public write path (a find) turns the number into the internal id first (`findPublicStoneByNumber`).
- Canonical URL `/8`. `/008` and `/8/` redirect with 301; non-digits and more than 9 digits are 404.
- Draft and never-issued numbers both return 404, so unreleased numbers cannot be probed.
- Image ids are 128 random bits, base64url (22 characters), and appear in `/images/<id>`. They are unguessable but not secrets: D1 status, not secrecy, protects pending photos.
- Addresses written on stones are forever: `PUBLIC_ORIGIN` is configuration, not code. Keep the domain on auto-renew.

## Schema

```sql
CREATE TABLE stones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number INTEGER CHECK (number IS NULL OR number > 0), -- added by migration 0003; chosen by the admin, unique among published and archived stones (index from migration 0012)
  name TEXT CHECK (name IS NULL OR length(name) <= 60),
  tagline TEXT CHECK (tagline IS NULL OR length(tagline) <= 140),
  lore TEXT NOT NULL DEFAULT '' CHECK (length(lore) <= 4000),
  painted_on TEXT CHECK (painted_on IS NULL OR painted_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  traits TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(traits) AND length(traits) <= 2000),
  visibility TEXT NOT NULL DEFAULT 'draft' CHECK (visibility IN ('draft', 'published', 'archived')),
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  karmic_power INTEGER NOT NULL DEFAULT 1 CHECK (karmic_power BETWEEN 1 AND 1000000), -- added by migration 0007; the starting value, see Karmic power below
  pebble INTEGER CHECK (pebble IS NULL OR pebble BETWEEN 1 AND 6), -- added by migration 0005 and recreated by 0010 to allow the wide shape 6; the photograph's frame shape, NULL = chosen automatically from the number (never the wide shape)
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stone_id INTEGER NOT NULL REFERENCES stones (id),
  type TEXT NOT NULL CHECK (type IN ('released', 'found', 'moved', 'note')),
  source TEXT NOT NULL CHECK (source IN ('admin', 'public')),
  status TEXT NOT NULL CHECK (status IN ('processing', 'pending', 'approved', 'rejected')),
  occurred_at INTEGER NOT NULL,
  place TEXT CHECK (place IS NULL OR length(place) <= 120),
  outcome TEXT CHECK (outcome IS NULL OR outcome IN ('left_in_place', 'moved', 'kept')), -- legacy: no longer written or shown
  left_place TEXT CHECK (left_place IS NULL OR length(left_place) <= 120), -- legacy: no longer written or shown
  body TEXT CHECK (body IS NULL OR length(body) <= 1000),
  submission_id TEXT UNIQUE,
  ip_hash TEXT,
  notify_email TEXT CHECK (notify_email IS NULL OR length(notify_email) <= 254), -- added by migration 0011: the finder's optional address, held until the find is approved, see Watchers below
  moderation_note TEXT,
  created_at INTEGER NOT NULL,
  moderated_at INTEGER,
  CHECK (outcome IS NULL OR type = 'found'),
  CHECK (left_place IS NULL OR outcome = 'moved')
);
CREATE INDEX events_journey ON events (stone_id, status, occurred_at DESC, id DESC);
CREATE INDEX events_pending ON events (created_at) WHERE status = 'pending';
CREATE INDEX events_processing ON events (created_at) WHERE status = 'processing';

CREATE TABLE images (
  id TEXT PRIMARY KEY CHECK (length(id) = 22),
  stone_id INTEGER NOT NULL REFERENCES stones (id),
  event_id INTEGER REFERENCES events (id),
  role TEXT NOT NULL CHECK (role IN ('portrait', 'journey')),
  status TEXT NOT NULL CHECK (status IN ('processing', 'pending', 'approved', 'rejected')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  alt TEXT CHECK (alt IS NULL OR length(alt) <= 200),
  width INTEGER,
  height INTEGER,
  large_bytes INTEGER,
  thumb_bytes INTEGER,
  sha256 TEXT,
  created_at INTEGER NOT NULL,
  moderated_at INTEGER, -- added by migration 0002: when the photograph was rejected, so the purge can count 30 days
  view_turns INTEGER NOT NULL DEFAULT 0 CHECK (view_turns BETWEEN 0 AND 3), -- added by migration 0008: the framing, see below
  view_zoom REAL NOT NULL DEFAULT 1 CHECK (view_zoom BETWEEN 1 AND 8),
  view_x REAL NOT NULL DEFAULT 0.5 CHECK (view_x BETWEEN 0 AND 1),
  view_y REAL NOT NULL DEFAULT 0.5 CHECK (view_y BETWEEN 0 AND 1),
  CHECK ((role = 'portrait') = (event_id IS NULL)),
  CHECK (status = 'processing' OR (width IS NOT NULL AND height IS NOT NULL AND large_bytes IS NOT NULL AND thumb_bytes IS NOT NULL AND sha256 IS NOT NULL))
);
CREATE INDEX images_event ON images (event_id);
CREATE INDEX images_stone ON images (stone_id, role, sort_order);
CREATE INDEX images_processing ON images (created_at) WHERE status = 'processing';

CREATE TABLE reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events (id),
  image_id TEXT REFERENCES images (id),
  reason TEXT NOT NULL CHECK (reason IN ('inappropriate', 'personal_info', 'spam', 'copyright', 'other')),
  note TEXT CHECK (note IS NULL OR length(note) <= 300),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'actioned', 'dismissed')),
  ip_hash TEXT,
  created_at INTEGER NOT NULL,
  resolved_at INTEGER
);
CREATE UNIQUE INDEX reports_once ON reports (ip_hash, event_id, COALESCE(image_id, ''));
CREATE INDEX reports_open ON reports (created_at) WHERE status = 'open';

CREATE TABLE rate_limits (
  bucket TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (bucket, window_start)
) WITHOUT ROWID;

CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  sub TEXT NOT NULL,
  csrf_token TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
) WITHOUT ROWID;

-- added by migration 0009: the admin mailbox, never exposed through a public view
CREATE TABLE mail_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  direction TEXT NOT NULL CHECK (direction IN ('received', 'sent')),
  origin TEXT NOT NULL CHECK (origin IN ('email', 'contact_form', 'admin')),
  correspondent_name TEXT,
  correspondent_email TEXT NOT NULL, -- the other person, lower case; groups messages into conversations
  subject TEXT NOT NULL,
  body TEXT NOT NULL, -- plain text only
  message_id TEXT, -- the Message-ID of received email, so a reply can thread
  is_partial INTEGER NOT NULL DEFAULT 0 CHECK (is_partial IN (0, 1)), -- attachments or the end of a long message were left out
  created_at INTEGER NOT NULL,
  read_at INTEGER, -- NULL = unread; mail sent from the app is stored as read
  CHECK ((direction = 'sent') = (origin = 'admin'))
);
CREATE INDEX mail_messages_by_correspondent ON mail_messages (correspondent_email, id);

-- added by migration 0011: who asked to hear when a rune is found, never exposed through a public view
CREATE TABLE watchers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stone_id INTEGER NOT NULL REFERENCES stones (id),
  email TEXT NOT NULL CHECK (length(email) <= 254), -- lower case
  token TEXT NOT NULL UNIQUE CHECK (length(token) = 22), -- 128 random bits, the unsubscribe link's only secret
  created_at INTEGER NOT NULL,
  UNIQUE (stone_id, email)
);

CREATE TABLE settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  submissions_enabled INTEGER NOT NULL CHECK (submissions_enabled IN (0, 1)),
  moderation_mode TEXT NOT NULL CHECK (moderation_mode IN ('manual', 'auto')),
  limit_ip_hour INTEGER NOT NULL CHECK (limit_ip_hour >= 0),
  limit_ip_day INTEGER NOT NULL CHECK (limit_ip_day >= 0),
  limit_stone_day INTEGER NOT NULL CHECK (limit_stone_day >= 0),
  limit_global_day INTEGER NOT NULL CHECK (limit_global_day >= 0),
  limit_pending INTEGER NOT NULL CHECK (limit_pending >= 0),
  limit_transformations_month INTEGER NOT NULL CHECK (limit_transformations_month >= 0),
  storage_cap_bytes INTEGER NOT NULL CHECK (storage_cap_bytes >= 0),
  -- added by migration 0006: which three runes lead the home page
  home_order TEXT NOT NULL DEFAULT 'featured' CHECK (home_order IN ('featured', 'newest'))
);

-- as redefined by migration 0003, which keys the views by `stones.number` (0005 adds `pebble`, 0007 adds `karmic_power`, 0010 recreates `pebble`; 0011 drops and recreates `public_events` and `public_images` unchanged, to add a column to `events`)
CREATE VIEW public_stones AS
SELECT number AS id, name, tagline, lore, painted_on, traits, visibility, featured, pebble, karmic_power
FROM stones WHERE visibility IN ('published', 'archived');

CREATE VIEW public_events AS
SELECT e.id, s.number AS stone_id, e.type, e.occurred_at, e.place, e.body
FROM events e JOIN stones s ON s.id = e.stone_id
WHERE e.status = 'approved' AND s.visibility IN ('published', 'archived');

CREATE VIEW public_images AS
SELECT i.id, s.number AS stone_id, i.event_id, i.role, i.sort_order, i.alt, i.width, i.height,
  i.view_turns, i.view_zoom, i.view_x, i.view_y
FROM images i
JOIN stones s ON s.id = i.stone_id AND s.visibility IN ('published', 'archived')
LEFT JOIN events e ON e.id = i.event_id
WHERE i.status = 'approved' AND (i.event_id IS NULL OR e.status = 'approved');
```

The migration inserts the single `settings` row using the values in [abuse-and-moderation](abuse-and-moderation.md#defaults), the one place those numbers are written.

`reports.image_id` is reserved: reports name the chapter and leave it empty.

**A photograph's framing** is the `view_*` columns: quarter turns, zoom, and the centre of the visible part as fractions of the frame at zoom 1 (kept inside the photograph, so `x` stays between `0.5 / zoom` and `1 - 0.5 / zoom`). The admin changes it without touching the stored bytes (`PUT /api/admin/images/:id/view`), and the page applies it with CSS (`StonePhoto`), so a reframe is instant, free and reversible, and nothing is re-encoded. It can only show what was stored: zoom is capped where the visible part would be under 320 px of the stored photograph, and the share image (`og:image`) is the stored photograph as it was uploaded. A framed photograph is served from its large variant only, as `srcset` does not suit a zoomed one.

Foreign keys have no `ON DELETE CASCADE` on purpose: deleting images means deleting KV values first, which only code can do. Code deletes reports, then images, then events, then watchers, in that order.

## Stones

- `visibility`: `draft` (admin only), `published` (listed, accepts finds), `archived` ("retired": page stays readable, unlisted, no new finds).
- Allowed changes: draft to published, published to draft (unpublish) or archived, archived to published. A stone of any visibility can be deleted, which removes its chapters, photographs and watchers too. Publishing needs a number, a name, an approved portrait and an approved `released` chapter with a place; the API refuses it otherwise and lists what is missing.
- Everything else flavourful is a trait: `traits` is an ordered JSON array of `{ "label": "Alignment", "value": "Chaotic Good" }` (at most 8, label up to 24 characters, value up to 80 and optional, rendered as plain text). A trait with no value is shown as its label alone ("Telekinesis"). Blessing, power and alignment live here.
- **Karmic power** is read, not stored: `stones.karmic_power` is the admin's starting value (1 to 1,000,000, default 1), and the power shown is that value multiplied by the number of approved chapters (a starting value of 10 gives 10, 20, 30 and so on), with the release counting as the first, so a rune shows its starting value until it has a second chapter. It is computed once in `worker/lib/karmicPower.ts`.
- **Cursed stones need no schema.** A curse and how to lift it are two traits plus a line of lore. If the idea sticks and needs filtering or a dedicated panel, promote it to columns by migration then.
- Lore is plain text with paragraph breaks. No HTML or markdown in v1, so there is nothing to sanitise.

## Chapters (events)

| Type | Source | Meaning | Affects whereabouts |
|----|----|----|----|
| `released` | admin | The stone was set out in the world | Yes |
| `found` | public or admin | Someone found it | Yes |
| `moved` | admin (public flow later) | Relocated without a fresh find | Yes |
| `note` | admin | Story text with no movement | No |

The find form asks only for a photograph, a place, an optional comment and an optional email address: it does not ask what the finder did with the rune. The `outcome` and `left_place` columns are left over from an earlier design and are neither written nor read. A later "passed on" flow reuses `moved`. Map support later adds nullable coordinate columns by migration.

### Watchers

A finder who types an email address asks to hear when someone else finds that rune. The address sits in `events.notify_email` while the find waits, so a find that is rejected never subscribes anyone. On approval, whether by the admin or by auto moderation, `worker/lib/watchers/announceFind.ts` runs once: it turns the finder into a `watchers` row for that rune (`notify_email` is then nulled), and emails every *other* watcher of the rune through Resend, in batches of 100. Watching has no end date: it stops when the watcher follows the link in any email, which deletes the row.

- **Unsubscribe.** The link in each email opens `/unsubscribe/:token`, a page that asks for one click, so a mail scanner that opens links cannot unsubscribe anyone. Mail apps' own unsubscribe button posts straight to `POST /api/unsubscribe/:token` (`List-Unsubscribe` with `List-Unsubscribe-Post`). The token is 128 random bits and the only way to name a row; a used or unknown token answers 404.
- **What an email contains.** The rune's portrait, number, name and tagline, which the admin wrote, and the find's place. Never the finder's photograph or comment, so approval by `auto` cannot be used to send chosen text to a list. The place is escaped and already held for review if it holds a link.
- **How it is built.** The email is built in `worker/lib/watchers/composeWatcherEmail.ts` and `renderWatcherEmailHtml.ts`, with colours, fonts and spacing read from `src/styles/tokens.css` at build time (`emailTheme.ts`), so it follows the site's look. Resend's quota is shared with the admin mailbox ([free-tier](free-tier.md)).

### Whereabouts

Derived on read from the latest approved chapter that affects whereabouts (by `occurred_at`, then `id`). It is computed once in `worker/lib/whereabouts.ts` and sent as text in API payloads, so the client never repeats the rule. A chapter missing the place its row needs gives "Whereabouts unknown".

| Latest chapter | Whereabouts |
|----|----|
| none, stone published | "Waiting to be released" |
| `released` | "Released at `place`" |
| `found` | "Last seen at `place`" |
| `moved` | "Moved to `place`" |

## Status model

| Status | Events | Images | Public |
|----|----|----|----|
| `processing` | Submission reserved, photo being handled | Variants being written | No |
| `pending` | Awaiting the admin | Awaiting the admin | No |
| `approved` | Shown in the journey | Shown with its chapter | Yes |
| `rejected` | Hidden, purged after 30 days | Hidden, bytes deleted on purge | No |

Approving an event approves its pending images in the same batch; rejecting an image alone leaves the chapter visible as text. Admin-authored chapters and photos are created `approved`.

## D1 and KV together

KV keys are derived, not stored: `img:<id>:large` and `img:<id>:thumb`. A photograph is written in this order:

1. **Reserve in D1:** insert the event (`processing`, with `submission_id`) and image (`processing`).
2. **Write bytes:** two KV puts.
3. **Finalise in one `db.batch()`:** set sizes, hash and dimensions, set both rows to `pending` or `approved`.

| Failure | Result | Recovery |
|----|----|----|
| Before step 1 completes | Nothing stored | Client retries with a new id |
| Between steps 1 and 3 | `processing` rows, maybe orphan KV values | Daily cron deletes `processing` rows older than 15 minutes and their KV keys |
| Duplicate request (double tap) | `submission_id` unique violation | Server returns the existing result, or 409 if still processing |
| KV delete fails during purge | D1 row kept | Retried by the next cron run |

Deleting a photograph deletes KV keys first, then the row; a leftover KV value with no row is harmless and found by the orphan check in [operations](operations.md#routine-checks).

## Queries and cost

Public pages read through the views using `events_journey` and `images_stone`, a few dozen rows per page against 5 million a day. Whereabouts for a grid of stones uses one indexed subquery per stone. No public request writes to D1.
