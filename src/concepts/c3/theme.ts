// concept 3 · playful coffee community. palette, routes and small shared helpers.
import type { Amenity, Atmosphere, CoffeeType, ID } from "../../types";

export const BASE = "/concept/3";
export const to = (p = "") => (p ? `${BASE}/${p.replace(/^\//, "")}` : BASE);

// drink-inspired palette. each "flavour" has a strong ink, a pastel tint and a mid tone.
export const C = {
  oat: "#fff6e9",
  espresso: "#2d1b12",
  strawberry: "#ff6b8b",
  matcha: "#7cc36b",
  caramel: "#f2b35a",
  blueberry: "#6f7cff",
  cream: "#fffdf8",
} as const;

export type Flavour = "strawberry" | "matcha" | "caramel" | "blueberry";
export const FLAVOURS: Flavour[] = ["strawberry", "matcha", "caramel", "blueberry"];

export const FLAVOUR: Record<Flavour, { ink: string; tint: string; mid: string; label: string }> = {
  strawberry: { ink: "#ff6b8b", tint: "#ffe3e9", mid: "#ffb3c3", label: "strawberry" },
  matcha: { ink: "#7cc36b", tint: "#e4f4dc", mid: "#b9e2ab", label: "matcha" },
  caramel: { ink: "#f2b35a", tint: "#fdecd0", mid: "#f8d39b", label: "caramel" },
  blueberry: { ink: "#6f7cff", tint: "#e5e7ff", mid: "#b7bdff", label: "blueberry" },
};

// stable flavour for any id, so a cafe or list keeps its colour everywhere
export const flavourOf = (id: ID): Flavour => FLAVOURS[[...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % FLAVOURS.length];

// the chunky sticker outline + offset shadow, used deliberately on hero elements only
export const STICKER_EDGE = "border-2 border-[#2d1b12] shadow-[4px_4px_0_#2d1b12]";
export const STICKER_EDGE_SM = "border-2 border-[#2d1b12] shadow-[2px_2px_0_#2d1b12]";

export const PRICE_LABEL: Record<number, string> = { 1: "$ easy", 2: "$$ treat", 3: "$$$ splurge" };

export const AMENITY_LABEL: Record<Amenity, string> = {
  wifi: "wifi",
  outlets: "outlets",
  "outdoor seating": "outdoor seats",
  "pet friendly": "pets welcome",
  "oat milk": "oat milk",
  pastries: "pastries",
  accessible: "step-free",
  restroom: "restroom",
};

export const COFFEE_FLAVOUR: Record<CoffeeType, Flavour> = {
  espresso: "caramel",
  "pour-over": "blueberry",
  "cold brew": "blueberry",
  matcha: "matcha",
  chai: "caramel",
  hojicha: "matcha",
  drip: "strawberry",
};

export const ATMOS_FLAVOUR: Record<Atmosphere, Flavour> = {
  cozy: "strawberry",
  "bright & airy": "caramel",
  "laptop-friendly": "blueberry",
  lively: "strawberry",
  quiet: "blueberry",
  outdoor: "matcha",
  minimalist: "caramel",
  "plant-filled": "matcha",
};

export const cx = (...xs: Array<string | false | null | undefined>) => xs.filter(Boolean).join(" ");
