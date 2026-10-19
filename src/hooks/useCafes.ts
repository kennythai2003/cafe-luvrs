import { useEffect, useState } from "react";
import { fetchCafe, fetchCafes } from "../lib/api";
import type { Cafe, Filters } from "../types";

// Search with a simulated network round trip. Re-runs when the query or filters change,
// debounced so typing does not flash skeletons on every keystroke.
export function useCafeSearch(q: string, filters: Filters, city?: string, debounceMs = 180) {
  const [results, setResults] = useState<Cafe[]>([]);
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

  return { results, loading };
}

export function useCafe(idOrSlug: string | undefined) {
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
    fetchCafe(idOrSlug).then((c) => {
      if (!alive) return;
      setCafe(c);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [idOrSlug]);
  return { cafe, loading, notFound: !loading && !cafe };
}
