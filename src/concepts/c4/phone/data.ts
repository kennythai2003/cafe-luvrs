// phone-only derived data: the wall of photos, a cafe's full photo set, a stable shuffle.
import { useMemo } from "react";
import { CAFES } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import type { Cafe, Review } from "../../../types";
import type { LightItem } from "../components/Lightbox";

export type WallMode = "for you" | "rooms" | "from visitors";

// a small seeded shuffle so "pull to refresh" rehangs the wall, and the order never jumps on re-render
export function shuffle<T>(xs: T[], seed: number): T[] {
  if (!seed) return xs;
  const out = [...xs];
  let s = seed * 9301 + 49297;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const dedupe = (xs: LightItem[]) => {
  const seen = new Set<string>();
  return xs.filter((x) => {
    const k = `${x.cafeId}:${x.photo.id}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

/** every photo on the discover wall: cafe photographs interleaved with photos visitors attached */
export function useWallItems(mode: WallMode, seed: number): LightItem[] {
  const { state } = useStore();
  return useMemo(() => {
    const rooms: LightItem[] = CAFES.flatMap((c) => c.photos.slice(0, 3).map((p) => ({ photo: p, cafeId: c.id })));
    const visitors: LightItem[] = state.reviews
      .filter((r) => r.photos.length)
      .flatMap((r) => r.photos.map((p) => ({ photo: p, cafeId: r.cafeId, userId: r.userId, note: `their favourite: ${r.favoriteDrink}` })));
    const pick = mode === "rooms" ? rooms : mode === "from visitors" ? visitors : rooms.flatMap((x, i) => [x, visitors[i]].filter(Boolean) as LightItem[]);
    return shuffle(dedupe(pick), seed).slice(0, 30);
  }, [state.reviews, mode, seed]);
}

/** all photos of a cafe: its own first, then everything visitors attached, without repeats */
export function useCafePhotos(cafe: Cafe | null, reviews: Review[]): LightItem[] {
  return useMemo(() => {
    if (!cafe) return [];
    const own: LightItem[] = cafe.photos.map((p) => ({ photo: p, cafeId: cafe.id }));
    const theirs: LightItem[] = reviews.flatMap((r) => r.photos.map((p) => ({ photo: p, cafeId: cafe.id, userId: r.userId, note: `their favourite: ${r.favoriteDrink}` })));
    const seen = new Set<string>();
    return [...own, ...theirs].filter((x) => (seen.has(x.photo.id) ? false : (seen.add(x.photo.id), true)));
  }, [cafe, reviews]);
}

/** copy a link for the "share" demo; resolves to whether the clipboard accepted it */
export async function copyLink(path: string) {
  try {
    await navigator.clipboard?.writeText(`${window.location.origin}${path}`);
    return true;
  } catch {
    return false;
  }
}
