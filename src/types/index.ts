// Domain types shared by every concept. Shapes mirror what a future Express + TypeScript
// REST API would return, so swapping the mock layer for fetch() calls keeps these intact.

export type ID = string;

export type CoffeeType = "espresso" | "pour-over" | "cold brew" | "matcha" | "chai" | "hojicha" | "drip";
export type Atmosphere = "cozy" | "bright & airy" | "laptop-friendly" | "lively" | "quiet" | "outdoor" | "minimalist" | "plant-filled";
export type Amenity = "wifi" | "outlets" | "outdoor seating" | "pet friendly" | "oat milk" | "pastries" | "accessible" | "restroom";
export type Price = 1 | 2 | 3;

export interface Photo {
  id: ID;
  url: string; // base url; use photoUrl() to size it
  alt: string;
}

export interface MenuItem {
  name: string;
  price: number;
  note?: string;
  signature?: boolean;
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

// day 0 = sunday. null = closed that day. times are "hh:mm" 24h.
export type Hours = Array<{ open: string; close: string } | null>;

export interface Cafe {
  id: ID;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  neighborhood: string;
  city: string;
  address: string;
  coords: { lat: number; lng: number };
  price: Price | null; // null = nobody has told us yet
  coffeeTypes: CoffeeType[];
  atmosphere: Atmosphere[];
  amenities: Amenity[];
  tags: string[];
  photos: Photo[];
  hours: Hours; // empty = not known yet
  menu: MenuSection[];
  roaster?: string;
  founded?: number;
  website?: string;
  phone?: string;
}

export interface User {
  id: ID;
  handle: string;
  name: string;
  avatar: string;
  city: string;
  bio: string;
  // a "coffee identity": the drink and vibe someone is known for
  usualOrder: string;
  tasteTags: string[];
  joined: string; // iso date
}

export interface Review {
  id: ID;
  cafeId: ID;
  userId: ID;
  createdAt: string; // iso
  updatedAt?: string;
  text: string;
  favoriteDrink: string;
  atmosphereNote?: string;
  recommendation?: string; // "order this / sit here / go when..."
  rating?: 1 | 2 | 3 | 4 | 5; // optional by design: sharing > scoring
  photos: Photo[];
  vibes: string[];
}

export interface Collection {
  id: ID;
  ownerId: ID;
  name: string;
  description: string;
  emoji: string;
  cafeIds: ID[];
  isPublic: boolean;
  createdAt: string;
}

export interface Filters {
  coffeeTypes: CoffeeType[];
  atmosphere: Atmosphere[];
  price: Price[];
  amenities: Amenity[];
  openNow: boolean;
}

export interface SearchParams {
  q: string;
  city?: string;
  filters: Filters;
}

export type ActivityItem =
  | { kind: "review"; id: ID; at: string; userId: ID; cafeId: ID; review: Review }
  | { kind: "collection"; id: ID; at: string; userId: ID; collection: Collection }
  | { kind: "save"; id: ID; at: string; userId: ID; cafeId: ID };

// ---- what the Express API sends, used by both the web app and the phone app

export interface ApiCafe {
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

export interface ApiUser {
  id: ID;
  name: string;
  handle: string;
  image: string | null;
  joined: string;
}
