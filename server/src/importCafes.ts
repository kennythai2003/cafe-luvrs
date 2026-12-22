// Fills the database from Overture Maps open data. Safe to rerun: rows are matched on Overture's id.
//   npm run import:cafes -- "San Francisco"
import "dotenv/config";
import { DuckDBInstance } from "@duckdb/node-api";
import pg from "pg";
import { rankPlaces, savePlace, type Place } from "./places.js";

const RELEASE = process.env.OVERTURE_RELEASE ?? "2026-12-16.0";
const MIN_CONFIDENCE = 0.7;

// west, south, east, north
const AREAS: Record<string, [number, number, number, number]> = {
  "San Francisco": [-122.52, 37.7, -122.35, 37.84],
  "Los Angeles": [-118.67, 33.7, -118.15, 34.34],
  "New York": [-74.05, 40.55, -73.7, 40.92],
};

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

const area = process.argv[2] ?? "San Francisco";
if (!AREAS[area]) throw new Error(`Unknown area "${area}". Choose one of: ${Object.keys(AREAS).join(", ")}`);

const places = await readPlaces(AREAS[area]);
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const counts = { added: 0, updated: 0, duplicate: 0 };
try {
  await db.query("BEGIN");
  for (const place of places) counts[await savePlace(db, place, area)]++;
  await rankPlaces(db);
  await db.query("COMMIT");
} catch (error) {
  await db.query("ROLLBACK");
  throw error;
} finally {
  await db.end();
}
console.log(`${area}: read ${places.length}`, counts);
