// The client for the Express API in /server.
//
//   GET /api/cafes?q=&city=&ids=&limit=  -> fetchCafes, preloadCafes
//   GET /api/cafes/:id                   -> fetchCafe
//   GET /api/cafes/:id/reviews           -> fetchCafeReviews
//   GET /api/me                          -> fetchMe
//   PUT|DELETE /api/me/...               -> send (called by the AppStore)
//
// If the API is not running, search falls back to the fictional sample cafes, so the design
// concepts still open on their own. Signed out, saves, lists and reviews are a demo kept in
// this browser; signed in, the AppStore keeps them in the database.

import { CAFES } from "../data/cafes";
import { USERS } from "../data/users";
import type { Cafe, Collection, ID, Review, SearchParams, User } from "../types";
import { activeFilterCount, searchCafes } from "./search";

interface ApiCafe {
  id: ID;
  name: string;
  kind: string;
  address: string | null;
  city: string;
  region: string | null;
  website: string | null;
  phone: string | null;
  lat: number;
  lng: number;
}

export interface CafeResults {
  cafes: Cafe[];
  total: number;
  /** true when these are real shops from the database */
  live: boolean;
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
/** database cafes have uuids; sample cafes look like "c-fern" */
export const isRealCafe = (id: ID) => id.length === 36 && id.search(UUID) === 0;

// real cafes seen this session, so getCafe stays synchronous for saved lists and reviews
const seen = new Map<ID, Cafe>();

function fromApi(c: ApiCafe): Cafe {
  const kind = c.kind.replaceAll("_", " ");
  const address = c.address?.toLowerCase() ?? "";
  const city = c.city.toLowerCase();
  const cafe: Cafe = {
    id: c.id,
    slug: c.id,
    name: c.name.toLowerCase(),
    tagline: kind,
    description: "we know where it is, but nobody has written about it yet.",
    // the open data has no neighborhoods; the street tells you more than a blank would
    neighborhood: address || kind,
    city,
    address: [address, city, c.region?.toLowerCase().replace(/^us-/, "")].filter(Boolean).join(", "),
    coords: { lat: c.lat, lng: c.lng },
    price: null,
    coffeeTypes: [],
    atmosphere: [],
    amenities: [],
    tags: [],
    photos: [{ id: `art-${c.id}`, url: `/art/${c.kind.includes("baker") ? "sprig" : c.kind === "cafe" ? "cafe" : "cup"}.jpg`, alt: "an ink drawing; no photo of this shop yet" }],
    hours: [],
    menu: [],
    website: c.website && /^https?:/i.test(c.website) ? c.website : undefined,
    phone: c.phone ?? undefined,
  };
  seen.set(cafe.id, cafe);
  return cafe;
}

// real people seen this session, for the same reason
const people = new Map<ID, User>();

interface ApiUser {
  id: ID;
  name: string;
  handle: string;
  image: string | null;
  joined: string;
}

const initialAvatar = (name: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#d8cbb3"/><text x="48" y="62" text-anchor="middle" font-family="Georgia,serif" font-size="42" fill="#3b2a20">${[...name.toLowerCase()][0]?.replace(/[<&]/, "") ?? ""}</text></svg>`)}`;

function rememberUser(u: ApiUser): User {
  const user: User = { id: u.id, name: u.name, handle: u.handle, avatar: u.image ?? initialAvatar(u.name), city: "", bio: "", usualOrder: "", tasteTags: [], joined: u.joined };
  people.set(user.id, user);
  return user;
}

export interface AccountData {
  user: User;
  saved: Record<ID, string>;
  collections: Collection[];
  reviews: Review[];
}

/** the signed-in account, or null when signed out. throws if the api cannot be reached */
export async function fetchMe(): Promise<AccountData | null> {
  const res = await fetch("/api/me", { signal: AbortSignal.timeout(8000) });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`/api/me returned ${res.status}`);
  const me = (await res.json()) as Omit<AccountData, "user"> & { user: ApiUser };
  await preloadCafes(JSON.stringify([me.saved, me.collections, me.reviews]));
  return { ...me, user: rememberUser(me.user) };
}

export async function fetchCafeReviews(cafeId: ID): Promise<Review[]> {
  const page = await get<{ reviews: Array<Review & { author: ApiUser }> }>(`/api/cafes/${cafeId}/reviews`);
  return (page?.reviews ?? []).map(({ author, ...review }) => {
    rememberUser(author);
    return review;
  });
}

export async function send(method: "PUT" | "DELETE" | "POST", path: string, body?: unknown): Promise<unknown> {
  const res = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.message ?? data?.error ?? `${path} returned ${res.status}`), { code: data?.code as string | undefined });
  return data;
}

async function get<T>(path: string, params: Record<string, string | undefined> = {}): Promise<T | null> {
  const query = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])));
  const res = await fetch(`${path}?${query}`, { signal: AbortSignal.timeout(8000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${path} returned ${res.status}`);
  return res.json() as Promise<T>;
}

export async function fetchCafes(params: SearchParams): Promise<CafeResults> {
  try {
    const page = await get<{ cafes: ApiCafe[]; total: number }>("/api/cafes", { q: params.q, city: params.city });
    if (!page) throw new Error("/api/cafes is missing");
    // nobody has told us the hours, prices or vibe of real shops yet, so no filter can match them
    if (activeFilterCount(params.filters)) return { cafes: [], total: 0, live: true };
    return { cafes: page.cafes.map(fromApi), total: page.total, live: true };
  } catch (error) {
    console.warn("cafe api unavailable, showing sample cafes", error);
    const cafes = searchCafes(CAFES, params);
    return { cafes, total: cafes.length, live: false };
  }
}

export async function fetchCafe(idOrSlug: string): Promise<Cafe | null> {
  if (!isRealCafe(idOrSlug)) return getCafe(idOrSlug) ?? null;
  try {
    const cafe = await get<ApiCafe>(`/api/cafes/${idOrSlug}`);
    return cafe && fromApi(cafe);
  } catch (error) {
    console.warn("cafe api unavailable", error);
    return getCafe(idOrSlug) ?? null;
  }
}

/** loads every real cafe mentioned in `text` (saved state, the url) before the first render */
export async function preloadCafes(text: string) {
  const ids = [...new Set(text.match(UUID))].slice(0, 200);
  if (!ids.length) return;
  try {
    const page = await get<{ cafes: ApiCafe[] }>("/api/cafes", { ids: ids.join(","), limit: "200" });
    page?.cafes.forEach(fromApi);
  } catch (error) {
    console.warn("could not load saved cafes", error);
  }
}

// synchronous lookups for data that is already in the client cache
export const getCafe = (idOrSlug: string) => seen.get(idOrSlug) ?? CAFES.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
export const getUser = (idOrHandle: string): User | undefined => people.get(idOrHandle) ?? USERS.find((u) => u.id === idOrHandle || u.handle === idOrHandle);
