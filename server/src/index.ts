import { app } from "./app.js";
import { prisma } from "./db.js";

const port = Number(process.env.PORT ?? 3001);
const server = app.listen(port, () => console.log(`api on http://localhost:${port}`));

// when a container is replaced, finish the requests in flight before leaving
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => {
    server.close(() => void prisma.$disconnect().then(() => process.exit(0)));
    server.closeIdleConnections();
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}
