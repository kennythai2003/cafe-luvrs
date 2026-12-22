import { useMemo } from "react";
import { CAFES } from "../data/cafes";
import { SEED_FRIEND_SAVES } from "../data/collections";
import { ME_ID, USERS } from "../data/users";
import { getCafe, getUser, isRealCafe } from "../lib/api";
import { useStore } from "../store/AppStore";
import type { ActivityItem, Cafe, Collection, ID, Review, User } from "../types";

// Derived, read-only views over the store + seed data. Every concept builds its UI from these.

export const sortNewest = <T extends { createdAt: string }>(xs: T[]) => [...xs].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export function useCafeReviews(cafeId: ID | undefined) {
  const { state, meId } = useStore();
  return useMemo(() => {
    const all = sortNewest(state.reviews.filter((r) => r.cafeId === cafeId));
    return { all, mine: all.find((r) => r.userId === meId) ?? null };
  }, [state.reviews, cafeId, meId]);
}

export function useUserReviews(userId: ID | undefined) {
  const { state } = useStore();
  return useMemo(() => sortNewest(state.reviews.filter((r) => r.userId === userId)), [state.reviews, userId]);
}

export function useReview(reviewId: ID | undefined) {
  const { state } = useStore();
  return useMemo(() => state.reviews.find((r) => r.id === reviewId) ?? null, [state.reviews, reviewId]);
}

export interface CafeSummary {
  reviewCount: number;
  ratedCount: number;
  avgRating: number | null; // only from reviews that chose to rate
  topDrinks: string[];
  vibes: string[]; // most-mentioned vibe words
  friendReviewers: User[]; // people "you" follow who reviewed it
  friendSavers: User[]; // people "you" follow who saved it (mock)
  saveCount: number; // mock community count + your save
}

export function useCafeSummary(cafeId: ID | undefined): CafeSummary {
  const { state, isSaved } = useStore();
  return useMemo(() => {
    const rs = state.reviews.filter((r) => r.cafeId === cafeId);
    const rated = rs.filter((r) => r.rating);
    const count = (xs: string[]) => {
      const m = new Map<string, number>();
      xs.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1));
      return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
    };
    const follow = new Set(state.following);
    const friendReviewers = Array.from(new Set(rs.filter((r) => follow.has(r.userId)).map((r) => r.userId))).map((id) => getUser(id)!).filter(Boolean);
    const friendSavers = SEED_FRIEND_SAVES.filter((s) => s.cafeId === cafeId && follow.has(s.userId)).map((s) => getUser(s.userId)!).filter(Boolean);
    // stable pseudo community count so numbers look alive but never jump around
    const base = cafeId && !isRealCafe(cafeId) ? [...cafeId].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 180 + 40 : 0;
    return {
      reviewCount: rs.length,
      ratedCount: rated.length,
      avgRating: rated.length ? rated.reduce((a, r) => a + (r.rating ?? 0), 0) / rated.length : null,
      topDrinks: count(rs.map((r) => r.favoriteDrink)).slice(0, 3),
      vibes: count(rs.flatMap((r) => r.vibes)).slice(0, 6),
      friendReviewers,
      friendSavers,
      saveCount: base + (cafeId && isSaved(cafeId) ? 1 : 0),
    };
  }, [state.reviews, state.following, cafeId, isSaved]);
}

export function useSavedCafes(): Array<{ cafe: Cafe; savedAt: string }> {
  const { state } = useStore();
  return useMemo(
    () =>
      Object.entries(state.saved)
        .map(([id, at]) => ({ cafe: getCafe(id)!, savedAt: at }))
        .filter((x) => x.cafe)
        .sort((a, b) => b.savedAt.localeCompare(a.savedAt)),
    [state.saved],
  );
}

export function useCollections(ownerId?: ID) {
  const { state, meId } = useStore();
  const owner = ownerId ?? meId;
  return useMemo(() => {
    const own = state.collections.filter((c) => c.ownerId === owner && (owner === meId || c.isPublic));
    return own;
  }, [state.collections, owner, meId]);
}

export function useCollection(id: ID | undefined): { collection: Collection | null; cafes: Cafe[]; owner: User | null } {
  const { state } = useStore();
  return useMemo(() => {
    const c = state.collections.find((x) => x.id === id) ?? null;
    return { collection: c, cafes: c ? c.cafeIds.map((cid) => getCafe(cid)!).filter(Boolean) : [], owner: c ? getUser(c.ownerId) ?? null : null };
  }, [state.collections, id]);
}

