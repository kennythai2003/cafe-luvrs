// Everything that belongs to the signed-in person, and the changes they make to it.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { Alert } from "react-native";
import { ApiError, api } from "./api";
import { auth } from "./auth";
import type { ApiUser, Collection, ID, Review } from "./types";

export interface Account {
  user: ApiUser;
  saved: Record<ID, string>;
  collections: Collection[];
  reviews: Review[];
}

const ME = ["me"];

/** data is null when signed out */
export const useAccount = () =>
  useQuery({
    queryKey: ME,
    queryFn: async ({ signal }) => {
      try {
        return await api<Account>("/api/me", { signal });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
  });

interface Change {
  path: string;
  method: "PUT" | "DELETE";
  body?: unknown;
  apply: (me: Account) => Account;
}

/** shows a change at once, sends it, and goes back to the server's version if that fails */
function useChange() {
  const client = useQueryClient();
  return useMutation({
    // one at a time, so save then unsave arrive in that order
    scope: { id: "account" },
    mutationKey: ME,
    mutationFn: ({ path, method, body }: Change) => api<void>(`/api/me/${path}`, { method, body }),
    onMutate: async ({ apply }) => {
      await client.cancelQueries({ queryKey: ME });
      client.setQueryData<Account | null>(ME, (me) => me && apply(me));
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        client.setQueryData(ME, null);
        router.push("/sign-in");
      } else {
        Alert.alert("that didn’t save", "check your connection and try again.");
      }
    },
    onSettled: (_data, _error, { path }) => {
      if (client.isMutating({ mutationKey: ME }) === 1) void client.invalidateQueries({ queryKey: ME });
      if (path.startsWith("reviews/")) void client.invalidateQueries({ queryKey: ["reviews"] });
    },
  });
}

const without = <T>(record: Record<ID, T>, id: ID) => Object.fromEntries(Object.entries(record).filter(([key]) => key !== id));
const listBody = ({ name, description, emoji, isPublic, cafeIds }: Collection) => ({ name, description, emoji, isPublic, cafeIds });

export type ReviewDraft = Pick<Review, "cafeId" | "text" | "favoriteDrink" | "recommendation" | "rating" | "vibes">;

export function useAccountActions() {
  const { mutate, mutateAsync } = useChange();
  const { data: me } = useAccount();

  /** runs `then` when signed in, otherwise opens the sign-in screen */
  const signedIn = (then: (me: Account) => void) => (me ? then(me) : router.push("/sign-in"));

  const putList = (list: Collection) =>
    mutate({
      path: `collections/${list.id}`,
      method: "PUT",
      body: listBody(list),
      apply: (a) => ({ ...a, collections: a.collections.some((c) => c.id === list.id) ? a.collections.map((c) => (c.id === list.id ? list : c)) : [list, ...a.collections] }),
    });

  return {
    signedIn,
    toggleSave: (cafeId: ID) =>
      signedIn((a) => {
        const saved = Boolean(a.saved[cafeId]);
        mutate({
          path: `saved/${cafeId}`,
          method: saved ? "DELETE" : "PUT",
          apply: (x) => ({ ...x, saved: saved ? without(x.saved, cafeId) : { ...x.saved, [cafeId]: new Date().toISOString() } }),
        });
      }),
    createList: (name: string, isPublic: boolean, cafeIds: ID[] = []) =>
      signedIn((a) => putList({ id: randomUUID(), ownerId: a.user.id, name, description: "", emoji: "", isPublic, cafeIds, createdAt: new Date().toISOString() })),
    toggleInList: (list: Collection, cafeId: ID) =>
      putList({ ...list, cafeIds: list.cafeIds.includes(cafeId) ? list.cafeIds.filter((id) => id !== cafeId) : [...list.cafeIds, cafeId] }),
    deleteList: (id: ID) => mutate({ path: `collections/${id}`, method: "DELETE", apply: (a) => ({ ...a, collections: a.collections.filter((c) => c.id !== id) }) }),
    /** resolves once the server has it; rejects if it could not be saved */
    saveReview: async (draft: ReviewDraft, existing?: Review) => {
      if (!me) throw new Error("sign in first");
      const now = new Date().toISOString();
      const review: Review = existing ? { ...existing, ...draft, updatedAt: now } : { ...draft, id: randomUUID(), userId: me.user.id, createdAt: now, photos: [] };
      const { cafeId, text, favoriteDrink, atmosphereNote, recommendation, rating, vibes, photos } = review;
      await mutateAsync({
        path: `reviews/${review.id}`,
        method: "PUT",
        body: { cafeId, text, favoriteDrink, atmosphereNote, recommendation, rating, vibes, photos },
        apply: (a) => ({ ...a, reviews: [review, ...a.reviews.filter((r) => r.id !== review.id)] }),
      });
    },
    deleteReview: (id: ID) => mutate({ path: `reviews/${id}`, method: "DELETE", apply: (a) => ({ ...a, reviews: a.reviews.filter((r) => r.id !== id) }) }),
  };
}

export function useDeleteAccount() {
  const client = useQueryClient();
  return async () => {
    const { error } = await auth.deleteUser();
    if (error) {
      // the server wants a sign-in from the last day before something this final
      Alert.alert("your account wasn’t deleted", error.code === "SESSION_EXPIRED" || error.code === "SESSION_NOT_FRESH" ? "for safety, sign out and back in, then try again." : "check your connection and try again.");
      return;
    }
    await auth.signOut().catch(() => {});
    client.setQueryData(ME, null);
    void client.invalidateQueries({ queryKey: ["reviews"] });
  };
}

export function useSignOut() {
  const client = useQueryClient();
  return async () => {
    await auth.signOut();
    client.setQueryData(ME, null);
  };
}
