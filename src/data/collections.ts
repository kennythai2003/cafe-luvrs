import type { Collection } from "../types";
import { ME_ID } from "./users";

export const SEED_COLLECTIONS: Collection[] = [
  { id: "col-me-laptop", ownerId: ME_ID, name: "laptop days", description: "outlets, wifi, and nobody rushing you out.", emoji: "💻", cafeIds: ["c-ink", "c-gallery", "c-ember"], isPublic: true, createdAt: "2026-09-10T10:00:00Z" },
  { id: "col-me-matcha", ownerId: ME_ID, name: "matcha hunt", description: "green, whisked, worth the trip.", emoji: "🍵", cafeIds: ["c-ondo"], isPublic: false, createdAt: "2026-09-22T10:00:00Z" },
  { id: "col-maya-bakery", ownerId: "u-maya", name: "worth the bakery line", description: "pastry first, coffee a close second.", emoji: "🥐", cafeIds: ["c-dough", "c-arches", "c-brick"], isPublic: true, createdAt: "2026-10-03T10:00:00Z" },
  { id: "col-theo-light", ownerId: "u-theo", name: "light roast pilgrimages", description: "cafes that taste like fruit.", emoji: "🍒", cafeIds: ["c-cherry", "c-fern", "c-ember"], isPublic: true, createdAt: "2026-10-08T10:00:00Z" },
  { id: "col-june-quiet", ownerId: "u-june", name: "quiet & minimal", description: "pale wood, soft music, good tea.", emoji: "🤍", cafeIds: ["c-ondo", "c-arches", "c-cherry"], isPublic: true, createdAt: "2026-09-18T10:00:00Z" },
  { id: "col-sam-late", ownerId: "u-sam", name: "after dark", description: "open late, candles optional.", emoji: "🌙", cafeIds: ["c-moss", "c-gallery", "c-ink"], isPublic: true, createdAt: "2026-10-12T10:00:00Z" },
  { id: "col-iris-sun", ownerId: "u-iris", name: "good light only", description: "places that glow before noon.", emoji: "☀️", cafeIds: ["c-fern", "c-arches", "c-ferry"], isPublic: true, createdAt: "2026-10-01T10:00:00Z" },
];

// cafes "you" have on the wishlist at the start of the demo
export const SEED_SAVED = ["c-fern", "c-cherry", "c-moss"];

// mock "save" activity from friends, so feeds have more than just reviews
export const SEED_FRIEND_SAVES: Array<{ userId: string; cafeId: string; at: string }> = [
  { userId: "u-june", cafeId: "c-fern", at: "2026-10-17T18:00:00Z" },
  { userId: "u-maya", cafeId: "c-cherry", at: "2026-10-16T12:00:00Z" },
  { userId: "u-theo", cafeId: "c-moss", at: "2026-10-15T20:00:00Z" },
  { userId: "u-rafael", cafeId: "c-arches", at: "2026-10-14T09:00:00Z" },
  { userId: "u-ama", cafeId: "c-ondo", at: "2026-10-13T15:00:00Z" },
];
