import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { SEED_COLLECTIONS, SEED_SAVED } from "../data/collections";
import { SEED_REVIEWS } from "../data/reviews";
import { ME_ID, SEED_FOLLOWING } from "../data/users";
import { isRealCafe, send, type AccountData } from "../lib/api";
import { storage } from "../lib/storage";
import type { Collection, ID, Review, User } from "../types";

// One store for every concept, so a cafe saved in concept 1 is saved in concept 4 too:
// that makes side-by-side comparison honest. Persisted to localStorage under one key.
//
// With an `account`, the same state belongs to a signed-in person: anything about a real cafe is also
// written to the database, and the database wins on load.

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

const seedForAccount = (): DemoState => ({
  saved: {},
  collections: SEED_COLLECTIONS.filter((c) => c.ownerId !== ME_ID),
  reviews: SEED_REVIEWS.filter((r) => r.userId !== ME_ID),
  following: [],
});

const accountKey = (id: ID) => `cafe-luvrs:account:${id}`;

/** the database decides everything about real cafes; saves of sample cafes only exist in this browser */
function withAccount(local: DemoState, a: AccountData): DemoState {
  const mine = a.user.id;
  const sampleIds = (id: ID) => local.collections.find((c) => c.id === id)?.cafeIds.filter((c) => !isRealCafe(c)) ?? [];
  return {
    following: local.following,
    saved: { ...Object.fromEntries(Object.entries(local.saved).filter(([id]) => !isRealCafe(id))), ...a.saved },
    collections: [...a.collections.map((c) => ({ ...c, cafeIds: [...c.cafeIds, ...sampleIds(c.id)] })), ...local.collections.filter((c) => c.ownerId !== mine)],
    reviews: [...a.reviews, ...local.reviews.filter((r) => !(r.userId === mine && isRealCafe(r.cafeId)))],
  };
}

/** the requests that bring the database from `prev` to `next` */
function changes(prev: DemoState, next: DemoState, mine: ID): Array<() => Promise<unknown>> {
  const out: Array<() => Promise<unknown>> = [];
  const put = (path: string, body?: unknown) => out.push(() => send("PUT", `/api/me/${path}`, body));
  const del = (path: string) => out.push(() => send("DELETE", `/api/me/${path}`));

  for (const id of Object.keys(next.saved)) if (isRealCafe(id) && !prev.saved[id]) put(`saved/${id}`);
  for (const id of Object.keys(prev.saved)) if (isRealCafe(id) && !next.saved[id]) del(`saved/${id}`);

  const lists = (s: DemoState) => s.collections.filter((c) => c.ownerId === mine);
  for (const c of lists(prev)) if (!next.collections.some((x) => x.id === c.id)) del(`collections/${c.id}`);
  for (const c of lists(next)) {
    if (prev.collections.includes(c)) continue;
    put(`collections/${c.id}`, { name: c.name, description: c.description, emoji: c.emoji, isPublic: c.isPublic, cafeIds: c.cafeIds.filter(isRealCafe) });
  }

  const reviews = (s: DemoState) => s.reviews.filter((r) => r.userId === mine && isRealCafe(r.cafeId));
  for (const r of reviews(prev)) if (!next.reviews.some((x) => x.id === r.id)) del(`reviews/${r.id}`);
  for (const r of reviews(next)) {
    if (prev.reviews.includes(r)) continue;
    const { cafeId, text, favoriteDrink, atmosphereNote, recommendation, rating, vibes, photos } = r;
    put(`reviews/${r.id}`, { cafeId, text, favoriteDrink, atmosphereNote, recommendation, rating, vibes, photos });
  }
  return out;
}

type Action =
  | { type: "replace"; state: DemoState }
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
    case "replace":
      return a.state;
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

// crypto.randomUUID needs https; this also works over plain http on the local network
const uid = () => {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + x.toString(16).padStart(2, "0")).join("");
};

export type ReviewDraft = Omit<Review, "id" | "userId" | "createdAt" | "updatedAt"> & { id?: ID };
export type CollectionDraft = Pick<Collection, "name" | "description" | "emoji" | "isPublic"> & { cafeIds?: ID[] };

export interface StoreApi {
  state: DemoState;
  meId: ID;
  /** the signed-in person, or null in the demo */
  account: User | null;
  /** other people's reviews from the database; shown, never stored */
  addReviews: (reviews: Review[]) => void;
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

export function AppStoreProvider({ children, account, onSyncError }: { children: ReactNode; account?: AccountData; onSyncError?: () => void }) {
  const meId = account?.user.id ?? ME_ID;
  const key = account ? accountKey(meId) : STORE_KEY;
  const [own, dispatch] = useReducer(reducer, undefined, () => (account ? withAccount(storage.get(key, seedForAccount()), account) : storage.get<DemoState>(key, seed())));

  useEffect(() => storage.set(key, own), [key, own]);

  // what the database already has; everything after it still has to be sent
  const synced = useRef(own);
  const queue = useRef(Promise.resolve());
  const seenAccount = useRef(account);
  useEffect(() => {
    if (!account) return;
    if (seenAccount.current !== account) {
      // reloaded after a failed write: take the database's version
      seenAccount.current = account;
      synced.current = withAccount(own, account);
      dispatch({ type: "replace", state: synced.current });
      return;
    }
    const work = changes(synced.current, own, meId);
    synced.current = own;
    if (!work.length) return;
    // one at a time, so save then unsave arrive in that order
    queue.current = queue.current.then(async () => {
      try {
        for (const run of work) await run();
      } catch (error) {
        console.warn("could not save to your account", error);
        onSyncError?.();
      }
    });
  }, [own, account, meId, onSyncError]);

  const [community, setCommunity] = useState<Review[]>([]);
  const addReviews = useCallback((rs: Review[]) => setCommunity((old) => [...old.filter((r) => !rs.some((x) => x.cafeId === r.cafeId || x.id === r.id)), ...rs]), []);
  const state = useMemo(() => {
    const others = community.filter((r) => r.userId !== meId && !own.reviews.some((x) => x.id === r.id));
    return others.length ? { ...own, reviews: [...own.reviews, ...others] } : own;
  }, [own, community, meId]);

  // keep tabs in sync: saving in one concept tab shows up in another
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) window.location.reload();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);

  const isSaved = useCallback((id: ID) => Boolean(state.saved[id]), [state.saved]);
  const isFollowing = useCallback((id: ID) => state.following.includes(id), [state.following]);

  const api = useMemo<StoreApi>(
    () => ({
      state,
      meId,
      account: account?.user ?? null,
      addReviews,
      isSaved,
      isFollowing,
      toggleSave: (cafeId) => {
        dispatch({ type: "toggleSave", cafeId });
        return !state.saved[cafeId];
      },
      createCollection: (d) => {
        const c: Collection = { id: uid(), ownerId: meId, cafeIds: d.cafeIds ?? [], createdAt: new Date().toISOString(), name: d.name, description: d.description, emoji: d.emoji, isPublic: d.isPublic };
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
          : { ...d, id: uid(), userId: meId, createdAt: now };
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
    [state, meId, account, addReviews, isSaved, isFollowing],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore(): StoreApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside <AppStoreProvider>");
  return v;
}
