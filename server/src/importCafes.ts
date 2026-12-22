// Fills the database from Overture Maps open data. Safe to rerun: rows are matched on Overture's id.
//   npm run import:cafes -- "San Francisco"
import "dotenv/config";
import { DuckDBInstance } from "@duckdb/node-api";
import pg from "pg";

const RELEASE = process.env.OVERTURE_RELEASE ?? "2026-12-16.0";
const MIN_CONFIDENCE = 0.7;

// west, south, east, north
const AREAS: Record<string, [number, number, number, number]> = {
  "San Francisco": [-122.52, 37.7, -122.35, 37.84],
  "Los Angeles": [-118.67, 33.7, -118.15, 34.34],
  "New York": [-74.05, 40.55, -73.7, 40.92],
};

interface Place {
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

async function readPlaces([west, south, east, north]: [number, number, number, number]): Promise<Place[]> {
  const duck = await (await DuckDBInstance.create()).connect();
  await duck.run("INSTALL httpfs; LOAD httpfs; SET s3_region = 'us-west-2'");
  const result = await duck.runAndReadAll(`
    SELECT id, names.primary AS name, taxonomy.primary AS kind, brand.names.primary AS brand,
      addresses[1].freeform AS address, addresses[1].locality AS city, addresses[1].region AS region,
      addresses[1].postcode AS postcode, websites[1] AS website, phones[1] AS phone,
      bbox.xmin::DOUBLE AS lng, bbox.ymin::DOUBLE AS lat, confidence
    FROM read_parquet('s3://overturemaps-us-west-2/release/${RELEASE}/theme=places/type=place/*')
    WHERE bbox.xmin BETWEEN ${west} AND ${east} AND bbox.ymin BETWEEN ${south} AND ${north}
      AND (basic_category IN ('coffee_shop', 'cafe') OR taxonomy.primary LIKE '%baker%')
      AND confidence >= ${MIN_CONFIDENCE}
      AND operating_status IS DISTINCT FROM 'permanently_closed'
      AND names.primary IS NOT NULL
    ORDER BY confidence DESC, id`);
  return result.getRowObjectsJson() as unknown as Place[];
}

async function savePlace(db: pg.Client, p: Place, area: string): Promise<"added" | "updated" | "duplicate"> {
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

const area = process.argv[2] ?? "San Francisco";
if (!AREAS[area]) throw new Error(`Unknown area "${area}". Choose one of: ${Object.keys(AREAS).join(", ")}`);

const places = await readPlaces(AREAS[area]);
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const counts = { added: 0, updated: 0, duplicate: 0 };
try {
  await db.query("BEGIN");
  for (const place of places) counts[await savePlace(db, place, area)]++;
  await db.query("COMMIT");
} catch (error) {
  await db.query("ROLLBACK");
  throw error;
} finally {
  await db.end();
}
console.log(`${area}: read ${places.length}`, counts);
