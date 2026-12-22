// a playful "coffee personality" derived from useTasteProfile, plus earnable badges
import type { useTasteProfile } from "../../hooks/useSelectors";
import type { StickerId } from "./stickers";
import type { Flavour } from "./theme";

type Taste = ReturnType<typeof useTasteProfile>;

interface Persona {
  label: string;
  blurb: string;
  sticker: StickerId;
  flavour: Flavour;
}

const BY_DRINK: Array<[RegExp, Persona]> = [
  [/matcha|usucha|hojicha/, { label: "the matcha mystic", blurb: "whisked, green and always zen. you can taste ceremony grade from across the room.", sticker: "leaf", flavour: "matcha" }],
  [/cortado|flat white/, { label: "the cortado commuter", blurb: "small, strong, on the way somewhere. baristas know your order by the door chime.", sticker: "cup", flavour: "caramel" }],
  [/chai/, { label: "the chai charmer", blurb: "cardamom in your veins and a soft spot for anything spiced.", sticker: "sparkle", flavour: "caramel" }],
  [/pour-over|v60|gesha|chemex|sidra|guji/, { label: "the pour-over poet", blurb: "you read tasting notes like poetry and ask what came off the roaster monday.", sticker: "sparkle", flavour: "blueberry" }],
  [/iced|cold brew|tonic/, { label: "the cold brew cruiser", blurb: "ice clinking, sun out, sidewalk seat. it's always summer somewhere.", sticker: "sun", flavour: "blueberry" }],
  [/french press|drip|batch/, { label: "the slow-sip scribbler", blurb: "a bottomless cup, a corner table and nowhere to be.", sticker: "laptop", flavour: "strawberry" }],
  [/espresso/, { label: "the espresso spark", blurb: "tiny cup, big energy. in and out before the crema settles.", sticker: "cup", flavour: "caramel" }],
];

const BY_TYPE: Record<string, Persona> = {
  matcha: BY_DRINK[0][1],
  hojicha: BY_DRINK[0][1],
  chai: BY_DRINK[2][1],
  "pour-over": BY_DRINK[3][1],
  "cold brew": BY_DRINK[4][1],
  drip: BY_DRINK[5][1],
  espresso: BY_DRINK[6][1],
};

const VIBE_LINE: Record<string, string> = {
  cozy: "happiest in a cozy corner",
  quiet: "drawn to quiet rooms",
  lively: "loves a buzzing room",
  "laptop-friendly": "here for a laptop day",
  "plant-filled": "surrounded by plants",
  "bright & airy": "chasing good light",
  outdoor: "always picks the patio",
  minimalist: "into clean, calm spaces",
};

export function personaFor(t: Taste): Persona & { vibe?: string } {
  const vibe = t.atmosphere[0] ? VIBE_LINE[t.atmosphere[0][0]] : undefined;
  const drink = t.drinks.map(([d]) => d).join(" ");
  const hit = BY_DRINK.find(([re]) => re.test(drink));
  if (hit) return { ...hit[1], vibe };
  // espresso is on nearly every menu, so only fall back to it when nothing else stands out
  const types = t.coffeeTypes.map(([k]) => k);
  const pick = types.find((k) => k !== "espresso") ?? types[0];
  if (pick && BY_TYPE[pick]) return { ...BY_TYPE[pick], vibe };
  return { label: "the curious sipper", blurb: "still exploring, still tasting. every cafe is a first date.", sticker: "cat", flavour: "strawberry", vibe };
}

export interface Badge {
  id: string;
  label: string;
  hint: string;
  sticker: StickerId;
  earned: boolean;
}

export function badgesFor(t: Taste, extra: { lists: number; following: number; stickers?: number }): Badge[] {
  return [
    { id: "first", label: "first sip", hint: "write your first luv letter", sticker: "cup", earned: t.reviewCount >= 1 },
    { id: "regular", label: "a true regular", hint: "write 3 luv letters", sticker: "heart", earned: t.reviewCount >= 3 },
    { id: "explorer", label: "neighborhood hopper", hint: "visit cafes in 3 neighborhoods", sticker: "sun", earned: t.neighborhoods.length >= 3 },
    { id: "lists", label: "list maker", hint: "make 2 lists", sticker: "sparkle", earned: extra.lists >= 2 },
    { id: "social", label: "social butterfly", hint: "follow 4 luvrs", sticker: "cat", earned: extra.following >= 4 },
    ...(extra.stickers !== undefined ? [{ id: "slap", label: "sticker slapper", hint: "slap a sticker on a cafe", sticker: "croissant" as StickerId, earned: extra.stickers >= 1 }] : []),
  ];
}
