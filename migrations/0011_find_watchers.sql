DROP VIEW public_events;
DROP VIEW public_images;

ALTER TABLE events ADD COLUMN notify_email TEXT CHECK (notify_email IS NULL OR length(notify_email) <= 254);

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

CREATE TABLE watchers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stone_id INTEGER NOT NULL REFERENCES stones (id),
  email TEXT NOT NULL CHECK (length(email) <= 254),
  token TEXT NOT NULL UNIQUE CHECK (length(token) = 22),
  created_at INTEGER NOT NULL,
  UNIQUE (stone_id, email)
);
