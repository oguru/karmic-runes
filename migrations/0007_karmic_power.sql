DROP VIEW public_stones;

ALTER TABLE stones ADD COLUMN karmic_power INTEGER NOT NULL DEFAULT 1 CHECK (karmic_power BETWEEN 1 AND 1000000);

CREATE VIEW public_stones AS
SELECT number AS id, name, tagline, lore, painted_on, traits, visibility, featured, pebble, karmic_power
FROM stones WHERE visibility IN ('published', 'archived');
