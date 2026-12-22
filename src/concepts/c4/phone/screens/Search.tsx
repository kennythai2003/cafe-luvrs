// search: a sticky field, a shelf of mood / coffee chips with dab markers, a full filters sheet with
// a sticky "show n" footer, and results as a two-column grid of photo cards. state lives in the url.
import { Images, Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import { AppBar, BottomSpacer, Screen, Sheet } from "../../../../components/app";
import { ArtCanvas, brokenCherries } from "../../../../art";
import { Img } from "../../../../components/Img";
import { CITIES } from "../../../../data/cafes";
import { useCafeSearch } from "../../../../hooks/useCafes";
import { useSearchState } from "../../../../hooks/useForms";
import { CAFES } from "../../../../hooks/useSelectors";
import { openState, plural, priceLabel } from "../../../../lib/format";
import { AMENITIES, ATMOSPHERES, COFFEE_TYPES, EMPTY_FILTERS, PRICES, suggest } from "../../../../lib/search";
import type { Cafe, Filters } from "../../../../types";
import { Dab, DabChip } from "../../components/Dabs";
import { C, dabFor, to } from "../../theme";
import { useViewer } from "../Viewer";
import { PhotoSave, SheetTitle, cx, pb } from "../ui";

type GroupKey = "coffeeTypes" | "atmosphere" | "price" | "amenities";
const GROUPS: Array<{ key: GroupKey; label: string; values: Array<string | number> }> = [
  { key: "coffeeTypes", label: "coffee", values: COFFEE_TYPES },
  { key: "atmosphere", label: "atmosphere", values: ATMOSPHERES },
  { key: "price", label: "price", values: PRICES },
  { key: "amenities", label: "amenities", values: AMENITIES },
];
const PRICE_DAB = [C.gold, C.orange, C.rose];
const valueLabel = (k: GroupKey, v: string | number) => (k === "price" ? priceLabel(v as 1 | 2 | 3) : String(v));
type S = ReturnType<typeof useSearchState>;

// the quick shelf under the field: moods first, then drinks
const QUICK: Array<{ key: "atmosphere" | "coffeeTypes"; v: string }> = [
  ...ATMOSPHERES.map((v) => ({ key: "atmosphere" as const, v })),
  ...COFFEE_TYPES.map((v) => ({ key: "coffeeTypes" as const, v })),
];

function ResultCard({ cafe, index }: { cafe: Cafe; index: number }) {
  const { open } = useViewer();
  const os = openState(cafe);
  return (
    <article className="p-hang" style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}>
      <div className="relative overflow-hidden rounded-[3px] bg-(--linen-2)">
        <Link to={to.cafe(cafe.id)} className="p-photo p-press block" aria-label={`${cafe.name}, ${cafe.neighborhood}`}>
          <Img src={cafe.photos[index % 2 ? Math.min(1, cafe.photos.length - 1) : 0].url} w={360} h={450} alt="" className="aspect-[4/5] w-full object-cover" />
        </Link>
        <PhotoSave cafeId={cafe.id} className="absolute top-0.5 right-0.5" />
        <button
          type="button"
          onClick={() => open(cafe.photos.map((p) => ({ photo: p, cafeId: cafe.id })))}
          className="p-press absolute bottom-0 left-0 grid h-11 min-w-11 place-items-center px-1.5"
          aria-label={`view ${cafe.photos.length} photos of ${cafe.name}`}
        >
          <span className="inline-flex h-7 items-center gap-1 rounded-full bg-(--linen)/95 px-2.5 text-[12px] font-semibold text-(--ink)">
            <Images size={13} aria-hidden /> {cafe.photos.length}
          </span>
        </button>
      </div>
      <Link to={to.cafe(cafe.id)} className="block min-h-11 px-0.5 pt-2 active:opacity-70">
        <h3 className="truncate font-paint text-[20px] leading-tight font-semibold italic">{cafe.name}</h3>
        <p className="truncate text-[11.5px] text-(--ink-2)">
          {cafe.neighborhood} · {priceLabel(cafe.price)} · <span className={os.open ? "text-[#4f6b3f]" : ""}>{os.label}</span>
        </p>
        <p className="mt-1 flex flex-wrap gap-x-2 text-[11.5px]">
          {cafe.coffeeTypes.slice(0, 2).map((t) => (
            <span key={t} className="inline-flex items-center gap-1">
              <Dab color={dabFor(t)} /> {t}
            </span>
          ))}
        </p>
      </Link>
    </article>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-x-2.5 gap-y-5 px-3" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/5] rounded-[3px]" />
          <div className="skeleton mt-2.5 h-4 w-3/4 rounded" />
          <div className="skeleton mt-1.5 h-2.5 w-1/2 rounded" />
        </div>
      ))}
    </div>
  );
}

