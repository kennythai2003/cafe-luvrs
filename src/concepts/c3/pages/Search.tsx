// search: a big friendly bar, colourful grouped filter toggles (sidebar on desktop, sheet on phones),
// skeletons while loading and a cheerful empty state. all state lives in the url.
import { useState, type ReactNode } from "react";
import { Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";
import { useCafeSearch } from "../../../hooks/useCafes";
import { useSearchState } from "../../../hooks/useForms";
import { AMENITIES, ATMOSPHERES, COFFEE_TYPES, PRICES } from "../../../lib/search";
import { CafeCard } from "../components/CafeCard";
import { Dialog } from "../components/overlay";
import { Button, Chip, EmptyState, PageWrap, SkeletonCard } from "../components/ui";
import { AMENITY_LABEL, ATMOS_FLAVOUR, COFFEE_FLAVOUR, PRICE_LABEL, cx } from "../theme";

type SearchState = ReturnType<typeof useSearchState>;

function FilterGroups({ s }: { s: SearchState }) {
  const { filters: f, toggle, toggleOpenNow } = s;
  const group = (title: string, children: ReactNode) => (
    <fieldset className="mb-6">
      <legend className="mb-2.5 font-play text-[16px] font-bold">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
  return (
    <>
      {group(
        "right now",
        <Chip on={f.openNow} flavour="matcha" onClick={toggleOpenNow}>
          <span className={cx("size-2 rounded-full", f.openNow ? "bg-[#1d3a14]" : "bg-[#7cc36b]")} aria-hidden /> open now
        </Chip>,
      )}
      {group(
        "coffee type",
        COFFEE_TYPES.map((t) => (
          <Chip key={t} on={f.coffeeTypes.includes(t)} flavour={COFFEE_FLAVOUR[t]} onClick={() => toggle("coffeeTypes", t)}>
            {t}
          </Chip>
        )),
      )}
      {group(
        "atmosphere",
        ATMOSPHERES.map((t) => (
          <Chip key={t} on={f.atmosphere.includes(t)} flavour={ATMOS_FLAVOUR[t]} onClick={() => toggle("atmosphere", t)}>
            {t}
          </Chip>
        )),
      )}
      {group(
        "price",
        PRICES.map((p) => (
          <Chip key={p} on={f.price.includes(p)} flavour="caramel" onClick={() => toggle("price", p)}>
            {PRICE_LABEL[p]}
          </Chip>
        )),
      )}
      {group(
        "must have",
        AMENITIES.map((a) => (
          <Chip key={a} on={f.amenities.includes(a)} flavour="blueberry" onClick={() => toggle("amenities", a)}>
            {AMENITY_LABEL[a]}
          </Chip>
        )),
      )}
    </>
  );
}

export default function SearchPage() {
  const s = useSearchState();
  const { results, loading } = useCafeSearch(s.q, s.filters, s.city || undefined);
  const [sheet, setSheet] = useState(false);
  // the input keeps its own value so typing feels instant; the url (and results) follow
  const [draft, setDraft] = useState(s.q);

  const activeChips: Array<{ label: string; clear: () => void }> = [
    ...(s.filters.openNow ? [{ label: "open now", clear: s.toggleOpenNow }] : []),
    ...s.filters.coffeeTypes.map((t) => ({ label: t, clear: () => s.toggle("coffeeTypes", t) })),
    ...s.filters.atmosphere.map((t) => ({ label: t, clear: () => s.toggle("atmosphere", t) })),
    ...s.filters.price.map((p) => ({ label: "$".repeat(p), clear: () => s.toggle("price", p) })),
    ...s.filters.amenities.map((a) => ({ label: AMENITY_LABEL[a], clear: () => s.toggle("amenities", a) })),
  ];

  return (
    <PageWrap>
      <h1 className="font-play text-[34px] leading-tight font-bold md:text-[48px]">find your next favourite</h1>
      <form
        role="search"
        className="relative mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          s.setQ(draft.trim());
        }}
      >
        <label htmlFor="c3-q" className="sr-only">
          search cafes
        </label>
        <SearchIcon size={24} className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2" aria-hidden />
        <input
          id="c3-q"
          type="search"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            s.setQ(e.target.value);
          }}
          placeholder="a cafe, a drink, a neighborhood..."
          className="h-16 w-full rounded-full border-2 border-[#2d1b12] bg-white pr-16 pl-14 font-play text-[19px] shadow-[4px_4px_0_#2d1b12] outline-none placeholder:font-round placeholder:text-[#2d1b12]/40 focus-visible:shadow-[4px_4px_0_#6f7cff] md:h-[72px] md:text-[22px] [&::-webkit-search-cancel-button]:hidden"
        />
        {draft && (
          <button
            type="button"
            onClick={() => {
              setDraft("");
              s.setQ("");
            }}
            aria-label="clear search"
            className="squish absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-[#2d1b12]/[0.07] hover:bg-[#2d1b12]/15"
          >
            <X size={18} aria-hidden />
          </button>
        )}
      </form>

      <div className="mt-6 flex flex-wrap items-center gap-2 lg:hidden">
        <Button tone="white" sticker onClick={() => setSheet(true)}>
          <SlidersHorizontal size={17} aria-hidden /> filters{s.activeCount ? ` · ${s.activeCount}` : ""}
        </Button>
        {activeChips.map((c) => (
          <button key={c.label} type="button" onClick={c.clear} className="squish inline-flex h-9 items-center gap-1 rounded-full bg-[#2d1b12] px-3 text-[13.5px] font-bold text-[#fff6e9]" aria-label={`remove filter ${c.label}`}>
            {c.label} <X size={13} aria-hidden />
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[290px_1fr]">
        <aside aria-label="filters" className="hidden lg:block">
          <div className="sticky top-28 rounded-3xl bg-[#fffdf8] p-5 shadow-[0_0_0_2px_rgba(45,27,18,0.08)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-play text-[20px] font-bold">filters</h2>
              {s.activeCount > 0 && (
                <button type="button" onClick={s.clearFilters} className="squish rounded-full px-3 py-1 text-[13.5px] font-bold text-[#c2264a] hover:bg-[#ffe3e9]">
                  clear {s.activeCount}
                </button>
              )}
            </div>
            <FilterGroups s={s} />
          </div>
        </aside>

        <section aria-labelledby="c3-results" aria-busy={loading}>
          <h2 id="c3-results" className="mb-4 font-play text-[18px] font-medium" aria-live="polite">
            {loading ? "brewing results..." : `${results.length} ${results.length === 1 ? "cafe" : "cafes"}${s.q ? ` for “${s.q}”` : ""}`}
          </h2>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : results.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((c, i) => (
                <div key={c.id} className="rise" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                  <CafeCard cafe={c} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState sticker="cat" title="no cafes match... yet" body="our cat looked everywhere. loosen a filter or two, or try a different word." flavour="strawberry">
              {s.activeCount > 0 && (
                <Button tone="espresso" sticker onClick={s.clearFilters}>
                  clear filters
                </Button>
              )}
              {(s.q || s.activeCount > 0) && (
                <Button
                  tone="white"
                  onClick={() => {
                    setDraft("");
                    s.clearAll();
                  }}
                >
                  start fresh
                </Button>
              )}
            </EmptyState>
          )}
        </section>
      </div>

      <Dialog
        open={sheet}
        onClose={() => setSheet(false)}
        title="filters"
        sticker="sparkle"
        footer={
          <>
            <Button tone="white" onClick={s.clearFilters} disabled={!s.activeCount}>
              clear all
            </Button>
            <Button tone="espresso" sticker onClick={() => setSheet(false)}>
              {loading ? "show cafes" : `show ${results.length} ${results.length === 1 ? "cafe" : "cafes"}`}
            </Button>
          </>
        }
      >
        <div className="pt-2">
          <FilterGroups s={s} />
        </div>
      </Dialog>
    </PageWrap>
  );
}
