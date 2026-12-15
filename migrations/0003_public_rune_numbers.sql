ALTER TABLE stones ADD COLUMN number INTEGER CHECK (number IS NULL OR number > 0);
UPDATE stones SET number = id WHERE visibility IN ('published', 'archived');
CREATE UNIQUE INDEX stones_number ON stones (number);

DROP VIEW public_stones;
DROP VIEW public_events;
DROP VIEW public_images;

CREATE VIEW public_stones AS
SELECT number AS id, name, tagline, lore, painted_on, element, rarity, traits, visibility, featured
FROM stones WHERE visibility IN ('published', 'archived');

CREATE VIEW public_events AS
SELECT e.id, s.number AS stone_id, e.type, e.occurred_at, e.place, e.body
FROM events e JOIN stones s ON s.id = e.stone_id
WHERE e.status = 'approved' AND s.visibility IN ('published', 'archived');

CREATE VIEW public_images AS
SELECT i.id, s.number AS stone_id, i.event_id, i.role, i.sort_order, i.alt, i.width, i.height
FROM images i
JOIN stones s ON s.id = i.stone_id AND s.visibility IN ('published', 'archived')
LEFT JOIN events e ON e.id = i.event_id
WHERE i.status = 'approved' AND (i.event_id IS NULL OR e.status = 'approved');
