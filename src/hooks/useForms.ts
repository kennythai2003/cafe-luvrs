import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PHOTOS } from "../data/photos";
import { EMPTY_FILTERS, activeFilterCount, toggleFilter } from "../lib/search";
import { useStore } from "../store/AppStore";
import type { Filters, Photo, Review } from "../types";

// ---------------------------------------------------------------- review composer
// Headless: owns the draft, validation and save. Each concept draws its own form around it.

export const REVIEW_LIMITS = { textMin: 20, textMax: 1200, photosMax: 4 };

// uploads arrive with the backend; until then reviewers pick from this demo library
export const DEMO_PHOTO_LIBRARY: Photo[] = Object.values(PHOTOS);

export const VIBE_SUGGESTIONS = ["cozy", "sunny", "quiet", "lively", "hidden gem", "date spot", "laptop-friendly", "dog friendly", "photogenic", "pastry first", "worth the line", "late night"];

export interface ReviewDraftState {
  text: string;
  favoriteDrink: string;
  atmosphereNote: string;
  recommendation: string;
  rating: Review["rating"] | undefined;
  photos: Photo[];
  vibes: string[];
}

export function useReviewForm(cafeId: string, existing: Review | null) {
  const { saveReview } = useStore();
  const [draft, setDraft] = useState<ReviewDraftState>(() => ({
    text: existing?.text ?? "",
    favoriteDrink: existing?.favoriteDrink ?? "",
    atmosphereNote: existing?.atmosphereNote ?? "",
    recommendation: existing?.recommendation ?? "",
    rating: existing?.rating,
    photos: existing?.photos ?? [],
    vibes: existing?.vibes ?? [],
  }));
  const [touched, setTouched] = useState(false);

  const set = useCallback(<K extends keyof ReviewDraftState>(k: K, v: ReviewDraftState[K]) => setDraft((d) => ({ ...d, [k]: v })), []);
  const togglePhoto = useCallback(
    (p: Photo) =>
      setDraft((d) => {
        const has = d.photos.some((x) => x.id === p.id);
        if (!has && d.photos.length >= REVIEW_LIMITS.photosMax) return d;
        return { ...d, photos: has ? d.photos.filter((x) => x.id !== p.id) : [...d.photos, p] };
      }),
    [],
  );
  const toggleVibe = useCallback((v: string) => setDraft((d) => ({ ...d, vibes: d.vibes.includes(v) ? d.vibes.filter((x) => x !== v) : [...d.vibes, v].slice(0, 5) })), []);

  const errors = useMemo(() => {
    const e: Partial<Record<keyof ReviewDraftState, string>> = {};
    const len = draft.text.trim().length;
    if (len < REVIEW_LIMITS.textMin) e.text = `tell us a little more: at least ${REVIEW_LIMITS.textMin} characters (${len} so far)`;
    if (len > REVIEW_LIMITS.textMax) e.text = `keep it under ${REVIEW_LIMITS.textMax} characters`;
    if (!draft.favoriteDrink.trim()) e.favoriteDrink = "what did you love drinking here?";
    return e;
  }, [draft]);
  const valid = Object.keys(errors).length === 0;
  const dirty = useMemo(
    () =>
      !existing
        ? Boolean(draft.text || draft.favoriteDrink || draft.photos.length)
        : draft.text !== existing.text || draft.favoriteDrink !== existing.favoriteDrink || draft.rating !== existing.rating || draft.photos.length !== existing.photos.length || (draft.atmosphereNote ?? "") !== (existing.atmosphereNote ?? "") || (draft.recommendation ?? "") !== (existing.recommendation ?? "") || draft.vibes.join() !== existing.vibes.join(),
    [draft, existing],
  );

  // returns the saved review, or null if validation failed (errors are then shown)
  const submit = useCallback((): Review | null => {
    setTouched(true);
    if (!valid) return null;
    return saveReview({
      id: existing?.id,
      cafeId,
      text: draft.text.trim().toLowerCase(),
      favoriteDrink: draft.favoriteDrink.trim().toLowerCase(),
      atmosphereNote: draft.atmosphereNote.trim().toLowerCase() || undefined,
      recommendation: draft.recommendation.trim().toLowerCase() || undefined,
      rating: draft.rating,
      photos: draft.photos,
      vibes: draft.vibes,
    });
  }, [valid, saveReview, existing, cafeId, draft]);

  return { draft, set, togglePhoto, toggleVibe, errors: touched ? errors : {}, allErrors: errors, valid, dirty, submit, isEdit: Boolean(existing) };
}

// ---------------------------------------------------------------- search state in the url
// q, city and filters live in the query string, so search results are linkable and survive refresh.

const list = <T,>(v: string | null) => (v ? (v.split(",").filter(Boolean) as unknown as T[]) : []);

export function useSearchState() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const city = params.get("city") ?? "";
  const filters: Filters = useMemo(
    () => ({
      coffeeTypes: list(params.get("coffee")),
      atmosphere: list(params.get("vibe")),
      price: list<string>(params.get("price")).map(Number) as Filters["price"],
      amenities: list(params.get("has")),
      openNow: params.get("open") === "1",
    }),
    [params],
  );

  const write = useCallback(
    (next: { q?: string; city?: string; filters?: Filters }) => {
      const f = next.filters ?? filters;
      const nq = next.q ?? q;
      const nc = next.city ?? city;
      const p = new URLSearchParams();
      if (nq) p.set("q", nq);
      if (nc) p.set("city", nc);
      if (f.coffeeTypes.length) p.set("coffee", f.coffeeTypes.join(","));
      if (f.atmosphere.length) p.set("vibe", f.atmosphere.join(","));
      if (f.price.length) p.set("price", f.price.join(","));
      if (f.amenities.length) p.set("has", f.amenities.join(","));
      if (f.openNow) p.set("open", "1");
      setParams(p, { replace: true });
    },
    [filters, q, city, setParams],
  );

  return {
    q,
    city,
    filters,
    activeCount: activeFilterCount(filters),
    /** set several of q / city / filters in one url write (separate calls would overwrite each other) */
    update: write,
    setQ: (v: string) => write({ q: v }),
    setCity: (v: string) => write({ city: v }),
    setFilters: (f: Filters) => write({ filters: f }),
    toggle: <K extends "coffeeTypes" | "atmosphere" | "price" | "amenities">(k: K, v: Filters[K][number]) => write({ filters: toggleFilter(filters, k, v) }),
    toggleOpenNow: () => write({ filters: { ...filters, openNow: !filters.openNow } }),
    clearFilters: () => write({ filters: EMPTY_FILTERS }),
    clearAll: () => setParams(new URLSearchParams(), { replace: true }),
  };
}
