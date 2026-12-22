// the index (search): a sticky search line under the large title, a row of filter chips, a
// full-height filter sheet set as index tabs, and results as entries in a book's index.
// all of it lives in the url via useSearchState.
import { useState } from "react";
import { Check, ChevronDown, Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";
import { Link } from "react-router-dom";
import { ArtCanvas } from "../../../../art";
import { AppBar, BottomSpacer, useScrollY } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { useCafeSearch } from "../../../../hooks/useCafes";
import { useSearchState } from "../../../../hooks/useForms";
import { CAFES } from "../../../../hooks/useSelectors";
import { openState, priceLabel } from "../../../../lib/format";
import { AMENITIES, ATMOSPHERES, COFFEE_TYPES, EMPTY_FILTERS, PRICES } from "../../../../lib/search";
import type { Cafe, Filters } from "../../../../types";
import { Hand, Skeleton } from "../../components/ui";
import { ART, to } from "../../theme";
import { Blank, KeepDot, PaperSheet, cx, pbtn } from "../ui";

const CITIES = Array.from(new Set(CAFES.map((c) => c.city))).sort();

type Group = "coffeeTypes" | "atmosphere" | "price" | "amenities";
type TabKey = Group | "city";
const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "coffeeTypes", label: "coffee" },
  { key: "atmosphere", label: "atmosphere" },
  { key: "price", label: "price" },
  { key: "amenities", label: "amenities" },
  { key: "city", label: "city" },
];
const OPTIONS: Record<Group, Array<string | number>> = { coffeeTypes: COFFEE_TYPES, atmosphere: ATMOSPHERES, price: PRICES, amenities: AMENITIES };
const PRICE_WORDS: Record<number, string> = { 1: "easy on the wallet", 2: "a treat", 3: "a splurge" };
const label = (k: Group, v: string | number) => (k === "price" ? priceLabel(v as 1) : String(v));

const chip = (on = false) =>
  cx(
    "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 font-journal text-[15px] whitespace-nowrap transition-colors active:scale-[0.97]",
    on ? "border-(--ink-2) bg-(--ink-2) text-(--paper-hi)" : "border-(--ink-2)/25 bg-(--paper-hi) text-(--ink-2) active:bg-(--paper-lo)",
  );

