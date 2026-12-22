-- the city people filter by: brooklyn and queens both belong to "new york"
ALTER TABLE cafes ADD COLUMN metro text;
UPDATE cafes SET metro = 'san francisco';
ALTER TABLE cafes ALTER COLUMN metro SET NOT NULL;
CREATE INDEX cafes_metro_idx ON cafes (metro);
