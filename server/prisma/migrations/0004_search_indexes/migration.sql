-- one indexed column to search, instead of joining four on every request
ALTER TABLE cafes ADD COLUMN search_text text NOT NULL GENERATED ALWAYS AS (
  lower(name || ' ' || coalesce(address, '') || ' ' || city || ' ' || replace(kind, '_', ' '))
) STORED;
CREATE INDEX cafes_search_text_idx ON cafes USING gin (search_text gin_trgm_ops);

-- the order for browsing: confident listings first, chains last. the import keeps it up to date
ALTER TABLE cafes ADD COLUMN browse_rank double precision NOT NULL DEFAULT 0;
UPDATE cafes c SET browse_rank = s.confidence - CASE
    WHEN c.brand IS NOT NULL OR c.name IN (SELECT name FROM cafes GROUP BY name HAVING count(*) > 3) THEN 1 ELSE 0 END
  FROM cafe_sources s WHERE s.cafe_id = c.id AND s.is_primary;
CREATE INDEX cafes_browse_idx ON cafes (browse_rank DESC, id);
DROP INDEX cafes_metro_idx;
CREATE INDEX cafes_metro_browse_idx ON cafes (metro, browse_rank DESC, id);
ANALYZE cafes;
