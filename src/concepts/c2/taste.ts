import { CAFES, getUser } from "../../hooks/useSelectors";
import type { DemoState } from "../../store/AppStore";
import type { Cafe, ID } from "../../types";

// Concept-local ranking for "for you" and "trending". Pure functions over the shared store state,
// so the lists react instantly when you save or review something.

const traits = (c: Cafe) => new Set<string>([...c.coffeeTypes, ...c.atmosphere, ...c.tags]);

const overlap = (a: Cafe, b: Cafe) => {
  const tb = traits(b);
  return [...traits(a)].filter((t) => tb.has(t));
};

export interface Pick {
  cafe: Cafe;
  why: string;
  score: number;
}

export function rankForYou(state: DemoState, meId: ID, tasteTags: string[], limit = 6): Pick[] {
  const reviewed = new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId));
  const sources: Array<{ cafe: Cafe; verb: "saved" | "reviewed" }> = [
    ...CAFES.filter((c) => reviewed.has(c.id)).map((cafe) => ({ cafe, verb: "reviewed" as const })),
    ...CAFES.filter((c) => state.saved[c.id] && !reviewed.has(c.id)).map((cafe) => ({ cafe, verb: "saved" as const })),
  ];
  const follow = new Set(state.following);

  return CAFES.filter((c) => !reviewed.has(c.id))
    .map((cafe) => {
      let best: { name: string; verb: string; shared: string[] } | null = null;
      let score = 0;
      for (const s of sources) {
        if (s.cafe.id === cafe.id) continue;
        const shared = overlap(cafe, s.cafe);
        score += shared.length;
        if (!best || shared.length > best.shared.length) best = { name: s.cafe.name, verb: s.verb, shared };
      }
      const tagHits = tasteTags.filter((t) => traits(cafe).has(t) || cafe.tags.some((x) => t.includes(x))).length;
      score += tagHits * 2;
      const friendReviews = state.reviews.filter((r) => r.cafeId === cafe.id && follow.has(r.userId));
      score += friendReviews.length * 1.5;

      let why: string;
      if (best && best.shared.length >= 2) why = `because you ${best.verb} ${best.name} · both ${best.shared.slice(0, 2).join(", ")}`;
      else if (friendReviews.length) why = `${getUser(friendReviews[0].userId)?.name ?? "a friend"} loved the ${friendReviews[0].favoriteDrink}`;
      else if (best && best.shared.length) why = `because you ${best.verb} ${best.name}`;
      else why = cafe.tagline;
      if (state.saved[cafe.id]) why = `on your wishlist · ${why}`;
      return { cafe, why, score };
    })
    .sort((a, b) => b.score - a.score || a.cafe.name.localeCompare(b.cafe.name))
    .slice(0, limit);
}

// trending = recent review momentum in a city, with saves from people you follow as a tiebreak
export function rankTrending(state: DemoState, city: string, now = new Date()) {
  const recent = (iso: string) => (now.getTime() - new Date(iso).getTime()) / 86400000 < 45;
  return CAFES.filter((c) => c.city === city)
    .map((cafe) => {
      const rs = state.reviews.filter((r) => r.cafeId === cafe.id);
      const momentum = rs.filter((r) => recent(r.updatedAt ?? r.createdAt)).length * 2 + rs.length;
      const drinks = new Map<string, number>();
      rs.forEach((r) => drinks.set(r.favoriteDrink, (drinks.get(r.favoriteDrink) ?? 0) + 1));
      const top = [...drinks.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      return { cafe, momentum, why: top ? `people are ordering the ${top}` : cafe.tagline };
    })
    .sort((a, b) => b.momentum - a.momentum);
}