function FiltersSheet({ open, onClose, s, count, loading }: { open: boolean; onClose: () => void; s: S; count: number; loading: boolean }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      full
      title="filters"
      header={
        <SheetTitle
          title="filters"
          kicker="refine the wall"
          trailing={
            <button type="button" onClick={() => s.update({ city: "", filters: EMPTY_FILTERS })} disabled={!s.activeCount && !s.city} className="h-11 rounded-full px-3 text-[14px] font-semibold text-(--violet) active:bg-(--linen-2) disabled:opacity-35">
              clear
            </button>
          }
        />
      }
      footer={
        <button type="button" className={`${pb.primary} w-full`} onClick={onClose}>
          {loading ? "show cafes" : count === 0 ? "nothing matches yet" : `show ${plural(count, "cafe")}`}
        </button>
      }
    >
      <div className="space-y-7 px-5 pt-1 pb-6">
        <section>
          <h3 className="mb-2.5 font-paint text-[22px] font-semibold italic">when</h3>
          <DabChip label="open now" dab={C.sage} pressed={s.filters.openNow} onClick={s.toggleOpenNow} className="h-11! px-4!" />
        </section>
        <section>
          <h3 className="mb-2.5 font-paint text-[22px] font-semibold italic">city</h3>
          <div className="flex flex-wrap gap-2">
            {["", ...CITIES].map((c) => (
              <DabChip key={c || "all"} label={c || "every city"} dab={c ? dabFor(c) : C.lilac} pressed={s.city === c} onClick={() => s.setCity(c)} className="h-11! px-4!" />
            ))}
          </div>
        </section>
        {GROUPS.map((g) => {
          const list = s.filters[g.key] as Array<string | number>;
          return (
            <section key={g.key}>
              <h3 className="mb-2.5 font-paint text-[22px] font-semibold italic">
                {g.label} {list.length > 0 && <span className="font-manrope text-[12px] font-semibold not-italic text-(--violet)">· {list.length}</span>}
              </h3>
              <div className="flex flex-wrap gap-2">
                {g.values.map((v) => (
                  <DabChip
                    key={v}
                    label={valueLabel(g.key, v)}
                    dab={g.key === "price" ? PRICE_DAB[(v as number) - 1] : undefined}
                    pressed={list.includes(v)}
                    onClick={() => s.toggle(g.key, v as Filters[GroupKey][number])}
                    className="h-11! px-4!"
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </Sheet>
  );
}

export default function SearchScreen() {
  const s = useSearchState();
  const { results, loading } = useCafeSearch(s.q, s.filters, s.city || undefined);
  const [draft, setDraft] = useState(s.q);
  const [focused, setFocused] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const qId = useId();

  // follow the url when it changes from elsewhere (mood tiles, deep links)
  useEffect(() => setDraft(s.q), [s.q]);
  // write the query to the url shortly after typing stops
  useEffect(() => {
    if (draft === s.q) return;
    const t = setTimeout(() => s.setQ(draft.toLowerCase()), 240);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const sug = suggest(CAFES, draft);
  const sugs = [...sug.places, ...sug.tags].slice(0, 6);
  const showSug = focused && draft.trim().length > 0 && sugs.length > 0;
  const chosen = (k: "atmosphere" | "coffeeTypes", v: string) => (s.filters[k] as string[]).includes(v);
  // pressed chips float to the front of the shelf so you always see what's on
  const quick = [...QUICK.filter((x) => chosen(x.key, x.v)), ...QUICK.filter((x) => !chosen(x.key, x.v))];

  return (
    <Screen>
      <AppBar title="find a room" large />
      <div className="p-sticky pt-1 pb-2 shadow-[0_0.5px_0_rgba(36,33,58,.12)]">
        <form
          role="search"
          className="px-4"
          onSubmit={(e) => {
            e.preventDefault();
            s.setQ(draft.trim().toLowerCase());
            (document.activeElement as HTMLElement | null)?.blur();
          }}
        >
          <label htmlFor={qId} className="sr-only">
            search by name, drink, neighborhood or tag
          </label>
          <div className="flex h-11 items-center gap-2 rounded-xl bg-(--linen-2) pr-1 pl-3 focus-within:ring-2 focus-within:ring-(--violet)/50">
            <SearchIcon size={18} className="shrink-0 text-(--violet)" aria-hidden />
            <input
              id={qId}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              placeholder="hojicha, greenhouse, silver lake"
              className="min-w-0 flex-1 bg-transparent text-[16px] placeholder:text-(--ink-2)/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {draft && (
              <button type="button" onClick={() => setDraft("")} aria-label="clear search" className="grid h-10 w-10 place-items-center rounded-full text-(--ink-2) active:bg-(--linen-3)">
                <X size={17} aria-hidden />
              </button>
            )}
          </div>
        </form>
        {showSug ? (
          <div className="app-shelf mt-2" aria-label="suggestions">
            {sugs.map((x) => (
              <DabChip key={x} label={x} onMouseDown={(e) => e.preventDefault()} onClick={() => setDraft(x)} className="h-10!" />
            ))}
          </div>
        ) : (
          <div className="app-shelf mt-2 gap-2!" role="group" aria-label="quick filters">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className={cx("p-press inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold", s.activeCount ? "border-(--ink) bg-(--ink) text-(--linen)" : "border-(--ink)/20 bg-(--linen)")}
            >
              <SlidersHorizontal size={15} aria-hidden /> filters
              {s.activeCount + (s.city ? 1 : 0) > 0 && <span className="rounded-full bg-(--gold) px-1.5 text-[11px] text-(--ink)">{s.activeCount + (s.city ? 1 : 0)}</span>}
            </button>
            <DabChip label="open now" dab={C.sage} pressed={s.filters.openNow} onClick={s.toggleOpenNow} className="h-10!" />
            {quick.map((x) => (
              <DabChip key={`${x.key}-${x.v}`} label={x.v} pressed={chosen(x.key, x.v)} onClick={() => s.toggle(x.key, x.v as never)} className="h-10!" />
            ))}
          </div>
        )}
      </div>

      <p className="px-5 pt-3 pb-2.5 text-[12px] text-(--ink-2)" aria-live="polite">
        {loading ? "looking along the walls…" : `${plural(results.length, "cafe")}${s.city ? ` in ${s.city}` : ""}`}
      </p>

      <section aria-label="results" aria-busy={loading}>
        {loading ? (
          <SkeletonGrid />
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center px-8 pt-4 pb-8 text-center">
            <div className="w-40 rounded-[4px] bg-[#2d2a45] p-2">
              <ArtCanvas piece={brokenCherries} label="a painting of ripening coffee cherries on the branch" />
            </div>
            <h2 className="mt-5 font-paint text-[28px] leading-tight font-medium italic">nothing hangs here yet</h2>
            <p className="mt-1.5 text-[14px] leading-relaxed text-(--ink-2)">no cafe matches all of that. try fewer filters, another city, or a different word.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {(s.activeCount > 0 || s.city) && (
                <button type="button" className={pb.primary} onClick={() => s.update({ city: "", filters: EMPTY_FILTERS })}>
                  clear filters
                </button>
              )}
              <button
                type="button"
                className={pb.ghost}
                onClick={() => {
                  setDraft("");
                  s.clearAll();
                }}
              >
                start over
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-5 px-3">
            {results.map((c, i) => (
              <ResultCard key={c.id} cafe={c} index={i} />
            ))}
          </div>
        )}
      </section>
      <BottomSpacer />

      <FiltersSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} s={s} count={results.length} loading={loading} />
    </Screen>
  );
}
