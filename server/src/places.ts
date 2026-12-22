// Writes places from open data into the database, merging duplicate listings.
import type pg from "pg";

export interface Place {
  id: string;
  name: string;
  kind: string;
  brand: string | null;
  address: string | null;
  city: string | null;
  region: string | null;
  postcode: string | null;
  website: string | null;
  phone: string | null;
  lng: number;
  lat: number;
  confidence: number;
}

export async function savePlace(db: pg.Client, p: Place, area: string): Promise<"added" | "updated" | "duplicate"> {
  const values = [p.name, p.kind, p.brand, p.address, p.city ?? area, p.region, p.postcode, p.website, p.phone, p.lng, p.lat, area.toLowerCase()];
  const known = await db.query("SELECT cafe_id, is_primary FROM cafe_sources WHERE source = 'overture' AND source_id = $1", [p.id]);
  if (known.rowCount) {
    if (!known.rows[0].is_primary) return "duplicate";
    await db.query(
      `UPDATE cafes SET name = $1, kind = $2, brand = $3, address = $4, city = $5, region = $6, postcode = $7,
         website = $8, phone = $9, location = ST_MakePoint($10, $11)::geography, metro = $12, updated_at = now() WHERE id = $13`,
      [...values, known.rows[0].cafe_id],
    );
    return "updated";
  }

  // the same shop is often listed twice; the higher-confidence listing arrives first and wins
  const twin = await db.query(
    `SELECT id FROM cafes WHERE ST_DWithin(location, ST_MakePoint($1, $2)::geography, 100) AND similarity(name, $3) > 0.6
     ORDER BY similarity(name, $3) DESC LIMIT 1`,
    [p.lng, p.lat, p.name],
  );
  const cafeId: string =
    twin.rows[0]?.id ??
    (
      await db.query(
        `INSERT INTO cafes (name, kind, brand, address, city, region, postcode, website, phone, location, metro)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, ST_MakePoint($10, $11)::geography, $12) RETURNING id`,
        values,
      )
    ).rows[0].id;
  await db.query("INSERT INTO cafe_sources (source, source_id, cafe_id, is_primary, confidence) VALUES ('overture', $1, $2, $3, $4)", [
    p.id,
    cafeId,
    !twin.rowCount,
    p.confidence,
  ]);
  return twin.rowCount ? "duplicate" : "added";
}

/** run after a batch: confident listings first, chains last. many chain listings have no brand, so a
 *  name used by several shops counts as one */
export async function rankPlaces(db: pg.Client) {
  await db.query(`
    UPDATE cafes c SET browse_rank = s.confidence - CASE
        WHEN c.brand IS NOT NULL OR c.name IN (SELECT name FROM cafes GROUP BY name HAVING count(*) > 3) THEN 1 ELSE 0 END
      FROM cafe_sources s WHERE s.cafe_id = c.id AND s.is_primary`);
}
