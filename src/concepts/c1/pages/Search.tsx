// the index: search, a city select and filter groups set as index tabs. state lives in the url.
import { useState } from "react";
import { Search as SearchIcon, X } from "lucide-react";
import { ArtCanvas } from "../../../art";
import { useCafeSearch } from "../../../hooks/useCafes";
import { useSearchState } from "../../../hooks/useForms";
import { CAFES } from "../../../hooks/useSelectors";
import { priceLabel } from "../../../lib/format";
import { AMENITIES, ATMOSPHERES, COFFEE_TYPES, PRICES } from "../../../lib/search";
import type { Filters } from "../../../types";
import { IndexEntry, IndexEntrySkeleton } from "../components/cafes";
import { Button, EmptyPage, Hand } from "../components/ui";
import { ART } from "../theme";

const CITIES = Array.from(new Set(CAFES.map((c) => c.city))).sort();

type Group = "coffeeTypes" | "atmosphere" | "price" | "amenities";
const TABS: Array<{ key: Group; label: string; options: Array<string | number> }> = [
  { key: "coffeeTypes", label: "coffee", options: COFFEE_TYPES },
  { key: "atmosphere", label: "atmosphere", options: ATMOSPHERES },
  { key: "price", label: "price", options: PRICES },
  { key: "amenities", label: "amenities", options: AMENITIES },
];
const PRICE_WORDS: Record<number, string> = { 1: "easy on the wallet", 2: "a treat", 3: "a splurge" };

