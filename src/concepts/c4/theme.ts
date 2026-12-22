// concept 4, "visual discovery": shared tokens, paths and small helpers.
// palette from broken colour: unmixed complements laid side by side (orange beside violet,
// gold beside lilac). never blend them into gradients; place them next to each other.
import type { Atmosphere, Cafe, Photo } from "../../types";
import { PHOTOS } from "../../data/photos";

export const base = "/concept/4";

export const to = {
  home: () => base,
  search: (qs = "") => `${base}/search${qs ? `?${qs}` : ""}`,
  cafe: (id: string) => `${base}/cafe/${id}`,
  review: (id: string) => `${base}/cafe/${id}/review`,
  saved: () => `${base}/saved`,
  collection: (id: string) => `${base}/collections/${id}`,
  person: (id: string) => `${base}/people/${id}`,
  me: () => `${base}/me`,
};

export const C = {
  linen: "#f4efe6",
  linen2: "#ebe3d4",
  ink: "#24213a",
  violet: "#4b4a8c",
  orange: "#e98a4f",
  rose: "#c64b4b",
  gold: "#f2c46d",
  lilac: "#a99bd8",
  sage: "#7f9a6a",
};

// complementary pairs used for dab clusters; each cluster reads as one "broken" colour
export const DAB_SETS = {
  dusk: [C.orange, C.violet, C.gold, C.lilac],
  rose: [C.rose, C.sage, C.gold, C.violet],
  sun: [C.gold, C.lilac, C.orange, C.violet],
  leaf: [C.sage, C.rose, C.lilac, C.gold],
} as const;
export type DabSet = keyof typeof DAB_SETS;

// a stable dab colour for any word, so a tag always wears the same dab
const DAB_ORDER = [C.orange, C.violet, C.rose, C.gold, C.lilac, C.sage];
export const dabFor = (s: string) => DAB_ORDER[[...s].reduce((a, ch) => a + ch.charCodeAt(0), 0) % DAB_ORDER.length];
export const setFor = (s: string): DabSet => (["dusk", "rose", "sun", "leaf"] as const)[[...s].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 4];

// "explore by mood": big image tiles that open search with an atmosphere filter
export const MOODS: Array<{ mood: Atmosphere; photo: Photo; line: string }> = [
  { mood: "cozy", photo: PHOTOS.frenchPressWindow, line: "lamps on, rain outside" },
  { mood: "bright & airy", photo: PHOTOS.whiteArches, line: "tall windows, slow mornings" },
  { mood: "plant-filled", photo: PHOTOS.gardenCafe, line: "a greenhouse with a grinder" },
  { mood: "lively", photo: PHOTOS.busyCafe, line: "a happy hum and a long line" },
  { mood: "quiet", photo: PHOTOS.windowSeat, line: "one chapter, one cup" },
  { mood: "outdoor", photo: PHOTOS.streetTerrace, line: "sidewalk stools, sun on the cup" },
];

export const cover = (cafe: Cafe | undefined) => cafe?.photos[0];

// masonry rhythm: a repeating set of crops so the wall never looks like a grid
const RHYTHM: Array<[number, number]> = [[4, 5], [1, 1], [3, 4], [4, 3], [2, 3], [1, 1], [4, 5], [3, 2]];
export const rhythm = (i: number) => RHYTHM[i % RHYTHM.length];

export const CITY_SHORT: Record<string, string> = { "los angeles": "la", "san francisco": "sf", "new york": "ny" };
