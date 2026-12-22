DROP INDEX stones_number;
CREATE UNIQUE INDEX stones_live_number ON stones (number) WHERE visibility IN ('published', 'archived');
