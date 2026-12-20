DROP VIEW public_stones;

ALTER TABLE stones RENAME COLUMN pebble TO pebble_old;
ALTER TABLE stones ADD COLUMN pebble INTEGER CHECK (pebble IS NULL OR pebble BETWEEN 1 AND 6);
UPDATE stones SET pebble = pebble_old;
ALTER TABLE stones DROP COLUMN pebble_old;

CREATE VIEW public_stones AS
SELECT number AS id, name, tagline, lore, painted_on, traits, visibility, featured, pebble, karmic_power
FROM stones WHERE visibility IN ('published', 'archived');
