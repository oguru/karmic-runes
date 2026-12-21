DELETE FROM watchers;
DELETE FROM reports;
DELETE FROM images;
DELETE FROM events;
DELETE FROM stones;
DELETE FROM sqlite_sequence WHERE name IN ('stones', 'events');

INSERT INTO stones (id, number, name, tagline, lore, painted_on, traits, visibility, featured, karmic_power, pebble, created_at, updated_at) VALUES
(1, 1, 'The Heart of Whimsical Adventure', 'Never takes the direct route, and is never sorry about it', 'Nobody planned this one. It began as a test of every colour left on the shelf and ended up the brightest rune of the autumn.

It likes bandstands, bus shelters and any bench with a view of something it has not seen yet. If you find it, take it somewhere you have always meant to go, then leave it there for the next person.

Rumour has it that every wrong turn it has ever been carried down ended at something worth the detour.', '2026-10-12', '[{"label":"Blessing","value":"A tailwind whenever the plan falls apart"},{"label":"Alignment","value":"Chaotic Good"},{"label":"Favourite weather","value":"Sunshine with a chance of puddles"},{"label":"Glows at golden hour","value":""},{"label":"Loves a detour","value":""},{"label":"Travels best with","value":"Someone who is running late and in no hurry"},{"label":"Remembers every doorway","value":""},{"label":"Power","value":"Turns a wrong turn into the best part of the day"}]', 'published', 1, 640, NULL, 1793491200, 1793491200),
(2, 2, 'Tidewalker', 'Always a little damp', 'Collected on a grey afternoon at low tide and still being finished. It flashes electric blue in the sun and goes quietly dark in the shade.', NULL, '[{"label":"Hums in the rain","value":""},{"label":"Never quite dry","value":""},{"label":"Always finds the sea","value":""},{"label":"Dislikes dry land","value":""}]', 'published', 0, 7, 5, 1793491200, 1793491200),
(3, 3, 'Cinder Lantern, Keeper of the Coldest Nights', 'Kept the lights on through the longest winter, and only ever asked for a warm windowsill', 'The coldest-looking rune in the collection and, strangely, the warmest to hold. It was left outside the lighthouse in early September and had been carried to the harbour wall within a fortnight.

Finders say it glows a little redder towards evening, and that it is happiest on a windowsill or a harbour wall, anywhere its light can be seen from far away.', '2026-09-03', '[{"label":"Blessing","value":"Warmth on the coldest night"},{"label":"Curse","value":"Cannot stand being left in the dark"},{"label":"Alignment","value":"Lawful Good"},{"label":"Watches the harbour","value":""}]', 'published', 0, 12500, NULL, 1793491200, 1793491200),
(4, NULL, NULL, NULL, 'A draft that must never be public.', NULL, '[]', 'draft', 0, 1, NULL, 1793491200, 1793491200),
(5, 4, 'Wren', 'Small, quick and gone before you noticed', 'Released at the bird hide on Millbrook Pond and picked up by a walker within the week. Its finder kept it on a shelf, so this rune has retired.', '2026-08-15', '[]', 'archived', 0, 3, NULL, 1793491200, 1793491200);

INSERT INTO events (id, stone_id, type, source, status, occurred_at, place, body, created_at, moderated_at) VALUES
(1, 1, 'released', 'admin', 'approved', 1793491200, 'Bandstand, Greenfield Park', NULL, 1793491200, 1793491200),
(2, 1, 'found', 'public', 'approved', 1793750400, 'Library steps', 'Found it on my way to work and left it somewhere warm.', 1793750400, 1793754000),
(3, 1, 'found', 'public', 'pending', 1793923200, 'Canal bridge', 'Spotted it by the railings.', 1793923200, NULL),
(4, 1, 'found', 'public', 'rejected', 1794009600, 'Station car park', 'Not for the public.', 1794009600, 1794012000),
(5, 2, 'note', 'admin', 'approved', 1793836800, NULL, 'Still being painted: a third coat of glaze.', 1793836800, 1793836800),
(6, 3, 'released', 'admin', 'approved', 1788393600, 'Lighthouse car park', NULL, 1788393600, 1788393600),
(7, 3, 'found', 'public', 'approved', 1789257600, 'Harbour wall', 'It was too pretty to leave in the rain.', 1789257600, 1789261200),
(8, 5, 'released', 'admin', 'approved', 1786752000, 'Bird hide, Millbrook Pond', NULL, 1786752000, 1786752000),
(9, 5, 'found', 'public', 'approved', 1787356800, 'Millbrook village green', 'Could not bring myself to put it back. Sorry!', 1787356800, 1787360400);

INSERT INTO images (id, stone_id, event_id, role, status, sort_order, alt, width, height, large_bytes, thumb_bytes, sha256, created_at) VALUES
('SeedPortraitRuneNo0001', 1, NULL, 'portrait', 'approved', 0, 'A green stone painted with a mossy triangle', 800, 1000, 6208, 1922, '6ae5d83ebf00c77b54964c0a547ef1f8c1b7518e13850a96733c6ef04f9f8ed7', 1793491200),
('SeedPortraitRuneNo0002', 2, NULL, 'portrait', 'approved', 0, 'A blue stone painted with a teardrop', 800, 1000, 7310, 2444, 'f56c56bd552d9e4d82549cc0b8c44f686d7e0a4f5d2c10dbda969c98e7a430e4', 1793491200),
('SeedPortraitRuneNo0003', 3, NULL, 'portrait', 'approved', 0, 'An orange stone painted with a four-pointed star', 800, 1000, 8524, 2810, '506139d0e5770c73015809ccee70f3f937f8ad925820a43ea093c08363240a5a', 1793491200),
('SeedPortraitRuneNo0004', 4, NULL, 'portrait', 'approved', 0, 'A purple stone painted with a circle', 800, 1000, 7942, 2608, '45393dbf1985b2c1e14c8f2f4cff77786fc1623f98348b4eab557153b8b5594b', 1793491200),
('SeedPortraitRuneNo0005', 5, NULL, 'portrait', 'approved', 0, 'A grey-green stone painted with a crescent moon', 800, 1000, 8198, 3996, '69fff7789220bb7ad3f98589d95424442162b2ba62ba3ffc4be30c3a8fdf299b', 1793491200),
('SeedJourneyPhotoNo0001', 1, 2, 'journey', 'approved', 0, 'The stone on a cafe window ledge', 1000, 750, 5504, 1820, 'cf1807565c1ef7362a19b1ddbbc742723ac387c44aefe6be54eb15797fa87468', 1793750400),
('SeedJourneyPhotoNo0002', 1, 3, 'journey', 'pending', 0, 'The stone by canal railings', 1000, 750, 6650, 2284, '269b13be6e185364daac64eba698adf84ae979571e734bf13dbe0daddd31ee08', 1793923200);