// public collections by other people, newest first (for "discover collections" surfaces)
export function useCommunityCollections() {
  const { state, meId } = useStore();
  return useMemo(() => sortNewest(state.collections.filter((c) => c.ownerId !== meId && c.isPublic)), [state.collections, meId]);
}

// activity from people "you" follow (+ your own), newest first
export function useFeed(opts: { includeMe?: boolean; everyone?: boolean } = {}) {
  const { state, meId } = useStore();
  return useMemo(() => {
    const who = new Set(opts.everyone ? USERS.map((u) => u.id) : [...state.following, ...(opts.includeMe ? [meId] : [])]);
    const items: ActivityItem[] = [
      ...state.reviews.filter((r) => who.has(r.userId)).map((r): ActivityItem => ({ kind: "review", id: `a-${r.id}`, at: r.updatedAt ?? r.createdAt, userId: r.userId, cafeId: r.cafeId, review: r })),
      ...state.collections.filter((c) => who.has(c.ownerId) && (c.isPublic || c.ownerId === meId)).map((c): ActivityItem => ({ kind: "collection", id: `a-${c.id}`, at: c.createdAt, userId: c.ownerId, collection: c })),
      ...SEED_FRIEND_SAVES.filter((s) => who.has(s.userId)).map((s): ActivityItem => ({ kind: "save", id: `a-s-${s.userId}-${s.cafeId}`, at: s.at, userId: s.userId, cafeId: s.cafeId })),
    ];
    return items.sort((a, b) => b.at.localeCompare(a.at));
  }, [state.reviews, state.collections, state.following, meId, opts.includeMe, opts.everyone]);
}

// mock social graph: deterministic follower lists so profiles feel populated
export function useSocial(userId: ID | undefined) {
  const { state, meId } = useStore();
  return useMemo(() => {
    if (!userId) return { followers: [] as User[], following: [] as User[] };
    // real accounts have no pretend followers
    if (!USERS.some((u) => u.id === userId)) {
      return { followers: [] as User[], following: userId === meId ? state.following.map((id) => getUser(id)!).filter(Boolean) : [] };
    }
    const others = USERS.filter((u) => u.id !== userId && u.id !== meId && u.id !== ME_ID);
    const pick = (salt: number) => others.filter((_, i) => (i * 7 + userId.length * 3 + salt) % 3 !== 0);
    if (userId === meId) {
      return { following: state.following.map((id) => getUser(id)!).filter(Boolean), followers: pick(1).slice(0, 5) };
    }
    const followers = pick(2);
    const me = getUser(meId)!;
    return { followers: state.following.includes(userId) ? [me, ...followers] : followers, following: pick(5) };
  }, [userId, state.following, meId]);
}

// "people you might like": not followed yet, sharing taste tags with you
export function useSuggestedPeople() {
  const { state, meId } = useStore();
  return useMemo(() => {
    const me = getUser(meId)!;
    return USERS.filter((u) => u.id !== meId && u.id !== ME_ID && !state.following.includes(u.id))
      .map((u) => ({ user: u, shared: u.tasteTags.filter((t) => me.tasteTags.includes(t) || CAFES.some((c) => c.tags.includes(t))) }))
      .slice(0, 6);
  }, [state.following, meId]);
}

// your coffee identity, computed from what you saved and reviewed
export function useTasteProfile(userId?: ID) {
  const { state, meId } = useStore();
  const id = userId ?? meId;
  return useMemo(() => {
    const reviews: Review[] = state.reviews.filter((r) => r.userId === id);
    const cafeIds = new Set([...reviews.map((r) => r.cafeId), ...(id === meId ? Object.keys(state.saved) : [])]);
    const cafes = [...cafeIds].map((c) => getCafe(c)!).filter(Boolean);
    const tally = (xs: string[]) => {
      const m = new Map<string, number>();
      xs.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1));
      return [...m.entries()].sort((a, b) => b[1] - a[1]);
    };
    return {
      coffeeTypes: tally(cafes.flatMap((c) => c.coffeeTypes)).slice(0, 4),
      atmosphere: tally(cafes.flatMap((c) => c.atmosphere)).slice(0, 4),
      neighborhoods: tally(cafes.map((c) => (isRealCafe(c.id) ? c.city : c.neighborhood))).slice(0, 4),
      drinks: tally(reviews.map((r) => r.favoriteDrink)).slice(0, 4),
      cafesVisited: new Set(reviews.map((r) => r.cafeId)).size,
      reviewCount: reviews.length,
      savedCount: id === meId ? Object.keys(state.saved).length : 0,
    };
  }, [state.reviews, state.saved, id, meId]);
}

export { CAFES, USERS, getCafe, getUser };
