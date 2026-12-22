import express, { type ErrorRequestHandler } from "express";
import { z } from "zod";
import { cafes } from "./cafes.js";
import { prisma } from "./db.js";

export const app = express();
app.disable("x-powered-by");

// the load balancer will use this to decide whether a copy can take traffic
app.get("/api/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});
app.use("/api/cafes", cafes);
app.use((_req, res) => {
  res.status(404).json({ error: "not found" });
});

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof z.ZodError) {
    res.status(400).json({ error: "bad request", issues: err.issues.map((i) => ({ field: i.path.join("."), message: i.message })) });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "something went wrong" });
};
app.use(onError);
