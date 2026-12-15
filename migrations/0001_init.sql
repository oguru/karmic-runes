CREATE TABLE stones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT CHECK (name IS NULL OR length(name) <= 60),
  tagline TEXT CHECK (tagline IS NULL OR length(tagline) <= 140),
  lore TEXT NOT NULL DEFAULT '' CHECK (length(lore) <= 4000),
  painted_on TEXT CHECK (painted_on IS NULL OR painted_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  element TEXT,
  rarity TEXT,
  traits TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(traits) AND length(traits) <= 2000),
  visibility TEXT NOT NULL DEFAULT 'draft' CHECK (visibility IN ('draft', 'published', 'archived')),
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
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
  outcome TEXT CHECK (outcome IS NULL OR outcome IN ('left_in_place', 'moved', 'kept')),
  left_place TEXT CHECK (left_place IS NULL OR length(left_place) <= 120),
  body TEXT CHECK (body IS NULL OR length(body) <= 1000),
  submission_id TEXT UNIQUE,
  ip_hash TEXT,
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
  storage_cap_bytes INTEGER NOT NULL CHECK (storage_cap_bytes >= 0)
);

INSERT INTO settings (
  id, submissions_enabled, moderation_mode, limit_ip_hour, limit_ip_day, limit_stone_day,
  limit_global_day, limit_pending, limit_transformations_month, storage_cap_bytes
) VALUES (1, 1, 'manual', 3, 10, 10, 40, 100, 4000, 800000000);

CREATE VIEW public_stones AS
SELECT id, name, tagline, lore, painted_on, element, rarity, traits, visibility, featured
FROM stones WHERE visibility IN ('published', 'archived');

CREATE VIEW public_events AS
SELECT e.id, e.stone_id, e.type, e.occurred_at, e.place, e.outcome, e.left_place, e.body
FROM events e JOIN stones s ON s.id = e.stone_id
WHERE e.status = 'approved' AND s.visibility IN ('published', 'archived');

CREATE VIEW public_images AS
SELECT i.id, i.stone_id, i.event_id, i.role, i.sort_order, i.alt, i.width, i.height
FROM images i
JOIN stones s ON s.id = i.stone_id AND s.visibility IN ('published', 'archived')
LEFT JOIN events e ON e.id = i.event_id
WHERE i.status = 'approved' AND (i.event_id IS NULL OR e.status = 'approved');
