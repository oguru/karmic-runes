DROP VIEW public_stones;

ALTER TABLE stones DROP COLUMN element;
ALTER TABLE stones DROP COLUMN rarity;

CREATE VIEW public_stones AS
SELECT number AS id, name, tagline, lore, painted_on, traits, visibility, featured
FROM stones WHERE visibility IN ('published', 'archived');
