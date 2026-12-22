import type { Amenity, Atmosphere, Cafe, CoffeeType, Filters, Price, SearchParams } from "../types";
import { openState } from "./format";

export const COFFEE_TYPES: CoffeeType[] = ["espresso", "pour-over", "cold brew", "matcha", "hojicha", "chai", "drip"];
export const ATMOSPHERES: Atmosphere[] = ["cozy", "bright & airy", "laptop-friendly", "lively", "quiet", "outdoor", "minimalist", "plant-filled"];
export const PRICES: Price[] = [1, 2, 3];
export const AMENITIES: Amenity[] = ["wifi", "outlets", "outdoor seating", "pet friendly", "oat milk", "pastries", "accessible", "restroom"];

export const EMPTY_FILTERS: Filters = { coffeeTypes: [], atmosphere: [], price: [], amenities: [], openNow: false };

export const activeFilterCount = (f: Filters) =>
  f.coffeeTypes.length + f.atmosphere.length + f.price.length + f.amenities.length + (f.openNow ? 1 : 0);

// toggle a value inside one of the array-valued filter groups
export function toggleFilter<K extends "coffeeTypes" | "atmosphere" | "price" | "amenities">(
  f: Filters,
  key: K,
  value: Filters[K][number],
): Filters {
  const list = f[key] as Array<Filters[K][number]>;
  const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  return { ...f, [key]: next };
}

const haystack = (c: Cafe) =>
  [c.name, c.tagline, c.neighborhood, c.city, c.address, ...c.tags, ...c.coffeeTypes, ...c.atmosphere, ...c.menu.flatMap((s) => s.items.map((i) => i.name))]
    .join(" ")
    .toLowerCase();

// every word of the query must appear somewhere (name, place, tags, menu); filters are AND across
// groups and OR within a group, which is what people expect from chip filters.
export function searchCafes(cafes: Cafe[], { q, city, filters: f }: SearchParams, now = new Date()): Cafe[] {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return cafes.filter((c) => {
    if (city && c.city !== city) return false;
    if (words.length) {
      const h = haystack(c);
      if (!words.every((w) => h.includes(w))) return false;
    }
    if (f.coffeeTypes.length && !f.coffeeTypes.some((t) => c.coffeeTypes.includes(t))) return false;
    if (f.atmosphere.length && !f.atmosphere.some((t) => c.atmosphere.includes(t))) return false;
    if (f.price.length && (!c.price || !f.price.includes(c.price))) return false;
    if (f.amenities.length && !f.amenities.every((t) => c.amenities.includes(t))) return false;
    if (f.openNow && !openState(c, now).open) return false;
    return true;
  });
}

// quick suggestions for a search box: cafes, neighborhoods and tags that start with / contain q
export function suggest(cafes: Cafe[], q: string) {
  const s = q.toLowerCase().trim();
  if (!s) return { cafes: [], places: [], tags: [] };
  const places = Array.from(new Set(cafes.flatMap((c) => [c.neighborhood, c.city]))).filter((p) => p.includes(s)).slice(0, 4);
  const tags = Array.from(new Set(cafes.flatMap((c) => c.tags))).filter((t) => t.includes(s)).slice(0, 4);
  return { cafes: cafes.filter((c) => c.name.includes(s)).slice(0, 4), places, tags };
}
