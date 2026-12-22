import { Router } from "express";
import { z } from "zod";
import { prisma } from "./db.js";
import { Prisma } from "./generated/client.js";
import { publicUser, reviewJson } from "./reviews.js";

export interface CafeRow {
  id: string;
  name: string;
  kind: string;
  brand: string | null;
  address: string | null;
  city: string;
  metro: string;
  region: string | null;
  website: string | null;
  phone: string | null;
  lat: number;
  lng: number;
}

const listQuery = z.object({
  q: z.string().trim().max(100).default(""),
  city: z.string().trim().toLowerCase().max(60).optional(),
  // "lat,lng": sorts by distance
  near: z
    .string()
    .regex(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/, "use lat,lng")
    .transform((v) => v.split(",").map(Number) as [number, number])
    .refine(([lat, lng]) => Math.abs(lat) <= 90 && Math.abs(lng) <= 180, "out of range")
    .optional(),
  ids: z
    .string()
    .transform((v) => v.split(","))
    .pipe(z.array(z.uuid()).max(200))
    .optional(),
  limit: z.coerce.number().int().min(1).max(200).default(60),
  offset: z.coerce.number().int().min(0).max(10_000).default(0),
});

const COLUMNS = Prisma.sql`c.id, c.name, c.kind, c.brand, c.address, c.city, c.metro, c.region, c.website, c.phone,
  ST_Y(c.location::geometry) AS lat, ST_X(c.location::geometry) AS lng`;

const escapeLike = (s: string) => s.replace(/[\\%_]/g, "\\$&");

export const cafes = Router();

cafes.get("/", async (req, res) => {
  const { q, city, near, ids, limit, offset } = listQuery.parse(req.query);
  const where = [Prisma.sql`TRUE`];
  if (city) where.push(Prisma.sql`c.metro = ${city}`);
  if (ids) where.push(Prisma.sql`c.id = ANY(${ids}::uuid[])`);

  const page = async (matches: Prisma.Sql[]) => {
    const filter = Prisma.join([...where, ...matches], " AND ");
    const order = near
      ? Prisma.sql`c.location <-> ST_MakePoint(${near[1]}, ${near[0]})::geography`
      : q
        ? Prisma.sql`similarity(c.name, ${q}) DESC`
        : Prisma.sql`c.browse_rank DESC`;
    const [rows, [{ total }]] = await Promise.all([
      prisma.$queryRaw<CafeRow[]>`SELECT ${COLUMNS} FROM cafes c WHERE ${filter} ORDER BY ${order}, c.id LIMIT ${limit} OFFSET ${offset}`,
      prisma.$queryRaw<[{ total: number }]>`SELECT count(*)::int AS total FROM cafes c WHERE ${filter}`,
    ]);
    return { cafes: rows, total };
  };

  // every word must appear somewhere in the name, street, city or kind
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const exact = await page(words.map((w) => Prisma.sql`c.search_text LIKE ${`%${escapeLike(w)}%`}`));
  // only when nothing matches is it worth scanning for a misspelt name
  res.json(exact.total || !q ? exact : await page([Prisma.sql`word_similarity(${q}, c.name) >= 0.5`]));
});

cafes.get("/:id", async (req, res) => {
  const id = z.uuid().parse(req.params.id);
  const [row] = await prisma.$queryRaw<CafeRow[]>`SELECT ${COLUMNS} FROM cafes c WHERE c.id = ${id}::uuid`;
  if (!row) {
    res.status(404).json({ error: "cafe not found" });
    return;
  }
  res.json(row);
});

cafes.get("/:id/reviews", async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { cafeId: z.uuid().parse(req.params.id) },
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  res.json({ reviews: reviews.map((r) => ({ ...reviewJson(r), author: publicUser(r.user) })) });
});
