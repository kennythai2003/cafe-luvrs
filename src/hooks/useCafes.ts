import { useEffect, useMemo, useState } from "react";
import { CAFES } from "../data/cafes";
import { fetchCafe, fetchCafeReviews, fetchCafes, isRealCafe, type CafeResults } from "../lib/api";
import { EMPTY_FILTERS, suggest } from "../lib/search";
import { useStore } from "../store/AppStore";
import type { Cafe, Filters } from "../types";
import { useSavedCafes } from "./useSelectors";

const CITIES = Array.from(new Set(CAFES.map((c) => c.city)));

// Search the api. Re-runs when the query or filters change,
// debounced so typing does not flash skeletons on every keystroke.
export function useCafeSearch(q: string, filters: Filters, city?: string, debounceMs = 180) {
  const [results, setResults] = useState<CafeResults>({ cafes: [], total: 0, live: false });
  const [loading, setLoading] = useState(true);
  const key = JSON.stringify({ q, filters, city });

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const t = setTimeout(() => {
      fetchCafes({ q, filters, city }).then((r) => {
        if (!alive) return;
        setResults(r);
        setLoading(false);
      });
    }, debounceMs);
    return () => {
      alive = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, debounceMs]);

  return { results: results.cafes, total: results.total, live: results.live, loading };
}

export function useCafe(idOrSlug: string | undefined) {
  const { addReviews } = useStore();
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    if (!idOrSlug) {
      setCafe(null);
      setLoading(false);
      return;
    }
    if (isRealCafe(idOrSlug)) {
      fetchCafeReviews(idOrSlug)
        .then((rs) => alive && addReviews(rs))
        .catch((error) => console.warn("could not load reviews", error));
    }
    fetchCafe(idOrSlug).then((c) => {
      if (!alive) return;
      setCafe(c);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [idOrSlug, addReviews]);
  return { cafe, loading, notFound: !loading && !cafe };
}

// Cafes to choose from when writing a review: your saved ones first, then everything that matches.
export function useCafePicker(q: string): Cafe[] {
  const { results } = useCafeSearch(q, EMPTY_FILTERS);
  const saved = useSavedCafes();
  return useMemo(() => {
    const s = q.trim().toLowerCase();
    const mine = saved.map((x) => x.cafe).filter((c) => !s || `${c.name} ${c.neighborhood} ${c.city}`.includes(s));
    return [...mine, ...results.filter((c) => !mine.some((m) => m.id === c.id))];
  }, [q, results, saved]);
}

// Quick matches under a search box.
export function useSuggestions(q: string) {
  const { results, live } = useCafeSearch(q, EMPTY_FILTERS);
  return useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!live || !s) return suggest(CAFES, q);
    return { cafes: results.slice(0, 5), places: CITIES.filter((c) => c.includes(s)), tags: [] as string[] };
  }, [q, results, live]);
}
