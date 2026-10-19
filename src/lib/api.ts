// The mock API. Every function here is named after the REST endpoint it will become once the
// Express + TypeScript backend exists; swap the body for `fetch(...)` and the hooks keep working.
//
//   GET  /api/cafes?q=&city=&filters=   -> fetchCafes
//   GET  /api/cafes/:id                 -> fetchCafe
//   GET  /api/users/:id                 -> fetchUser
//
// Writes (reviews, saves, collections, follows) go through the AppStore, which persists them to
// localStorage for now; each store action notes its future endpoint.

import { CAFES } from "../data/cafes";
import { USERS } from "../data/users";
import type { Cafe, SearchParams, User } from "../types";
import { searchCafes } from "./search";

// a little latency so loading states are real, not theoretical
const LATENCY = { min: 220, max: 520 };
const wait = () => new Promise((r) => setTimeout(r, LATENCY.min + Math.random() * (LATENCY.max - LATENCY.min)));

export async function fetchCafes(params: SearchParams): Promise<Cafe[]> {
  await wait();
  return searchCafes(CAFES, params);
}

export async function fetchCafe(idOrSlug: string): Promise<Cafe | null> {
  await wait();
  return CAFES.find((c) => c.id === idOrSlug || c.slug === idOrSlug) ?? null;
}

export async function fetchUser(id: string): Promise<User | null> {
  await wait();
  return USERS.find((u) => u.id === id || u.handle === id) ?? null;
}

// synchronous lookups for data that is already "in the client cache"
export const getCafe = (idOrSlug: string) => CAFES.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
export const getUser = (idOrHandle: string) => USERS.find((u) => u.id === idOrHandle || u.handle === idOrHandle);
