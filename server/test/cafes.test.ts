// Runs against the local database: import San Francisco or run `npm run seed:sample` first.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

after(() => prisma.$disconnect());
const get = (path: string) => request(app).get(path);

test("lists cafes with a total and honours limit", async () => {
  const { status, body } = await get("/api/cafes?city=san francisco&limit=5");
  assert.equal(status, 200);
  assert.equal(body.cafes.length, 5);
  assert.ok(body.total > 20);
  assert.ok(body.cafes.every((c: { metro: string }) => c.metro === "san francisco"));
});

test("search matches name and street, and forgives a typo", async () => {
  const street = await get("/api/cafes?q=bakery mission st&city=san francisco");
  assert.ok(street.body.total > 0);
  const typo = await get("/api/cafes?q=tartne");
  assert.ok(typo.body.cafes.some((c: { name: string }) => /tartine/i.test(c.name)));
});

test("wildcards and quotes in a search are plain text", async () => {
  assert.equal((await get("/api/cafes?q=%25%25%25")).body.total, 0);
  assert.equal((await get("/api/cafes?q=" + encodeURIComponent("'; DROP TABLE cafes; --"))).status, 200);
});

test("near sorts by distance", async () => {
  const { body } = await get("/api/cafes?near=37.7599,-122.4194&limit=10");
  const d = body.cafes.map((c: { lat: number; lng: number }) => Math.hypot((c.lat - 37.7599) * 111, (c.lng + 122.4194) * 88));
  assert.ok(d[0] < 0.1);
  assert.ok(d[9] >= d[0]);
});

test("fetches one cafe, 404s a missing one and 400s bad input", async () => {
  const [first] = (await get("/api/cafes?limit=1")).body.cafes;
  assert.equal((await get(`/api/cafes/${first.id}`)).body.name, first.name);
  assert.equal((await get("/api/cafes/00000000-0000-4000-8000-000000000000")).status, 404);
  assert.equal((await get("/api/cafes/nope")).status, 400);
  assert.equal((await get("/api/cafes?near=here")).status, 400);
});
