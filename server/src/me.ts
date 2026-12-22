// Everything that belongs to the signed-in person. The client picks ids for lists and reviews, so
// every write is a PUT that can be retried safely.
import { Router } from "express";
import { z } from "zod";
import { requireUser } from "./auth.js";
import { prisma } from "./db.js";
import { publicUser, reviewJson } from "./reviews.js";

export const me = Router();
me.use(requireUser);

const uuid = z.uuid();

me.get("/", async (_req, res) => {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: res.locals.userId },
    include: { saves: true, reviews: true, collections: { include: { items: { orderBy: { position: "asc" } } }, orderBy: { createdAt: "desc" } } },
  });
  res.json({
    user: publicUser(user),
    saved: Object.fromEntries(user.saves.map((s) => [s.cafeId, s.savedAt])),
    reviews: user.reviews.map(reviewJson),
    collections: user.collections.map(({ items, ...c }) => ({ ...c, cafeIds: items.map((i) => i.cafeId) })),
  });
});

me.put("/saved/:cafeId", async (req, res) => {
  const key = { userId: res.locals.userId as string, cafeId: uuid.parse(req.params.cafeId) };
  await prisma.save.upsert({ where: { userId_cafeId: key }, create: key, update: {} });
  res.sendStatus(204);
});

me.delete("/saved/:cafeId", async (req, res) => {
  await prisma.save.deleteMany({ where: { userId: res.locals.userId, cafeId: uuid.parse(req.params.cafeId) } });
  res.sendStatus(204);
});

const collectionBody = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(300).default(""),
  emoji: z.string().max(16).default(""),
  isPublic: z.boolean(),
  cafeIds: z.array(uuid).max(500).transform((ids) => [...new Set(ids)]),
});

me.put("/collections/:id", async (req, res) => {
  const id = uuid.parse(req.params.id);
  const ownerId: string = res.locals.userId;
  const { cafeIds, ...fields } = collectionBody.parse(req.body);
  const ok = await prisma.$transaction(async (tx) => {
    const existing = await tx.collection.findUnique({ where: { id } });
    if (existing && existing.ownerId !== ownerId) return false;
    await tx.collection.upsert({ where: { id }, create: { id, ownerId, ...fields }, update: fields });
    await tx.collectionItem.deleteMany({ where: { collectionId: id } });
    await tx.collectionItem.createMany({ data: cafeIds.map((cafeId, position) => ({ collectionId: id, cafeId, position })) });
    return true;
  });
  if (ok) res.sendStatus(204);
  else res.status(404).json({ error: "list not found" });
});

me.delete("/collections/:id", async (req, res) => {
  await prisma.collection.deleteMany({ where: { id: uuid.parse(req.params.id), ownerId: res.locals.userId } });
  res.sendStatus(204);
});

const reviewBody = z.object({
  cafeId: uuid,
  text: z.string().trim().min(20).max(1200),
  favoriteDrink: z.string().trim().min(1).max(120),
  atmosphereNote: z.string().trim().max(200).optional(),
  recommendation: z.string().trim().max(300).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  vibes: z.array(z.string().trim().min(1).max(40)).max(5),
  // until uploads exist, photos come from the built-in library
  photos: z.array(z.object({ id: z.string().max(80), url: z.url().startsWith("https://images.unsplash.com/"), alt: z.string().max(300) })).max(4),
});

me.put("/reviews/:id", async (req, res) => {
  const id = uuid.parse(req.params.id);
  const userId: string = res.locals.userId;
  const body = reviewBody.parse(req.body);
  const existing = await prisma.review.findUnique({ where: { id } });
  if (existing && (existing.userId !== userId || existing.cafeId !== body.cafeId)) {
    res.status(404).json({ error: "review not found" });
    return;
  }
  // clearing an optional answer must clear it here too
  const fields = { ...body, atmosphereNote: body.atmosphereNote ?? null, recommendation: body.recommendation ?? null, rating: body.rating ?? null };
  const review = await prisma.review.upsert({ where: { id }, create: { id, userId, ...fields }, update: { ...fields, editedAt: new Date() } });
  res.json(reviewJson(review));
});

me.delete("/reviews/:id", async (req, res) => {
  await prisma.review.deleteMany({ where: { id: uuid.parse(req.params.id), userId: res.locals.userId } });
  res.sendStatus(204);
});
