import { ChevronDown, Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { useCafeSearch } from "../../../hooks/useCafes";
import { useSearchState } from "../../../hooks/useForms";
import { priceLabel } from "../../../lib/format";
import { AMENITIES, ATMOSPHERES, COFFEE_TYPES, PRICES } from "../../../lib/search";
import { CafeRow, CafeRowSkeleton } from "../components/CafeRow";
import { Chip, EmptyState, Segmented } from "../components/ui";
import { useFriendCafeHeat } from "../local";
import { btn, CITIES, cx } from "../theme";

export default function Search() {
  const s = useSearchState();
  const { results, loading } = useCafeSearch(s.q, s.filters, s.city || undefined);
  const heat = useFriendCafeHeat();
  const [panel, setPanel] = useState(s.activeCount - (s.filters.openNow ? 1 : 0) > 0);
  const panelId = useId();
  const inputId = useId();

  // friends-first ordering: cafes more of your club love float up, otherwise keep search order
  const sorted = useMemo(() => {
    const score = new Map(heat.map((h) => [h.cafeId, h.lovers.length]));
    return [...results].sort((a, b) => (score.get(b.id) ?? 0) - (score.get(a.id) ?? 0));
  }, [results, heat]);
  const withFriends = sorted.filter((c) => heat.some((h) => h.cafeId === c.id)).length;
  const panelCount = s.activeCount - (s.filters.openNow ? 1 : 0);

  return (
    <div className="mx-auto w-full max-w-[720px]">
      <h1 className="mb-4 text-[26px] leading-tight font-extrabold tracking-tight md:text-[30px]">find a cafe</h1>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <label htmlFor={inputId} className="sr-only">
          search cafes, neighborhoods, drinks
        </label>
        <SearchIcon size={19} aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-(--mute)" />
        <input
          id={inputId}
          type="search"
          value={s.q}
          onChange={(e) => s.setQ(e.target.value)}
          placeholder="cafes, neighborhoods, drinks…"
          autoComplete="off"
          className="c5-field h-13 rounded-2xl border-(--line-2) bg-(--s1) pr-12 pl-11 text-[16px] [&::-webkit-search-cancel-button]:hidden"
        />
        {s.q && (
          <button type="button" onClick={() => s.setQ("")} aria-label="clear search" className="absolute top-1/2 right-2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-(--mute) hover:bg-(--s2) hover:text-(--ink) active:scale-90">
            <X size={17} aria-hidden />
          </button>
        )}
      </form>

      <div className="mt-3">
        <Segmented
          label="city"
          value={s.city}
          onChange={s.setCity}
          options={[{ value: "", label: "everywhere" }, ...CITIES.map((c) => ({ value: c as string, label: c }))]}
          className="w-fit max-w-full"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" aria-expanded={panel} aria-controls={panelId} onClick={() => setPanel((p) => !p)} className={cx(btn.base, btn.sm, panel ? btn.soft : btn.ghost)}>
          <SlidersHorizontal size={15} aria-hidden />
          filters
          {panelCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-(--ember) px-1 font-mono text-[11px] text-(--ember-ink)">{panelCount}</span>}
          <ChevronDown size={15} aria-hidden className={cx("transition-transform duration-150", panel && "rotate-180")} />
        </button>
        <Chip pressed={s.filters.openNow} onClick={s.toggleOpenNow} tone="mint">
          <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", s.filters.openNow ? "bg-[#06231a]" : "bg-(--mint)")} />
          open now
        </Chip>
        {s.activeCount > 0 && (
          <button type="button" onClick={s.clearFilters} className="rounded-full px-2 py-1 text-[13px] font-semibold text-(--peri) hover:underline">
            clear filters
          </button>
        )}
      </div>

      <div id={panelId} hidden={!panel} className="c5-in mt-3 space-y-4 rounded-2xl border border-(--line) bg-(--s1) p-4">
        <FilterGroup legend="coffee">
          {COFFEE_TYPES.map((t) => (
            <Chip key={t} pressed={s.filters.coffeeTypes.includes(t)} onClick={() => s.toggle("coffeeTypes", t)} tone="ember">
              {t}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup legend="atmosphere">
          {ATMOSPHERES.map((t) => (
            <Chip key={t} pressed={s.filters.atmosphere.includes(t)} onClick={() => s.toggle("atmosphere", t)} tone="peri">
              {t}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup legend="price">
          {PRICES.map((p) => (
            <Chip key={p} pressed={s.filters.price.includes(p)} onClick={() => s.toggle("price", p)}>
              <span className="font-mono">{priceLabel(p)}</span>
              <span className="sr-only"> price level {p}</span>
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup legend="amenities" note="must have all">
          {AMENITIES.map((t) => (
            <Chip key={t} pressed={s.filters.amenities.includes(t)} onClick={() => s.toggle("amenities", t)}>
              {t}
            </Chip>
          ))}
        </FilterGroup>
      </div>

      <div className="mt-6" aria-busy={loading}>
        <p className="mb-3 font-mono text-[12px] text-(--mute)" aria-live="polite">
          {loading ? "looking…" : `${sorted.length} ${sorted.length === 1 ? "cafe" : "cafes"} · ${withFriends} your club loves · friends first`}
        </p>
        {loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 5 }, (_, i) => (
              <CafeRowSkeleton key={i} />
            ))}
          </div>
        ) : sorted.length ? (
          <ul className="space-y-2.5">
            {sorted.map((c) => (
              <li key={c.id}>
                <CafeRow cafe={c} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<SearchIcon size={22} />}
            title="no cafes match that"
            body={s.q ? `nothing for "${s.q}" with these filters. try fewer filters or another city.` : "try fewer filters or another city."}
            action={
              <button type="button" onClick={s.clearAll} className={cx(btn.base, btn.md, btn.primary)}>
                clear everything
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}

function FilterGroup({ legend, note, children }: { legend: string; note?: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-[12.5px] font-bold text-(--mute)">
        {legend} {note && <span className="font-mono font-normal">· {note}</span>}
      </legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}
