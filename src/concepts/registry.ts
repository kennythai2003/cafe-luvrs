// The five design directions: what the gallery shows and what the comparison bar links between.
export interface ConceptMeta {
  n: 1 | 2 | 3 | 4 | 5;
  slug: string;
  name: string;
  tagline: string;
  direction: string;
  strengths: string[];
  type: string; // typography, as shown in the gallery
  swatches: string[];
}

export const CONCEPTS: ConceptMeta[] = [
  {
    n: 1,
    slug: "journal",
    name: "cafe journal",
    tagline: "a coffee diary painted in ink",
    direction:
      "warm xuan-paper cream, espresso-brown type and editorial spreads. every cafe becomes a journal entry, every review a handwritten note in the margin. illustrations are sumi-e ink paintings drawn in code with anidoodle, stroke by stroke.",
    strengths: ["editorial reading rhythm", "handwritten notes in the margins", "ink paintings that paint themselves"],
    type: "fraunces + caveat",
    swatches: ["#f3ede0", "#3b2a20", "#8a5a3c", "#b8352b"],
  },
  {
    n: 2,
    slug: "specialty",
    name: "modern specialty",
    tagline: "quiet, premium, typography-led",
    direction:
      "a beli-like minimal list-and-detail product: generous whitespace, a strict grid, big serif display type against crisp sans ui, and photography treated like a magazine. lists, not feeds; taste, not scores.",
    strengths: ["fastest to scan and compare", "precise grid and hierarchy", "feels like a premium native app"],
    type: "instrument serif + inter",
    swatches: ["#fafaf9", "#111111", "#6b6b6b", "#1f6f4a"],
  },
  {
    n: 3,
    slug: "playful",
    name: "playful community",
    tagline: "stickers, color, and a lot of heart",
    direction:
      "rounded cards, chunky type, bright drink-inspired colors (matcha, strawberry, oat, espresso) and stickers you can slap on cafes. friendly microcopy and bouncy, tactile interactions, polished rather than childish.",
    strengths: ["most delightful to use", "strong personality and microcopy", "makes saving and reviewing feel like play"],
    type: "fredoka + nunito",
    swatches: ["#fff6e9", "#ff6b8b", "#7cc36b", "#2d1b12"],
  },
  {
    n: 4,
    slug: "visual",
    name: "visual discovery",
    tagline: "an image-first gallery in broken colour",
    direction:
      "masonry photography, full-bleed heroes and visual storytelling, framed by impressionist oil paintings in anidoodle's broken-colour style: unmixed dabs of colour side by side, painted live on linen. browse by looking, not by reading.",
    strengths: ["most immersive browsing", "photos lead every decision", "a distinctive painterly identity"],
    type: "cormorant garamond + manrope",
    swatches: ["#f4efe6", "#4b4a8c", "#e98a4f", "#c64b4b"],
  },
  {
    n: 5,
    slug: "club",
    name: "social coffee club",
    tagline: "your friends are the algorithm",
    direction:
      "a community-first app built around an activity feed: who went where, what they ordered, shared collections and taste matches. profiles read like coffee identities, and every cafe shows which friends love it.",
    strengths: ["strongest social loop", "recommendations through people", "profiles with real personality"],
    type: "plus jakarta sans + jetbrains mono",
    swatches: ["#0f1115", "#f5f3ee", "#ff8a3d", "#7aa2ff"],
  },
];

export const conceptPath = (n: number, sub = "") => `/concept/${n}${sub ? `/${sub.replace(/^\//, "")}` : ""}`;
