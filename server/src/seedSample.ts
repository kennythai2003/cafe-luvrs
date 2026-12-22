// Loads a few real San Francisco shops from a file: enough to run the tests without downloading the
// full dataset. Source: Overture Maps (CDLA-Permissive-2.0, Apache-2.0).
import "dotenv/config";
import { readFile } from "node:fs/promises";
import pg from "pg";
import { rankPlaces, savePlace, type Place } from "./places.js";

const places: Place[] = JSON.parse(await readFile(new URL("../test/fixtures/places.json", import.meta.url), "utf8"));
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
for (const place of places) await savePlace(db, place, "San Francisco");
await rankPlaces(db);
await db.end();
console.log(`seeded ${places.length} places`);
