import { toNodeHandler } from "better-auth/node";
import express, { type ErrorRequestHandler } from "express";
import { z } from "zod";
import { auth } from "./auth.js";
import { cafes } from "./cafes.js";
import { prisma } from "./db.js";
import { Prisma } from "./generated/client.js";
import { me } from "./me.js";

export const app = express();
app.disable("x-powered-by");

// the load balancer will use this to decide whether a copy can take traffic
app.get("/api/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});
// better-auth reads the raw body itself, so it comes before express.json
app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json({ limit: "100kb" }));
app.use("/api/cafes", cafes);
app.use("/api/me", me);
app.use((_req, res) => {
  res.status(404).json({ error: "not found" });
});

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof z.ZodError) {
    res.status(400).json({ error: "bad request", issues: err.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });
    return;
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    res.status(409).json({ error: "that already exists" });
    return;
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
    res.status(404).json({ error: "cafe not found" });
    return;
  }
  if (err?.type === "entity.parse.failed" || err?.type === "entity.too.large") {
    res.status(err.status).json({ error: "bad request" });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "something went wrong" });
};
app.use(onError);
