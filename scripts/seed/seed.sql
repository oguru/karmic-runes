DELETE FROM reports;
DELETE FROM images;
DELETE FROM events;
DELETE FROM stones;
DELETE FROM sqlite_sequence WHERE name IN ('stones', 'events');

INSERT INTO stones (id, name, tagline, lore, painted_on, element, rarity, traits, visibility, featured, created_at, updated_at) VALUES
(1, 'Moss Whisper', 'Listens to the quiet places', 'Painted on a wet October afternoon with the last of the green.

It prefers benches, bridges and anywhere a person might sit for a minute.', '2026-10-12', 'earth', 'uncommon', '[{"label":"Blessing","value":"Gentle luck on long walks"},{"label":"Alignment","value":"Chaotic Good"}]', 'published', 1, 1793491200, 1793491200),
(2, 'Tidewalker', 'Always a little damp', 'Still being finished. The glaze needs one more coat before it is ready to travel.', '2026-10-20', 'water', 'rare', '[{"label":"Power","value":"Finds the shortest route to the sea"}]', 'published', 0, 1793491200, 1793491200),
(3, 'Cinder Lantern', 'Kept the lights on', 'The first rune to find a permanent home. Retired after its finder asked to keep it.', '2026-09-03', 'fire', 'legendary', '[{"label":"Blessing","value":"Warmth on the coldest night"},{"label":"Curse","value":"Cannot stand being left in the dark"}]', 'archived', 0, 1793491200, 1793491200),
(4, NULL, NULL, 'A draft that must never be public.', NULL, 'aether', 'epic', '[]', 'draft', 0, 1793491200, 1793491200);

INSERT INTO events (id, stone_id, type, source, status, occurred_at, place, outcome, left_place, body, created_at, moderated_at) VALUES
(1, 1, 'released', 'admin', 'approved', 1793491200, 'Bandstand, Greenfield Park', NULL, NULL, NULL, 1793491200, 1793491200),
(2, 1, 'found', 'public', 'approved', 1793750400, 'Library steps', 'moved', 'Cafe window ledge', 'Found it on my way to work and left it somewhere warm.', 1793750400, 1793754000),
(3, 1, 'found', 'public', 'pending', 1793923200, 'Canal bridge', 'left_in_place', NULL, 'Spotted it by the railings.', 1793923200, NULL),
(4, 1, 'found', 'public', 'rejected', 1794009600, 'Station car park', 'kept', NULL, 'Not for the public.', 1794009600, 1794012000),
(5, 2, 'note', 'admin', 'approved', 1793836800, NULL, NULL, NULL, 'Still being painted: a third coat of glaze.', 1793836800, 1793836800),
(6, 3, 'released', 'admin', 'approved', 1788393600, 'Lighthouse car park', NULL, NULL, NULL, 1788393600, 1788393600),
(7, 3, 'found', 'public', 'approved', 1789257600, 'Harbour wall', 'kept', NULL, 'It was too pretty to leave in the rain.', 1789257600, 1789261200);

INSERT INTO images (id, stone_id, event_id, role, status, sort_order, alt, width, height, large_bytes, thumb_bytes, sha256, created_at) VALUES
('SeedPortraitRuneNo0001', 1, NULL, 'portrait', 'approved', 0, 'A green stone painted with a mossy triangle', 800, 1000, 6208, 1922, '6ae5d83ebf00c77b54964c0a547ef1f8c1b7518e13850a96733c6ef04f9f8ed7', 1793491200),
('SeedPortraitRuneNo0002', 2, NULL, 'portrait', 'approved', 0, 'A blue stone painted with a teardrop', 800, 1000, 7310, 2444, 'f56c56bd552d9e4d82549cc0b8c44f686d7e0a4f5d2c10dbda969c98e7a430e4', 1793491200),
('SeedPortraitRuneNo0003', 3, NULL, 'portrait', 'approved', 0, 'An orange stone painted with a four-pointed star', 800, 1000, 8524, 2810, '506139d0e5770c73015809ccee70f3f937f8ad925820a43ea093c08363240a5a', 1793491200),
('SeedPortraitRuneNo0004', 4, NULL, 'portrait', 'approved', 0, 'A purple stone painted with a circle', 800, 1000, 7942, 2608, '45393dbf1985b2c1e14c8f2f4cff77786fc1623f98348b4eab557153b8b5594b', 1793491200),
('SeedJourneyPhotoNo0001', 1, 2, 'journey', 'approved', 0, 'The stone on a cafe window ledge', 1000, 750, 5504, 1820, 'cf1807565c1ef7362a19b1ddbbc742723ac387c44aefe6be54eb15797fa87468', 1793750400),
('SeedJourneyPhotoNo0002', 1, 3, 'journey', 'pending', 0, 'The stone by canal railings', 1000, 750, 6650, 2284, '269b13be6e185364daac64eba698adf84ae979571e734bf13dbe0daddd31ee08', 1793923200);
