// small phone-only state helpers: recent searches, pull-to-refresh re-ranking, and a one-shot
// "open this cafe on its reviews tab" hand-off from the composer.
import { useCallback, useState } from "react";
import { storage } from "../../../lib/storage";

// ---------------------------------------------------------------- recent searches
const RECENT_KEY = "cafe-luvrs:c2:recent";
const RECENT_MAX = 8;

export function useRecentSearches() {
  const [items, setItems] = useState<string[]>(() => storage.get<string[]>(RECENT_KEY, []));
  const write = useCallback((fn: (xs: string[]) => string[]) => {
    setItems((xs) => {
      const next = fn(xs);
      storage.set(RECENT_KEY, next);
      return next;
    });
  }, []);
  return {
    items,
    add: useCallback((t: string) => {
      const v = t.trim().toLowerCase();
      if (v) write((xs) => [v, ...xs.filter((x) => x !== v)].slice(0, RECENT_MAX));
    }, [write]),
    remove: useCallback((t: string) => write((xs) => xs.filter((x) => x !== t)), [write]),
    clear: useCallback(() => write(() => []), [write]),
  };
}

// ---------------------------------------------------------------- re-ranking on refresh
// a stable hash in [0, 1): the same seed always gives the same order, a new seed a new one
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
};

/** nudges scores by a seeded jitter so a pull to refresh visibly re-ranks close calls */
export function reRank<T>(xs: T[], id: (x: T) => string, score: (x: T, i: number) => number, seed: number, spread = 4): T[] {
  if (!seed) return xs;
  return xs
    .map((x, i) => ({ x, s: score(x, i) + hash(`${id(x)}:${seed}`) * spread }))
    .sort((a, b) => b.s - a.s)
    .map((o) => o.x);
}

// ---------------------------------------------------------------- composer -> cafe hand-off
// after posting, the composer pops back to the cafe; the cafe screen then opens its reviews tab once
let pendingReviewsTab: string | null = null;
export const showReviewsNext = (cafeId: string) => {
  pendingReviewsTab = cafeId;
};
export const takeReviewsNext = (cafeId: string) => {
  if (pendingReviewsTab !== cafeId) return false;
  pendingReviewsTab = null;
  return true;
};
