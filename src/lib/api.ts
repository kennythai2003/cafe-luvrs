// The client for the Express API in /server.
//
//   GET /api/cafes?q=&city=&ids=&limit=  -> fetchCafes, preloadCafes
//   GET /api/cafes/:id                   -> fetchCafe
//
// If the API is not running, search falls back to the fictional sample cafes, so the design
// concepts still open on their own. People, reviews, saves and lists are still sample data in the
// AppStore (localStorage); each store action notes its future endpoint.

import { CAFES } from "../data/cafes";
import { USERS } from "../data/users";
import type { Cafe, ID, SearchParams, User } from "../types";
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
export const getUser = (idOrHandle: string): User | undefined => USERS.find((u) => u.id === idOrHandle || u.handle === idOrHandle);