export default function IndexScreen() {
  const s = useSearchState();
  const { results, total, live, loading } = useCafeSearch(s.q, s.filters, s.city || undefined);
  const [sheet, setSheet] = useState<TabKey | null>(null);
  const y = useScrollY();

  const active: Array<{ k: Group; v: string | number }> = (Object.keys(OPTIONS) as Group[]).flatMap((k) => (s.filters[k] as Array<string | number>).map((v) => ({ k, v })));
  const anything = s.activeCount > 0 || Boolean(s.q) || Boolean(s.city);

  return (
    <>
      <AppBar large title="index" below={<p className="px-5 pb-3 font-hand text-[21px] leading-none text-(--seal)">every cafe, alphabetised by feeling</p>} />

      {/* sticky: the search line and the chips stay under the bar as results scroll */}
      <div className="cjp-sticky pt-1 pb-2" data-stuck={y > 70}>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            (document.activeElement as HTMLElement | null)?.blur();
          }}
          className="mx-4 flex h-12 items-center gap-2 rounded-xl bg-(--paper-lo) px-3"
        >
          <SearchIcon size={19} aria-hidden className="shrink-0 text-(--muted)" />
          <label htmlFor="cjp-q" className="sr-only">
            search cafes, drinks or neighborhoods
          </label>
          <input
            id="cjp-q"
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={s.q}
            onChange={(e) => s.setQ(e.target.value)}
            placeholder="a cafe, a drink, a neighborhood…"
            className="h-full min-w-0 flex-1 bg-transparent font-journal text-[17px] text-(--ink) outline-none placeholder:italic placeholder:text-[#ad9a83] [&::-webkit-search-cancel-button]:hidden"
          />
          {s.q && (
            <button type="button" onClick={() => s.setQ("")} aria-label="clear search" className="-mr-2 grid h-11 w-11 place-items-center rounded-full text-(--muted) active:bg-(--paper)">
              <X size={17} aria-hidden />
            </button>
          )}
        </form>

        <div className="mt-2 flex gap-2 overflow-x-auto px-4 no-scrollbar" aria-label="filters">
          <button type="button" className={chip(s.activeCount > 0)} onClick={() => setSheet("coffeeTypes")} aria-haspopup="dialog">
            <SlidersHorizontal size={15} aria-hidden /> filters
            {s.activeCount > 0 && <span className="font-hand text-[19px] leading-none">{s.activeCount}</span>}
          </button>
          <button type="button" className={chip(s.filters.openNow)} aria-pressed={s.filters.openNow} onClick={s.toggleOpenNow}>
            open now
          </button>
          <button type="button" className={chip(Boolean(s.city))} onClick={() => setSheet("city")} aria-haspopup="dialog">
            {s.city || "every city"} <ChevronDown size={15} aria-hidden />
          </button>
          {active.map((c) => (
            <button key={`${c.k}-${c.v}`} type="button" className={chip()} onClick={() => s.toggle(c.k, c.v as Filters[Group][number])} aria-label={`remove filter ${label(c.k, c.v)}`}>
              {label(c.k, c.v)} <X size={14} aria-hidden className="text-(--muted)" />
            </button>
          ))}
        </div>
      </div>

      <section aria-labelledby="cjp-results" className="mt-2">
        <div className="flex min-h-11 items-center border-b border-(--ink-2)/60 px-5">
          <h2 id="cjp-results" aria-live="polite" className="flex-1 font-journal text-[18px] text-(--ink)">
            {loading ? "turning pages…" : `${total} ${total === 1 ? "entry" : "entries"}`}
          </h2>
          {anything && (
            <button type="button" onClick={s.clearAll} className="-mr-2 h-11 rounded-full px-3 font-hand text-[21px] text-(--seal) active:bg-(--paper-lo)">
              start over
            </button>
          )}
        </div>
        <ul aria-busy={loading}>
          {loading ? (
            Array.from({ length: 6 }, (_, i) => <ResultSkeleton key={i} />)
          ) : results.length === 0 ? (
            <li>
              <Blank
                art={<ArtCanvas piece={ART.beans} />}
                title="no pages match, yet."
                action={
                  <>
                    {s.activeCount > 0 && (
                      <button type="button" className={pbtn("ink", "w-full max-w-[280px]")} onClick={s.clearFilters}>
                        loosen the filters
                      </button>
                    )}
                    <button type="button" className={pbtn("line", "w-full max-w-[280px]")} onClick={s.clearAll}>
                      show every cafe
                    </button>
                  </>
                }
              >
                {live && s.activeCount > 0 ? (
                  "nobody has told us the hours, prices or feeling of real shops yet."
                ) : (
                  <>
                    try fewer filters, another city, or a street like <Hand className="text-[20px]">valencia</Hand>.
                  </>
                )}
              </Blank>
            </li>
          ) : (
            results.map((c) => <Result key={c.id} cafe={c} />)
          )}
        </ul>
      </section>
      <BottomSpacer />

      <FilterSheet open={sheet !== null} tab={sheet ?? "coffeeTypes"} setTab={setSheet} onClose={() => setSheet(null)} count={loading ? null : total} />
    </>
  );
}

function Result({ cafe }: { cafe: Cafe }) {
  const o = openState(cafe);
  return (
    <li className="flex items-center border-b border-(--rule) pr-2">
      <Link to={to.cafe(cafe.id)} className="cjp-row flex min-w-0 flex-1 items-center gap-3.5 py-3 pl-4">
        <Img src={cafe.photos[0].url} w={170} h={170} alt="" className="cj-photo h-[76px] w-[76px] shrink-0 rounded-[4px] object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-journal text-[18px] leading-tight text-(--ink)">{cafe.name}</span>
          <span className="block truncate font-journal text-[14.5px] italic text-(--ink-2)/80">{cafe.tagline}</span>
          <span className="mt-1 flex flex-wrap gap-x-2.5 text-[13px] text-(--muted)">
            <span>{cafe.neighborhood}</span>
            <span>{priceLabel(cafe.price)}</span>
            <span className={o.open ? "text-(--seal)" : ""}>{o.label}</span>
          </span>
        </span>
      </Link>
      <KeepDot cafe={cafe} />
    </li>
  );
}

function ResultSkeleton() {
  return (
    <li className="flex items-center gap-3.5 border-b border-(--rule) px-4 py-3" aria-hidden>
      <Skeleton className="h-[76px] w-[76px] shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-2/5" />
      </div>
    </li>
  );
}

