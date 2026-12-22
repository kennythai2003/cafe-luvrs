import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SEED_FRIEND_SAVES } from "../../data/collections";
import { getCafe, getUser } from "../../hooks/useSelectors";
import { storage } from "../../lib/storage";
import { useStore } from "../../store/AppStore";
import type { ID } from "../../types";
import { hash } from "./theme";

// state that only concept 5 has: "cheers" (likes) and inline comments on feed items.
// both are demo features that live in this browser, so they get their own localStorage keys.

const CHEERS_KEY = "cafe-luvrs:c5:cheers";
const COMMENTS_KEY = "cafe-luvrs:c5:comments";

export interface ClubComment {
  id: string;
  text: string;
  at: string;
}

interface ClubApi {
  cheered: (activityId: string) => boolean;
  cheerCount: (activityId: string, authorId: ID) => number;
  toggleCheer: (activityId: string) => boolean;
  comments: (activityId: string) => ClubComment[];
  addComment: (activityId: string, text: string) => void;
  removeComment: (activityId: string, commentId: string) => void;
  clearLocal: () => void;
}

const Ctx = createContext<ClubApi | null>(null);

export function ClubProvider({ children }: { children: ReactNode }) {
  const { meId } = useStore();
  const [cheers, setCheers] = useState<Record<string, true>>(() => storage.get(CHEERS_KEY, {}));
  const [comments, setComments] = useState<Record<string, ClubComment[]>>(() => storage.get(COMMENTS_KEY, {}));

  useEffect(() => storage.set(CHEERS_KEY, cheers), [cheers]);
  useEffect(() => storage.set(COMMENTS_KEY, comments), [comments]);

  const toggleCheer = useCallback(
    (id: string) => {
      const next = !cheers[id];
      setCheers((c) => {
        const n = { ...c };
        if (n[id]) delete n[id];
        else n[id] = true;
        return n;
      });
      return next;
    },
    [cheers],
  );

  const api = useMemo<ClubApi>(
    () => ({
      cheered: (id) => Boolean(cheers[id]),
      // a stable "community" base so cards feel lived in; your own posts start from zero
      cheerCount: (id, authorId) => (authorId === meId ? 0 : (hash(id) % 14) + 2) + (cheers[id] ? 1 : 0),
      toggleCheer,
      comments: (id) => comments[id] ?? [],
      addComment: (id, text) =>
        setComments((c) => ({ ...c, [id]: [...(c[id] ?? []), { id: `cm-${Date.now().toString(36)}`, text: text.trim().toLowerCase(), at: new Date().toISOString() }] })),
      removeComment: (id, cid) => setComments((c) => ({ ...c, [id]: (c[id] ?? []).filter((x) => x.id !== cid) })),
      clearLocal: () => {
        setCheers({});
        setComments({});
      },
    }),
    [cheers, comments, meId, toggleCheer],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useClub() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useClub must be used inside <ClubProvider>");
  return v;
}

// ---------------------------------------------------------------- taste match
// a % between "you" and someone else, from shared taste words (their tags plus the tags, drinks and
// atmospheres of cafes they reviewed or saved) and cafes you both visited or saved.

export interface TasteMatch {
  pct: number;
  sharedTags: string[];
  sharedCafes: ID[];
}

export function useTasteMatch() {
  const { state, meId } = useStore();
  return useMemo(() => {
    const cafesOf = (uid: ID) =>
      new Set([
        ...state.reviews.filter((r) => r.userId === uid).map((r) => r.cafeId),
        ...(uid === meId ? Object.keys(state.saved) : SEED_FRIEND_SAVES.filter((s) => s.userId === uid).map((s) => s.cafeId)),
      ]);
    const vector = (uid: ID, cafes: Set<ID>) => {
      const s = new Set(getUser(uid)?.tasteTags ?? []);
      cafes.forEach((cid) => {
        const c = getCafe(cid);
        if (!c) return;
        [...c.tags, ...c.coffeeTypes, ...c.atmosphere].forEach((t) => s.add(t));
      });
      return s;
    };
    const myCafes = cafesOf(meId);
    const mine = vector(meId, myCafes);

    return (uid: ID): TasteMatch => {
      if (uid === meId) return { pct: 100, sharedTags: [], sharedCafes: [] };
      const theirCafes = cafesOf(uid);
      const theirs = vector(uid, theirCafes);
      const inter = [...theirs].filter((t) => mine.has(t));
      const union = new Set([...theirs, ...mine]).size || 1;
      const sharedCafes = [...theirCafes].filter((c) => myCafes.has(c));
      const cafeScore = sharedCafes.length / Math.max(1, Math.min(theirCafes.size, myCafes.size));
      const score = Math.min(1, (inter.length / union) * 1.25 + cafeScore * 0.35);
      const pct = Math.min(97, Math.round(41 + score * 56));
      // lead with their own taste tags that you share, then the rest
      const own = getUser(uid)?.tasteTags ?? [];
      const sharedTags = [...inter.filter((t) => own.includes(t)), ...inter.filter((t) => !own.includes(t))].slice(0, 3);
      return { pct, sharedTags, sharedCafes };
    };
  }, [state.reviews, state.saved, meId]);
}

// ---------------------------------------------------------------- friends' activity per cafe
// which followed people reviewed or saved each cafe: powers "trending with friends" and discover.

export function useFriendCafeHeat() {
  const { state } = useStore();
  return useMemo(() => {
    const follow = new Set(state.following);
    const m = new Map<ID, { cafeId: ID; lovers: ID[]; latest: string }>();
    const add = (cafeId: ID, uid: ID, at: string) => {
      const e = m.get(cafeId) ?? { cafeId, lovers: [], latest: at };
      if (!e.lovers.includes(uid)) e.lovers.push(uid);
      if (at > e.latest) e.latest = at;
      m.set(cafeId, e);
    };
    state.reviews.filter((r) => follow.has(r.userId) && (r.rating ?? 5) >= 4).forEach((r) => add(r.cafeId, r.userId, r.createdAt));
    SEED_FRIEND_SAVES.filter((s) => follow.has(s.userId)).forEach((s) => add(s.cafeId, s.userId, s.at));
    return [...m.values()].sort((a, b) => b.lovers.length - a.lovers.length || b.latest.localeCompare(a.latest));
  }, [state.reviews, state.following]);
}
