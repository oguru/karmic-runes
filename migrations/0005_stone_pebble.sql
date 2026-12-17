DROP VIEW public_stones;

ALTER TABLE stones ADD COLUMN pebble INTEGER CHECK (pebble IS NULL OR pebble BETWEEN 1 AND 5);

CREATE VIEW public_stones AS
SELECT number AS id, name, tagline, lore, painted_on, traits, visibility, featured, pebble
FROM stones WHERE visibility IN ('published', 'archived');
