DROP VIEW public_images;

ALTER TABLE images ADD COLUMN view_turns INTEGER NOT NULL DEFAULT 0 CHECK (view_turns BETWEEN 0 AND 3);
ALTER TABLE images ADD COLUMN view_zoom REAL NOT NULL DEFAULT 1 CHECK (view_zoom BETWEEN 1 AND 8);
ALTER TABLE images ADD COLUMN view_x REAL NOT NULL DEFAULT 0.5 CHECK (view_x BETWEEN 0 AND 1);
ALTER TABLE images ADD COLUMN view_y REAL NOT NULL DEFAULT 0.5 CHECK (view_y BETWEEN 0 AND 1);

CREATE VIEW public_images AS
SELECT i.id, s.number AS stone_id, i.event_id, i.role, i.sort_order, i.alt, i.width, i.height,
  i.view_turns, i.view_zoom, i.view_x, i.view_y
FROM images i
JOIN stones s ON s.id = i.stone_id AND s.visibility IN ('published', 'archived')
LEFT JOIN events e ON e.id = i.event_id
WHERE i.status = 'approved' AND (i.event_id IS NULL OR e.status = 'approved');
