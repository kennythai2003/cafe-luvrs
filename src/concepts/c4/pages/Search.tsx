import { ChevronDown, Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArtCanvas, brokenCherries } from "../../../art";
import { CITIES } from "../../../data/cafes";
import { useCafeSearch } from "../../../hooks/useCafes";
import { useSearchState } from "../../../hooks/useForms";
import { CAFES } from "../../../hooks/useSelectors";
import { priceLabel } from "../../../lib/format";
import { AMENITIES, ATMOSPHERES, COFFEE_TYPES, PRICES, suggest } from "../../../lib/search";
import type { Filters } from "../../../types";
import { Dab, DabChip, Dabs } from "../components/Dabs";
import { Dialog, btn } from "../components/Dialog";
import { CafeCard, SkeletonCards } from "../components/Tiles";
import { C, CITY_SHORT, dabFor } from "../theme";

type GroupKey = "coffeeTypes" | "atmosphere" | "price" | "amenities";
const GROUPS: Array<{ key: GroupKey; label: string; values: Array<string | number> }> = [
  { key: "coffeeTypes", label: "coffee", values: COFFEE_TYPES },
  { key: "atmosphere", label: "atmosphere", values: ATMOSPHERES },
  { key: "price", label: "price", values: PRICES },
  { key: "amenities", label: "amenities", values: AMENITIES },
];
const valueLabel = (k: GroupKey, v: string | number) => (k === "price" ? priceLabel(v as 1 | 2 | 3) : String(v));
const PRICE_DAB = [C.gold, C.orange, C.rose];

function GroupChips({ group, s }: { group: (typeof GROUPS)[number]; s: ReturnType<typeof useSearchState> }) {
  const list = s.filters[group.key] as Array<string | number>;
  return (
    <div className="flex flex-wrap gap-2">
      {group.values.map((v) => (
        <DabChip
          key={v}
          label={valueLabel(group.key, v)}
          dab={group.key === "price" ? PRICE_DAB[(v as number) - 1] : undefined}
          pressed={list.includes(v)}
          onClick={() => s.toggle(group.key, v as Filters[GroupKey][number])}
        />
      ))}
    </div>
  );
}