// the filter sheet, set as a card index: tabs along the top, one drawer of options at a time
function FilterSheet({ open, tab, setTab, onClose, count }: { open: boolean; tab: TabKey; setTab: (t: TabKey) => void; onClose: () => void; count: number | null }) {
  const s = useSearchState();
  return (
    <PaperSheet
      open={open}
      onClose={onClose}
      title="filters"
      note="narrow the index"
      full
      footer={
        <div className="flex gap-2">
          <button type="button" className={pbtn("ghost", "px-4")} onClick={() => s.update({ filters: EMPTY_FILTERS, city: "" })} disabled={s.activeCount === 0 && !s.city}>
            clear
          </button>
          <button type="button" className={pbtn("ink", "flex-1")} onClick={onClose}>
            {count === null ? "turning pages…" : `show ${count} ${count === 1 ? "cafe" : "cafes"}`}
          </button>
        </div>
      }
    >
      <button
        type="button"
        role="switch"
        aria-checked={s.filters.openNow}
        onClick={s.toggleOpenNow}
        className="cjp-row flex min-h-[56px] w-full items-center gap-3 px-5 text-left"
      >
        <span className="flex-1 font-journal text-[17px] text-(--ink)">open now</span>
        <span aria-hidden className={cx("relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors", s.filters.openNow ? "bg-(--seal)" : "bg-(--rule)")}>
          <span className={cx("absolute top-[3px] h-6 w-6 rounded-full bg-(--paper-hi) shadow transition-[left]", s.filters.openNow ? "left-[23px]" : "left-[3px]")} />
        </span>
      </button>

      <div className="cjp-tabs mt-2" role="tablist" aria-label="filter groups">
        {TABS.map((t) => {
          const n = t.key === "city" ? (s.city ? 1 : 0) : (s.filters[t.key] as unknown[]).length;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`cjp-ftab-${t.key}`}
              aria-selected={tab === t.key}
              aria-controls="cjp-fpanel"
              onClick={() => setTab(t.key)}
              className="cj-tab px-4 font-journal text-[15px] text-(--ink-2)/80"
            >
              {t.label}
              {n > 0 && <span className="ml-1.5 font-hand text-[18px] leading-none text-(--seal)">{n}</span>}
            </button>
          );
        })}
      </div>
      <div id="cjp-fpanel" role="tabpanel" aria-labelledby={`cjp-ftab-${tab}`} className="mx-4 mb-4 border border-(--rule) bg-(--paper-hi)">
        <ul className="divide-y divide-(--rule)">
          {tab === "city"
            ? ["", ...CITIES].map((c) => {
                const on = s.city === c;
                return (
                  <li key={c || "all"}>
                    <button type="button" role="radio" aria-checked={on} onClick={() => s.setCity(c)} className="cjp-row flex min-h-[52px] w-full items-center gap-3 px-4 text-left">
                      <span className={cx("flex-1 font-journal text-[17px]", on ? "text-(--ink)" : "text-(--ink-2)")}>{c || "every city"}</span>
                      {on && <Check size={18} strokeWidth={2.6} aria-hidden className="text-(--seal)" />}
                    </button>
                  </li>
                );
              })
            : OPTIONS[tab].map((o) => {
                const on = (s.filters[tab] as Array<string | number>).includes(o);
                return (
                  <li key={String(o)}>
                    <button type="button" role="checkbox" aria-checked={on} onClick={() => s.toggle(tab, o as Filters[Group][number])} className="cjp-row flex min-h-[52px] w-full items-center gap-3 px-4 text-left">
                      <span className="min-w-0 flex-1 font-journal text-[17px] text-(--ink-2)">
                        {label(tab, o)}
                        {tab === "price" && <span className="ml-2 text-[14px] italic text-(--faint)">{PRICE_WORDS[o as number]}</span>}
                      </span>
                      <span className="cjp-check" data-on={on} aria-hidden>
                        <Check size={16} strokeWidth={3} />
                      </span>
                    </button>
                  </li>
                );
              })}
        </ul>
        {tab === "amenities" && <p className="border-t border-(--rule) px-4 py-2 font-hand text-[18px] text-(--muted)">every ticked amenity must be there</p>}
      </div>
    </PaperSheet>
  );
}
