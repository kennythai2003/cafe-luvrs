import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { SEED_COLLECTIONS, SEED_SAVED } from "../data/collections";
import { SEED_REVIEWS } from "../data/reviews";
import { ME_ID, SEED_FOLLOWING } from "../data/users";
import { storage } from "../lib/storage";
import type { Collection, ID, Review } from "../types";

// One store for every concept, so a cafe saved in concept 1 is saved in concept 4 too:
// that makes side-by-side comparison honest. Persisted to localStorage under one key.

export const STORE_KEY = "cafe-luvrs:demo:v1";

export interface DemoState {
  saved: Record<ID, string>; // cafeId -> iso date saved
  collections: Collection[];
  reviews: Review[];
  following: ID[];
}

const seed = (): DemoState => ({
  saved: Object.fromEntries(SEED_SAVED.map((id, i) => [id, new Date(Date.UTC(2026, 9, 10 - i)).toISOString()])),
  collections: SEED_COLLECTIONS,
  reviews: SEED_REVIEWS,
  following: SEED_FOLLOWING,
});

type Action =
  | { type: "toggleSave"; cafeId: ID }
  | { type: "createCollection"; collection: Collection }
  | { type: "updateCollection"; id: ID; patch: Partial<Pick<Collection, "name" | "description" | "emoji" | "isPublic">> }
  | { type: "deleteCollection"; id: ID }
  | { type: "restoreCollection"; collection: Collection }
  | { type: "toggleInCollection"; id: ID; cafeId: ID }
  | { type: "upsertReview"; review: Review }
  | { type: "deleteReview"; id: ID }
  | { type: "toggleFollow"; userId: ID }
  | { type: "reset" };

function reducer(s: DemoState, a: Action): DemoState {
  switch (a.type) {
    case "toggleSave": {
      const saved = { ...s.saved };
      if (saved[a.cafeId]) delete saved[a.cafeId];
      else saved[a.cafeId] = new Date().toISOString();
      return { ...s, saved };
    }
    case "createCollection":
      return { ...s, collections: [a.collection, ...s.collections] };
    case "updateCollection":
      return { ...s, collections: s.collections.map((c) => (c.id === a.id ? { ...c, ...a.patch } : c)) };
    case "restoreCollection":
      // decided here, against current state: an undo closure only holds the state from when it was made
      return s.collections.some((c) => c.id === a.collection.id) ? s : { ...s, collections: [a.collection, ...s.collections] };
    case "deleteCollection":
      return { ...s, collections: s.collections.filter((c) => c.id !== a.id) };
    case "toggleInCollection":
      return {
        ...s,
        collections: s.collections.map((c) =>
          c.id !== a.id ? c : { ...c, cafeIds: c.cafeIds.includes(a.cafeId) ? c.cafeIds.filter((x) => x !== a.cafeId) : [...c.cafeIds, a.cafeId] },
        ),
      };
    case "upsertReview": {
      const exists = s.reviews.some((r) => r.id === a.review.id);
      return { ...s, reviews: exists ? s.reviews.map((r) => (r.id === a.review.id ? a.review : r)) : [a.review, ...s.reviews] };
    }
    case "deleteReview":
      return { ...s, reviews: s.reviews.filter((r) => r.id !== a.id) };
    case "toggleFollow":
      return { ...s, following: s.following.includes(a.userId) ? s.following.filter((x) => x !== a.userId) : [...s.following, a.userId] };
    case "reset":
      return seed();
  }
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export type ReviewDraft = Omit<Review, "id" | "userId" | "createdAt" | "updatedAt"> & { id?: ID };
export type CollectionDraft = Pick<Collection, "name" | "description" | "emoji" | "isPublic"> & { cafeIds?: ID[] };

export interface StoreApi {
  state: DemoState;
  meId: ID;
  isSaved: (cafeId: ID) => boolean;
  isFollowing: (userId: ID) => boolean;
  /** POST|DELETE /api/me/saved/:cafeId — returns the new saved state */
  toggleSave: (cafeId: ID) => boolean;
  /** POST /api/me/collections */
  createCollection: (d: CollectionDraft) => Collection;
  /** PATCH /api/me/collections/:id */
  updateCollection: (id: ID, patch: Partial<CollectionDraft>) => void;
  /** DELETE /api/me/collections/:id */
  deleteCollection: (id: ID) => void;
  /** PUT|DELETE /api/me/collections/:id/cafes/:cafeId — returns true if now in the collection */
  toggleInCollection: (collectionId: ID, cafeId: ID) => boolean;
  /** POST /api/cafes/:id/reviews  or  PATCH /api/reviews/:id */
  saveReview: (d: ReviewDraft) => Review;
  /** DELETE /api/reviews/:id */
  deleteReview: (id: ID) => void;
  /** undo for deleteReview: puts the exact review back (same id and dates) */
  restoreReview: (review: Review) => void;
  /** undo for deleteCollection: puts the exact collection back (same id) */
  restoreCollection: (collection: Collection) => void;
  /** POST|DELETE /api/users/:id/follow — returns the new following state */
  toggleFollow: (userId: ID) => boolean;
  /** clears every local change and restores the seed data */
  resetDemo: () => void;
}

const Ctx = createContext<StoreApi | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => storage.get<DemoState>(STORE_KEY, seed()));

  useEffect(() => storage.set(STORE_KEY, state), [state]);

  // keep tabs in sync: saving in one concept tab shows up in another
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORE_KEY) window.location.reload();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const isSaved = useCallback((id: ID) => Boolean(state.saved[id]), [state.saved]);
  const isFollowing = useCallback((id: ID) => state.following.includes(id), [state.following]);

  const api = useMemo<StoreApi>(
    () => ({
      state,
      meId: ME_ID,
      isSaved,
      isFollowing,
      toggleSave: (cafeId) => {
        dispatch({ type: "toggleSave", cafeId });
        return !state.saved[cafeId];
      },
      createCollection: (d) => {
        const c: Collection = { id: uid("col"), ownerId: ME_ID, cafeIds: d.cafeIds ?? [], createdAt: new Date().toISOString(), name: d.name, description: d.description, emoji: d.emoji, isPublic: d.isPublic };
        dispatch({ type: "createCollection", collection: c });
        return c;
      },
      updateCollection: (id, patch) => dispatch({ type: "updateCollection", id, patch }),
      deleteCollection: (id) => dispatch({ type: "deleteCollection", id }),
      toggleInCollection: (id, cafeId) => {
        dispatch({ type: "toggleInCollection", id, cafeId });
        const col = state.collections.find((c) => c.id === id);
        return !(col?.cafeIds.includes(cafeId) ?? false);
      },
      saveReview: (d) => {
        const prev = d.id ? state.reviews.find((r) => r.id === d.id) : undefined;
        const now = new Date().toISOString();
        const review: Review = prev
          ? { ...prev, ...d, id: prev.id, userId: prev.userId, createdAt: prev.createdAt, updatedAt: now }
          : { ...d, id: uid("r"), userId: ME_ID, createdAt: now };
        dispatch({ type: "upsertReview", review });
        return review;
      },
      deleteReview: (id) => dispatch({ type: "deleteReview", id }),
      restoreReview: (review) => dispatch({ type: "upsertReview", review }),
      restoreCollection: (collection) => dispatch({ type: "restoreCollection", collection }),
      toggleFollow: (userId) => {
        dispatch({ type: "toggleFollow", userId });
        return !state.following.includes(userId);
      },
      resetDemo: () => dispatch({ type: "reset" }),
    }),
    [state, isSaved, isFollowing],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore(): StoreApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside <AppStoreProvider>");
  return v;
}