// a desktop popover: escape or an outside click closes it, focus goes back to its button
function Popover({ label, count, children }: { label: string; count: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={wrap} className="relative">
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 font-manrope text-[13px] font-semibold transition-colors ${
          count ? "border-(--ink) bg-(--ink) text-(--linen) hover:bg-(--violet)" : "border-(--ink)/20 hover:border-(--ink)/50 hover:bg-(--linen-2)"
        } ${open ? "ring-2 ring-(--gold) ring-offset-1 ring-offset-(--linen)" : ""}`}
      >
        {label}
        {count > 0 && <span className="rounded-full bg-(--gold) px-1.5 text-[11px] text-(--ink)">{count}</span>}
        <ChevronDown size={14} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={id} role="group" aria-label={`${label} filters`} className="c4-rise absolute top-full left-0 z-30 mt-2 w-[min(420px,80vw)] rounded-md border border-(--ink)/10 bg-(--linen) p-4 shadow-[0_18px_40px_-20px_rgba(36,33,58,.55)]">
          {children}
        </div>
      )}
    </div>
  );
}

function OpenNow({ s }: { s: ReturnType<typeof useSearchState> }) {
  return <DabChip label="open now" dab={C.sage} pressed={s.filters.openNow} onClick={s.toggleOpenNow} />;
}

export default function Search() {
  const s = useSearchState();
  const { results, loading } = useCafeSearch(s.q, s.filters, s.city || undefined);
  const [drawer, setDrawer] = useState(false);
  const [draftQ, setDraftQ] = useState(s.q);
  const [focused, setFocused] = useState(false);
  const qId = useId();

  // keep the box in sync when the url changes from elsewhere (mood tiles, header pill)
  useEffect(() => setDraftQ(s.q), [s.q]);
  // write the query to the url shortly after typing stops
  useEffect(() => {
    if (draftQ === s.q) return;
    const t = setTimeout(() => s.setQ(draftQ.toLowerCase()), 220);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftQ]);

  const sug = suggest(CAFES, draftQ);
  const hasSug = focused && draftQ.trim().length > 0 && (sug.places.length + sug.tags.length > 0);

  const active: Array<{ key: GroupKey | "openNow"; v?: string | number; label: string }> = [
    ...GROUPS.flatMap((g) => (s.filters[g.key] as Array<string | number>).map((v) => ({ key: g.key, v, label: valueLabel(g.key, v) }))),
    ...(s.filters.openNow ? [{ key: "openNow" as const, label: "open now" }] : []),
  ];

  return (
    <div className="pt-20 md:pt-24">
      <section className="mx-auto max-w-[1440px] px-4 md:px-8" aria-labelledby="c4-search-t">
        <h1 id="c4-search-t" className="font-paint text-[44px] leading-none font-medium italic md:text-[64px]">
          find a room to love
        </h1>
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <label htmlFor={qId} className="sr-only">
              search by name, drink, neighborhood or tag
            </label>
            <div className="flex h-14 items-center gap-3 rounded-full border border-(--ink)/20 bg-white/60 px-5 transition-colors focus-within:border-(--violet) hover:border-(--ink)/40">
              <SearchIcon size={20} className="text-(--violet)" aria-hidden />
              <input
                id={qId}
                value={draftQ}
                onChange={(e) => setDraftQ(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                placeholder="try: hojicha, greenhouse, silver lake"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent font-manrope text-[16px] focus:outline-none"
              />
              {draftQ && (
                <button type="button" onClick={() => setDraftQ("")} aria-label="clear search" className="grid h-8 w-8 place-items-center rounded-full text-(--ink-2) hover:bg-(--linen-2) hover:text-(--ink)">
                  <X size={16} aria-hidden />
                </button>
              )}
            </div>
            {hasSug && (
              <div className="c4-rise absolute top-full right-0 left-0 z-40 mt-2 rounded-md border border-(--ink)/10 bg-(--linen) p-3 shadow-[0_18px_40px_-20px_rgba(36,33,58,.55)]">
                <p className="px-1 font-manrope text-[11px] font-semibold tracking-[0.14em] text-(--ink-2)">suggestions</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[...sug.places, ...sug.tags].map((x) => (
                    <DabChip key={x} label={x} size="sm" onMouseDown={(e) => e.preventDefault()} onClick={() => setDraftQ(x)} />
                  ))}
                </div>
              </div>
            )}
          </div>
          <div role="group" aria-label="city" className="flex shrink-0 gap-1 self-start rounded-full bg-(--linen-2) p-1 lg:self-auto">
            {["", ...CITIES].map((c) => (
              <button
                key={c || "all"}
                type="button"
                aria-pressed={s.city === c}
                onClick={() => s.setCity(c)}
                className={`h-10 rounded-full px-4 font-manrope text-[13px] font-semibold transition-colors ${s.city === c ? "bg-(--ink) text-(--linen)" : "text-(--ink) hover:bg-(--linen-3)"}`}
              >
                <span className="sm:hidden">{c ? CITY_SHORT[c] : "all"}</span>
                <span className="hidden sm:inline">{c || "all cities"}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* sticky filter bar: popovers on desktop, a drawer on mobile */}
      <div className="sticky top-16 z-40 mt-5 border-y border-(--ink)/10 bg-(--linen)">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2 px-4 py-2.5 md:px-8">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-(--ink)/20 px-3.5 font-manrope text-[13px] font-semibold hover:border-(--ink)/50 hover:bg-(--linen-2) active:bg-(--linen-3) md:hidden"
          >
            <SlidersHorizontal size={15} aria-hidden /> filters
            {s.activeCount > 0 && <span className="rounded-full bg-(--gold) px-1.5 text-[11px]">{s.activeCount}</span>}
          </button>
          <div className="hidden items-center gap-2 md:flex">
            {GROUPS.map((g) => (
              <Popover key={g.key} label={g.label} count={(s.filters[g.key] as unknown[]).length}>
                <GroupChips group={g} s={s} />
              </Popover>
            ))}
          </div>
          <OpenNow s={s} />
          <p className="ml-auto font-manrope text-[12px] text-(--ink-2)" aria-live="polite">
            {loading ? "looking…" : `${results.length} ${results.length === 1 ? "cafe" : "cafes"}`}
          </p>
        </div>
        {active.length > 0 && (
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-4 pb-2.5 no-scrollbar md:px-8">
            {active.map((a) => (
              <button
                key={`${a.key}-${a.v ?? ""}`}
                type="button"
                onClick={() => (a.key === "openNow" ? s.toggleOpenNow() : s.toggle(a.key, a.v as Filters[GroupKey][number]))}
                className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-(--linen-2) px-2.5 font-manrope text-[12px] hover:bg-(--linen-3)"
                aria-label={`remove filter ${a.label}`}
              >
                <Dab color={dabFor(a.label)} /> {a.label} <X size={12} aria-hidden />
              </button>
            ))}
            <button type="button" onClick={s.clearFilters} className={`${btn.text} shrink-0 pl-1`}>
              clear filters
            </button>
          </div>
        )}
      </div>

      <section className="mx-auto mt-8 max-w-[1440px] px-4 md:px-8" aria-label="results" aria-busy={loading}>
        {loading ? (
          <SkeletonCards n={8} />
        ) : results.length === 0 ? (
          <div className="mx-auto grid max-w-3xl items-center gap-8 py-8 md:grid-cols-[220px_1fr]">
            <div className="mx-auto w-44 bg-[#2d2a45] p-2 md:w-full">
              <ArtCanvas piece={brokenCherries} label="a painting of ripening coffee cherries on the branch" />
            </div>
            <div className="text-center md:text-left">
              <Dabs set="rose" count={4} size={40} />
              <h2 className="mt-3 font-paint text-[34px] leading-tight font-medium italic">nothing hangs here yet</h2>
              <p className="mt-2 font-manrope text-[15px] text-(--ink-2)">no cafe matches all of that. try fewer filters, another city, or a different word.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
                {s.activeCount > 0 && (
                  <button type="button" className={btn.primary} onClick={s.clearFilters}>
                    clear filters
                  </button>
                )}
                <button
                  type="button"
                  className={btn.ghost}
                  onClick={() => {
                    setDraftQ("");
                    s.clearAll();
                  }}
                >
                  start over
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
            {results.map((c, i) => (
              <CafeCard key={c.id} cafe={c} index={i % 2} />
            ))}
          </div>
        )}
      </section>

      <Dialog
        open={drawer}
        onClose={() => setDrawer(false)}
        variant="drawer"
        title="filters"
        kicker="refine the wall"
        footer={
          <>
            <button type="button" className={btn.ghost} onClick={s.clearFilters} disabled={!s.activeCount}>
              clear
            </button>
            <button type="button" className={btn.primary} onClick={() => setDrawer(false)}>
              {loading ? "show cafes" : `show ${results.length} ${results.length === 1 ? "cafe" : "cafes"}`}
            </button>
          </>
        }
      >
        <div className="space-y-7">
          <div>
            <h3 className="mb-3 font-paint text-[22px] italic">when</h3>
            <OpenNow s={s} />
          </div>
          {GROUPS.map((g) => (
            <div key={g.key}>
              <h3 className="mb-3 font-paint text-[22px] italic">{g.label}</h3>
              <GroupChips group={g} s={s} />
            </div>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
