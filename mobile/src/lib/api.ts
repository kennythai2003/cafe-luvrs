import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { auth } from "./auth";
import { API_URL } from "./config";
import type { ApiCafe, ApiUser, ID, Review } from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init: { method?: "PUT" | "DELETE"; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  // the session cookie lives in the keychain, so it is added by hand
  const headers: Record<string, string> = { Cookie: await auth.getCookie() };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${API_URL}${path}`, {
    method: init.method,
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: init.signal,
    credentials: "omit",
  });
  const text = await res.text();
  if (!res.ok) throw new ApiError(`${path} returned ${res.status}`, res.status);
  return (res.headers.get("content-type")?.includes("json") ? JSON.parse(text) : undefined) as T;
}

const PAGE = 40;

export interface Place {
  lat: number;
  lng: number;
}

export function useCafeSearch({ q, city, near, enabled = true }: { q: string; city?: string; near?: Place; enabled?: boolean }) {
  return useInfiniteQuery({
    queryKey: ["cafes", { q, city, near }],
    enabled,
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams({ limit: String(PAGE), offset: String(pageParam) });
      if (q) params.set("q", q);
      if (city) params.set("city", city);
      if (near) params.set("near", `${near.lat},${near.lng}`);
      return api<{ cafes: ApiCafe[]; total: number }>(`/api/cafes?${params}`, { signal });
    },
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.cafes.length, 0);
      return last.cafes.length && loaded < last.total ? loaded : undefined;
    },
    // keep the old results on screen while the next search loads
    placeholderData: keepPreviousData,
  });
}

export const useCafe = (id: ID) => useQuery({ queryKey: ["cafe", id], queryFn: ({ signal }) => api<ApiCafe>(`/api/cafes/${id}`, { signal }) });

export function useCafesByIds(ids: ID[]) {
  return useQuery({
    queryKey: ["cafes-by-id", ids],
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) => {
      const found = new Map<ID, ApiCafe>();
      // the api takes 200 ids at a time
      for (let i = 0; i < ids.length; i += 200) {
        const page = await api<{ cafes: ApiCafe[] }>(`/api/cafes?limit=200&ids=${ids.slice(i, i + 200).join(",")}`, { signal });
        for (const c of page.cafes) found.set(c.id, c);
      }
      return ids.flatMap((id) => found.get(id) ?? []);
    },
  });
}

export type ReviewWithAuthor = Review & { author: ApiUser };
export const useCafeReviews = (id: ID) =>
  useQuery({ queryKey: ["reviews", id], queryFn: async ({ signal }) => (await api<{ reviews: ReviewWithAuthor[] }>(`/api/cafes/${id}/reviews`, { signal })).reviews });
