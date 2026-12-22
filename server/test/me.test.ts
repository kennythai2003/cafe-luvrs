// Creates two throwaway accounts in the local database and deletes them afterwards.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

const run = randomUUID().slice(0, 8);
const emails = [`ana-${run}@example.test`, `ben-${run}@example.test`];
const origin = process.env.BETTER_AUTH_URL!;
let ana: ReturnType<typeof request.agent>;
let ben: ReturnType<typeof request.agent>;
let cafeId: string;

async function signUp(email: string) {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/sign-up/email").set("Origin", origin).send({ email, password: "correct horse", name: email.split("-")[0] });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return agent;
}
const review = () => ({ cafeId, text: "a long enough review of a real place", favoriteDrink: "cortado", rating: 4, vibes: ["cozy"], photos: [] });

before(async () => {
  [ana, ben] = [await signUp(emails[0]), await signUp(emails[1])];
  cafeId = (await request(app).get("/api/cafes?limit=1")).body.cafes[0].id;
});
after(async () => {
  await prisma.user.deleteMany({ where: { email: { in: emails } } });
  await prisma.$disconnect();
});

test("signed-out people cannot read or write an account", async () => {
  assert.equal((await request(app).get("/api/me")).status, 401);
  assert.equal((await request(app).put(`/api/me/saved/${cafeId}`)).status, 401);
});

test("the wrong password is refused", async () => {
  const res = await request(app).post("/api/auth/sign-in/email").set("Origin", origin).send({ email: emails[0], password: "wrong password" });
  assert.equal(res.status, 401);
});

test("the phone app can sign in, and unknown apps cannot", async () => {
  const body = { email: emails[0], password: "correct horse" };
  const attempt = (origin: string) => request(app).post("/api/auth/sign-in/email").set("expo-origin", origin).set("Cookie", "x=1").send(body);
  const res = await attempt("cafeluvrs://");
  assert.equal(res.status, 200, JSON.stringify(res.body));
  const cookie = (res.headers["set-cookie"] as unknown as string[]).map((c) => c.split(";")[0]).join("; ");
  assert.equal((await request(app).get("/api/me").set("Cookie", cookie)).status, 200);
  assert.equal((await attempt("evil://")).status, 403);
});

test("saving twice keeps one save, and each account sees only its own", async () => {
  assert.equal((await ana.put(`/api/me/saved/${cafeId}`)).status, 204);
  assert.equal((await ana.put(`/api/me/saved/${cafeId}`)).status, 204);
  assert.deepEqual(Object.keys((await ana.get("/api/me")).body.saved), [cafeId]);
  assert.deepEqual((await ben.get("/api/me")).body.saved, {});
  await ana.delete(`/api/me/saved/${cafeId}`);
  assert.deepEqual((await ana.get("/api/me")).body.saved, {});
});

test("nobody can change or delete another person's list", async () => {
  const id = randomUUID();
  const list = { name: "mornings", description: "", emoji: "", isPublic: false, cafeIds: [cafeId, cafeId] };
  assert.equal((await ana.put(`/api/me/collections/${id}`).send(list)).status, 204);
  assert.equal((await ben.put(`/api/me/collections/${id}`).send({ ...list, name: "mine now" })).status, 404);
  await ben.delete(`/api/me/collections/${id}`);
  const [mine] = (await ana.get("/api/me")).body.collections;
  assert.equal(mine.name, "mornings");
  assert.deepEqual(mine.cafeIds, [cafeId]);
});

test("reviews are public, editable by their author only, and hide the email", async () => {
  const id = randomUUID();
  assert.equal((await ana.put(`/api/me/reviews/${id}`).send(review())).status, 200);
  assert.equal((await ben.put(`/api/me/reviews/${id}`).send(review())).status, 404);
  assert.equal((await ana.put(`/api/me/reviews/${randomUUID()}`).send(review())).status, 409);
  const edited = await ana.put(`/api/me/reviews/${id}`).send({ ...review(), rating: undefined });
  assert.equal(edited.body.rating, undefined);
  const res = await request(app).get(`/api/cafes/${cafeId}/reviews`);
  assert.ok(res.body.reviews.some((r: { id: string }) => r.id === id));
  assert.ok(!JSON.stringify(res.body).includes("@example.test"));
});

test("deleting an account removes everything it made", async () => {
  const email = `cy-${run}@example.test`;
  emails.push(email);
  const cy = await signUp(email);
  const id = randomUUID();
  assert.equal((await cy.put(`/api/me/reviews/${id}`).send(review())).status, 200);
  assert.equal((await cy.post("/api/auth/delete-user").set("Origin", origin).send({})).status, 200);
  assert.equal((await cy.get("/api/me")).status, 401);
  assert.equal(await prisma.review.count({ where: { id } }), 0);
  assert.equal(await prisma.user.count({ where: { email } }), 0);
});

test("bad input is a 400 and an unknown cafe is a 404", async () => {
  assert.equal((await ana.put(`/api/me/reviews/${randomUUID()}`).send({ ...review(), text: "short" })).status, 400);
  assert.equal((await ana.put(`/api/me/saved/${randomUUID()}`)).status, 404);
  assert.equal((await ana.put(`/api/me/collections/${randomUUID()}`).set("Content-Type", "application/json").send("{nope")).status, 400);
});
