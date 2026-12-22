// concept-only demo state that the shared store does not model: slapped stickers and list colours.
// a tiny external store per key, so every component reading it re-renders together.
import { useCallback, useSyncExternalStore } from "react";
import { storage } from "../../lib/storage";
import type { ID } from "../../types";
import type { StickerId } from "./stickers";
import type { Flavour } from "./theme";

function createLocal<T>(key: string, fallback: T) {
  let value = storage.get<T>(key, fallback);
  const subs = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) {
      value = next;
      storage.set(key, next);
      subs.forEach((s) => s());
    },
    subscribe(cb: () => void) {
      subs.add(cb);
      return () => subs.delete(cb);
    },
  };
}

// ---------------------------------------------------------------- stickers ("slap a sticker")
// demo feature: cafeId -> up to 3 stickers you slapped on it. lives only in this browser.
export const STICKER_KEY = "cafe-luvrs:c3:stickers";
const MAX_STICKERS = 3;
const stickerStore = createLocal<Record<ID, StickerId[]>>(STICKER_KEY, {});

export function useSlappedStickers() {
  const all = useSyncExternalStore(stickerStore.subscribe, stickerStore.get);
  const forCafe = useCallback((cafeId: ID) => all[cafeId] ?? [], [all]);
  // returns true when the sticker is now on the cafe
  const toggle = useCallback((cafeId: ID, id: StickerId) => {
    const cur = stickerStore.get()[cafeId] ?? [];
    const has = cur.includes(id);
    const next = has ? cur.filter((x) => x !== id) : [...cur, id].slice(-MAX_STICKERS);
    stickerStore.set({ ...stickerStore.get(), [cafeId]: next });
    return !has;
  }, []);
  const total = Object.values(all).reduce((a, xs) => a + xs.length, 0);
  return { all, forCafe, toggle, total, max: MAX_STICKERS };
}

// ---------------------------------------------------------------- list colours
// the shared Collection has an emoji but no colour, so concept 3 keeps its folder colours here.
const colourStore = createLocal<Record<ID, Flavour>>("cafe-luvrs:c3:list-colours", {});

export function useListColours() {
  const all = useSyncExternalStore(colourStore.subscribe, colourStore.get);
  const set = useCallback((id: ID, f: Flavour) => colourStore.set({ ...colourStore.get(), [id]: f }), []);
  return { all, set };
}
