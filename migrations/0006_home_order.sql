ALTER TABLE settings ADD COLUMN home_order TEXT NOT NULL DEFAULT 'featured' CHECK (home_order IN ('featured', 'newest'));