export default function Search() {
  const s = useSearchState();
  const { results, total, live, loading } = useCafeSearch(s.q, s.filters, s.city || undefined);
  const [tab, setTab] = useState<Group>("coffeeTypes");
  const current = TABS.find((t) => t.key === tab)!;
  const active = (k: Group, v: string | number) => (s.filters[k] as Array<string | number>).includes(v);

  const chips: Array<{ k: Group | "openNow"; v: string | number; label: string }> = [
    ...TABS.flatMap((t) => (s.filters[t.key] as Array<string | number>).map((v) => ({ k: t.key, v, label: t.key === "price" ? priceLabel(v as 1) : String(v) }))),
    ...(s.filters.openNow ? [{ k: "openNow" as const, v: 1, label: "open now" }] : []),
  ];

  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-10 md:px-8 md:pt-14">
      <header>
        <p className="font-hand text-[22px] text-(--seal)">every cafe, alphabetised by feeling</p>
        <h1 className="font-journal text-[48px] leading-none font-[380] tracking-[-0.025em] text-(--ink) md:text-[68px]">the index</h1>
      </header>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 grid gap-4 md:grid-cols-[1fr_220px]">
        <div className="relative">
          <label htmlFor="cj-q" className="sr-only">
            search cafes, drinks or neighborhoods
          </label>
          <SearchIcon size={20} aria-hidden className="pointer-events-none absolute top-1/2 left-1 -translate-y-1/2 text-(--muted)" />
          <input
            id="cj-q"
            type="search"
            value={s.q}
            onChange={(e) => s.setQ(e.target.value)}
            placeholder="a cafe, a drink, a neighborhood…"
            className="cj-line-input h-12 pr-10 pl-9 font-journal text-[20px] [&::-webkit-search-cancel-button]:hidden"
            autoComplete="off"
          />
          {s.q && (
            <button type="button" onClick={() => s.setQ("")} aria-label="clear search" className="absolute top-1/2 right-0 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-(--muted) hover:bg-(--paper-lo) hover:text-(--ink-2)">
              <X size={16} aria-hidden />
            </button>
          )}
        </div>
        <div>
          <label htmlFor="cj-city" className="sr-only">
            city
          </label>
          <select id="cj-city" value={s.city} onChange={(e) => s.setCity(e.target.value)} className="cj-line-input h-12 cursor-pointer font-journal text-[17px]">
            <option value="">every city</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </form>

      {/* index tabs */}
      <section aria-label="filters" className="mt-8">
        <div className="flex items-end gap-1 overflow-x-auto no-scrollbar">
          <div className="flex items-end gap-1" role="tablist" aria-label="filter groups">
          {TABS.map((t) => {
            const n = (s.filters[t.key] as unknown[]).length;
            return (
              <button
                key={t.key}
                id={`cj-tab-${t.key}`}
                role="tab"
                type="button"
                aria-selected={tab === t.key}
                aria-controls="cj-tabpanel"
                onClick={() => setTab(t.key)}
                onKeyDown={(e) => {
                  const i = TABS.findIndex((x) => x.key === tab);
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    const next = TABS[(i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
                    setTab(next.key);
                    document.getElementById(`cj-tab-${next.key}`)?.focus();
                  }
                }}
                tabIndex={tab === t.key ? 0 : -1}
                className="cj-tab shrink-0 px-4 pt-2 pb-2.5 font-journal text-[15px] text-(--ink-2)/80"
              >
                {t.label}
                {n > 0 && <span className="ml-1.5 font-hand text-[18px] leading-none text-(--seal)">{n}</span>}
              </button>
            );
          })}
          </div>
          <button
            type="button"
            aria-pressed={s.filters.openNow}
            onClick={s.toggleOpenNow}
            className={`cj-tab ml-auto shrink-0 px-4 pt-2 pb-2.5 font-journal text-[15px] ${s.filters.openNow ? "bg-(--seal)! text-(--paper-hi)" : "text-(--ink-2)/80"}`}
          >
            open now
          </button>
        </div>
        <div id="cj-tabpanel" role="tabpanel" aria-labelledby={`cj-tab-${tab}`} className="border border-(--rule) bg-(--paper-hi) p-4 md:p-5">
          <ul className="flex flex-wrap gap-2">
            {current.options.map((o) => {
              const on = active(tab, o);
              return (
                <li key={String(o)}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => s.toggle(tab, o as Filters[Group][number])}
                    className={`rounded-[4px] border-[1.5px] px-3 py-1.5 font-journal text-[15px] transition-colors ${
                      on ? "border-(--seal) bg-(--seal)/8 text-(--seal)" : "border-(--ink-2)/20 text-(--ink-2) hover:border-(--ink-2)/60"
                    }`}
                  >
                    {on && <span aria-hidden className="mr-1">✓</span>}
                    {tab === "price" ? (
                      <>
                        {priceLabel(o as 1)} <span className="text-(--faint) italic">{PRICE_WORDS[o as number]}</span>
                      </>
                    ) : (
                      o
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {tab === "amenities" && <p className="mt-3 font-hand text-[18px] text-(--muted)">amenities must all be present</p>}
        </div>
      </section>

      {/* results */}
      <section aria-labelledby="cj-results" className="mt-8">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2 border-b border-(--ink-2)/70 pb-2">
          <h2 id="cj-results" className="font-journal text-[20px] text-(--ink)" aria-live="polite">
            {loading ? "turning pages…" : `${total} ${total === 1 ? "entry" : "entries"}`}
          </h2>
          {chips.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="active filters">
              {chips.map((c) => (
                <li key={`${c.k}-${c.v}`}>
                  <button
                    type="button"
                    onClick={() => (c.k === "openNow" ? s.toggleOpenNow() : s.toggle(c.k, c.v as Filters[Group][number]))}
                    aria-label={`remove filter ${c.label}`}
                    className="inline-flex items-center gap-1 rounded-full bg-(--paper-lo) px-2.5 py-0.5 text-[13px] text-(--ink-2) hover:bg-[#e2d6c1]"
                  >
                    {c.label} <X size={12} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {(s.activeCount > 0 || s.q || s.city) && (
            <button type="button" onClick={s.clearAll} className="ml-auto rounded-full px-2 py-0.5 font-hand text-[19px] text-(--seal) hover:bg-(--paper-lo)">
              start over
            </button>
          )}
        </div>
        <div aria-busy={loading}>
          {loading ? (
            Array.from({ length: 5 }, (_, i) => <IndexEntrySkeleton key={i} />)
          ) : results.length === 0 ? (
            <EmptyPage
              art={<ArtCanvas piece={ART.beans} />}
              title="no pages match, yet."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {s.activeCount > 0 && (
                    <Button variant="ink" onClick={s.clearFilters}>
                      loosen the filters
                    </Button>
                  )}
                  <Button variant="line" onClick={s.clearAll}>
                    show every cafe
                  </Button>
                </div>
              }
            >
              {live && s.activeCount > 0 ? (
                "nobody has told us the hours, prices or feeling of real shops yet."
              ) : (
                <>
                  try fewer filters, another city, or a street like <Hand className="text-[20px]">valencia</Hand>.
                </>
              )}
            </EmptyPage>
          ) : (
            results.map((c) => <IndexEntry key={c.id} cafe={c} />)
          )}
        </div>
      </section>
    </div>
  );
}
