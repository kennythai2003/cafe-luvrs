// Load test for the production images. Start them first: docker compose --profile full up -d --build
//   npm i --no-save autocannon && node infra/load/load.mjs
// The last run kills one api copy after 10 seconds, then starts it again.
import { execSync } from "node:child_process";
import autocannon from "autocannon";

const url = "http://localhost:8080";
const { cafes } = await (await fetch(`${url}/api/cafes?limit=50`)).json();
const searches = ["tartine", "mission st", "bakery", "ritual", "cafe", "roasters"];
const requests = [
  ...cafes.slice(0, 12).map((c) => `/api/cafes/${c.id}`),
  ...searches.map((q) => `/api/cafes?q=${encodeURIComponent(q)}&city=san%20francisco`),
  "/api/cafes?near=37.76,-122.42&limit=20",
  "/api/cafes?city=new%20york",
].map((path) => ({ path }));

async function run(name, options) {
  const r = await autocannon({ url, requests, ...options });
  console.log(`${name}: ${Math.round(r.requests.average)} req/s, p50 ${r.latency.p50} ms, p99 ${r.latency.p99} ms, ${r["2xx"]} ok, ${r.non2xx + r.errors} failed`);
}

await run("warm-up", { connections: 10, duration: 5 });
await run("100 req/s", { connections: 20, duration: 30, overallRate: 100 });
await run("as fast as possible", { connections: 50, duration: 20 });
setTimeout(() => execSync("docker kill cafe-luvrs-api-1"), 10_000);
await run("100 req/s, one copy killed", { connections: 20, duration: 30, overallRate: 100 });
execSync("docker start cafe-luvrs-api-1");
