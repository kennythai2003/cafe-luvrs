import { ChevronDown, Clock, Hash, MapPin, Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { AppBar, BottomSpacer, Screen, Sheet } from "../../../components/app";
import { Img } from "../../../components/Img";
import { useCafeSearch, useSuggestions } from "../../../hooks/useCafes";
import { useSearchState } from "../../../hooks/useForms";
import { plural, priceLabel } from "../../../lib/format";
import { AMENITIES, ATMOSPHERES, COFFEE_TYPES, PRICES } from "../../../lib/search";
import { CITIES, to } from "../../theme";
import { CafeListRow, SaveIconButton } from "../rows";
import { CitySheet } from "../sheets";
import { useRecentSearches } from "../state";
import { barTitle, chipCls, cx, pbtn } from "../theme";
import { CheckDot, Empty, Group, Row, RowSkeleton, SheetHead, Switch } from "../ui";

type S = ReturnType<typeof useSearchState>;
const TRY = ["bakery", "roasters", "mission st", "tartine", "croissant", "tea"];
const isCity = (p: string) => (CITIES as readonly string[]).includes(p);

// ---------------------------------------------------------------- filters (full page sheet)
function ChipGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 px-5">
      <legend className="pb-2.5 text-[13px] text-(--muted)">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function FilterSheet({ open, onClose, s, count, loading }: { open: boolean; onClose: () => void; s: S; count: number; loading: boolean }) {
  const f = s.filters;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      full
      title="filters"
      header={
        <SheetHead
          title="filters"
          sub={s.activeCount ? `${plural(s.activeCount, "filter")} on` : undefined}
          leading={
            <button type="button" onClick={s.clearFilters} disabled={!s.activeCount} className={cx(pbtn.text, "px-3 text-(--ink)")}>
              reset
            </button>
          }
          onClose={onClose}
        />
      }
      footer={
        <button type="button" onClick={onClose} className={cx(pbtn.dark, "w-full")} aria-live="polite">
          {loading ? "searching…" : count ? `show ${plural(count, "cafe")}` : "no cafes match"}
        </button>
      }
    >
      <div className="space-y-7 pb-6 pt-2">
        <Group title="availability">
          <Row title={<span id="lvp-open-now">open now</span>} sub="only cafes open at this minute" trailing={<Switch on={f.openNow} onChange={s.toggleOpenNow} labelledBy="lvp-open-now" />} />
        </Group>
        <Group title="city">
          {[{ v: "", l: "every city" }, ...CITIES.map((c) => ({ v: c, l: c }))].map((o) => (
            <Row key={o.v || "all"} title={o.l} ariaLabel={`${o.l}${s.city === o.v ? ", selected" : ""}`} trailing={<CheckDot on={s.city === o.v} />} onClick={() => s.setCity(o.v)} />
          ))}
        </Group>
        <ChipGroup title="coffee">
          {COFFEE_TYPES.map((t) => (
            <button key={t} type="button" aria-pressed={f.coffeeTypes.includes(t)} className={chipCls(f.coffeeTypes.includes(t))} onClick={() => s.toggle("coffeeTypes", t)}>
              {t}
            </button>
          ))}
        </ChipGroup>
        <ChipGroup title="atmosphere">
          {ATMOSPHERES.map((t) => (
            <button key={t} type="button" aria-pressed={f.atmosphere.includes(t)} className={chipCls(f.atmosphere.includes(t))} onClick={() => s.toggle("atmosphere", t)}>
              {t}
            </button>
          ))}
        </ChipGroup>
        <fieldset className="min-w-0 px-5">
          <legend className="pb-2.5 text-[13px] text-(--muted)">price</legend>
          <div className="grid grid-cols-3 gap-2">
            {PRICES.map((p) => (
              <button key={p} type="button" aria-pressed={f.price.includes(p)} aria-label={`price ${p} of 3`} className={cx(chipCls(f.price.includes(p)), "h-11 justify-center tabular-nums")} onClick={() => s.toggle("price", p)}>
                {priceLabel(p)}
              </button>
            ))}
          </div>
        </fieldset>
        <Group title="amenities" footer="cafes must have every amenity you tick.">
          {AMENITIES.map((a) => (
            <Row key={a} title={a} ariaLabel={`${a}${f.amenities.includes(a) ? ", on" : ""}`} trailing={<CheckDot on={f.amenities.includes(a)} />} onClick={() => s.toggle("amenities", a)} />
          ))}
        </Group>
      </div>
    </Sheet>
  );
}

// ---------------------------------------------------------------- suggestions (full screen while focused)
type Pick = { kind: "cafe"; id: string; text: string } | { kind: "place" | "tag" | "term"; text: string };

function SuggestRow({ icon, title, sub, onClick, trailing }: { icon: ReactNode; title: ReactNode; sub?: string; onClick: () => void; trailing?: ReactNode }) {
  return (
    <li className="flex items-center">
      <button type="button" onClick={onClick} className="app-pressable flex min-h-[52px] min-w-0 flex-1 items-center gap-3 pl-5 text-left">
        <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-(--paper-lo) text-(--muted)">{icon}</span>
        <span className="lvp-sep min-w-0 flex-1 self-stretch border-b border-(--rule) py-2.5 pr-4">
          <span className="block truncate text-[16px]">{title}</span>
          {sub && <span className="block truncate text-[13px] text-(--muted)">{sub}</span>}
        </span>
      </button>
      {trailing}
    </li>
  );
}

function Suggestions({ q, onPick, recent }: { q: string; onPick: (p: Pick) => void; recent: ReturnType<typeof useRecentSearches> }) {
  const s = useSuggestions(q);
  const term = q.trim();
  if (!term)
    return (
      <div className="lvp-fade pb-10">
        {recent.items.length > 0 && (
          <section aria-labelledby="lvp-recent">
            <div className="flex min-h-11 items-center justify-between px-5">
              <h2 id="lvp-recent" className="text-[15px] font-semibold">
                recent
              </h2>
              <button type="button" onClick={recent.clear} className={cx(pbtn.text, "-mr-2")}>
                clear
              </button>
            </div>
            <ul className="lvp-list">
              {recent.items.map((r) => (
                <SuggestRow
                  key={r}
                  icon={<Clock size={16} strokeWidth={1.75} aria-hidden />}
                  title={r}
                  onClick={() => onPick({ kind: "term", text: r })}
                  trailing={
                    <button type="button" onClick={() => recent.remove(r)} aria-label={`remove ${r} from recent`} className="lvp-press lvp-sep grid h-[52px] w-12 shrink-0 place-items-center border-b border-(--rule) text-(--faint)">
                      <X size={16} aria-hidden />
                    </button>
                  }
                />
              ))}
            </ul>
          </section>
        )}
        <section aria-labelledby="lvp-try" className="mt-4">
          <h2 id="lvp-try" className="flex min-h-11 items-center px-5 text-[15px] font-semibold">
            try
          </h2>
          <ul className="lvp-list">
            {TRY.map((t) => (
              <SuggestRow key={t} icon={<SearchIcon size={16} strokeWidth={1.75} aria-hidden />} title={<span className="font-journal text-[16px] italic">{t}</span>} onClick={() => onPick({ kind: "term", text: t })} />
            ))}
          </ul>
        </section>
      </div>
    );

  const none = !s.cafes.length && !s.places.length && !s.tags.length;
  return (
    <div className="pb-10">
      <ul className="lvp-list">
        <SuggestRow icon={<SearchIcon size={16} strokeWidth={1.75} aria-hidden />} title={<>search for “{term}”</>} sub={none ? "no quick matches; searches every name and street" : undefined} onClick={() => onPick({ kind: "term", text: term })} />
      </ul>
      {s.cafes.length > 0 && (
        <section aria-label="cafes" className="mt-3">
          <h2 className="px-5 pb-1 text-[13px] text-(--muted)">cafes</h2>
          <ul className="lvp-list">
            {s.cafes.map((c) => (
              <SuggestRow key={c.id} icon={<Img src={c.photos[0].url} w={72} h={72} alt="" className="h-full w-full object-cover" placeholder="var(--paper-lo)" />} title={<span className="font-journal text-[16px]">{c.name}</span>} sub={`${c.neighborhood}, ${c.city}`} onClick={() => onPick({ kind: "cafe", id: c.id, text: c.name })} />
            ))}
          </ul>
        </section>
      )}
      {s.places.length > 0 && (
        <section aria-label="places" className="mt-3">
          <h2 className="px-5 pb-1 text-[13px] text-(--muted)">places</h2>
          <ul className="lvp-list">
            {s.places.map((p) => (
              <SuggestRow key={p} icon={<MapPin size={16} strokeWidth={1.75} aria-hidden />} title={p} sub={isCity(p) ? "city" : "neighborhood"} onClick={() => onPick({ kind: "place", text: p })} />
            ))}
          </ul>
        </section>
      )}
      {s.tags.length > 0 && (
        <section aria-label="tags" className="mt-3">
          <h2 className="px-5 pb-1 text-[13px] text-(--muted)">tags</h2>
          <ul className="lvp-list">
            {s.tags.map((t) => (
              <SuggestRow key={t} icon={<Hash size={16} strokeWidth={1.75} aria-hidden />} title={t} onClick={() => onPick({ kind: "tag", text: t })} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- screen
export function SearchScreen() {
  const s = useSearchState();
  const { results, total, live, loading } = useCafeSearch(s.q, s.filters, s.city || undefined);
  const recent = useRecentSearches();
  const nav = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [filters, setFilters] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const f = s.filters;

  // the search page is a modal state: escape backs out of it like "cancel"
  useEffect(() => {
    if (!focused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const close = () => {
    setFocused(false);
    input.current?.blur();
    window.scrollTo({ top: 0 });
  };
  const cancel = () => {
    s.setQ("");
    close();
  };
  const pick = (p: Pick) => {
    recent.add(p.text);
    if (p.kind === "cafe") {
      close();
      nav(to(`cafe/${p.id}`));
      return;
    }
    if (p.kind === "place" && isCity(p.text)) s.update({ q: "", city: p.text });
    else s.setQ(p.text);
    close();
  };

  const quick: Array<{ key: string; on: boolean; label: string; onClick: () => void }> = [
    { key: "open", on: f.openNow, label: "open now", onClick: s.toggleOpenNow },
    ...(["pour-over", "espresso", "matcha"] as const).map((t) => ({ key: t, on: f.coffeeTypes.includes(t), label: t, onClick: () => s.toggle("coffeeTypes", t) })),
    ...(["quiet", "laptop-friendly", "cozy"] as const).map((t) => ({ key: t, on: f.atmosphere.includes(t), label: t, onClick: () => s.toggle("atmosphere", t) })),
    { key: "p1", on: f.price.includes(1), label: "$", onClick: () => s.toggle("price", 1) },
  ];
  // active filters set in the sheet that have no quick chip still show (and can be removed) here
  const quickKeys = new Set(quick.map((x) => x.key));
  const extra = [
    ...f.coffeeTypes.filter((t) => !quickKeys.has(t)).map((t) => ({ key: t, label: t, onClick: () => s.toggle("coffeeTypes", t) })),
    ...f.atmosphere.filter((t) => !quickKeys.has(t)).map((t) => ({ key: t, label: t, onClick: () => s.toggle("atmosphere", t) })),
    ...f.price.filter((p) => p !== 1).map((p) => ({ key: `p${p}`, label: priceLabel(p), onClick: () => s.toggle("price", p) })),
    ...f.amenities.map((t) => ({ key: t, label: t, onClick: () => s.toggle("amenities", t) })),
  ];

  return (
    <Screen>
      <AppBar large title="search" titleClassName={barTitle} />

      {/* sticky search field + quick filters. while focused, the field row lifts to the top of the
          screen (same input element, so the keyboard stays up) over a full-screen suggestions view */}
      <div className="sticky z-40 bg-(--paper)" style={{ top: "calc(var(--app-safe-top) + var(--app-bar-h))" }}>
        <div className="h-[60px]">
          <div className={cx(focused && "fixed inset-x-0 top-0 z-[62] bg-(--paper) pt-[var(--app-safe-top)] shadow-[0_0.5px_0_rgba(59,42,32,0.12)]")}>
            <form
              role="search"
              className="flex h-[60px] items-center gap-1 px-4"
              onSubmit={(e) => {
                e.preventDefault();
                recent.add(s.q);
                close();
              }}
            >
              <label className="relative block flex-1">
                <span className="sr-only">search cafes, neighborhoods, drinks</span>
                <SearchIcon size={18} strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-(--muted)" aria-hidden />
                <input
                  ref={input}
                  type="search"
                  inputMode="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  autoCorrect="off"
                  value={s.q}
                  onChange={(e) => s.setQ(e.target.value)}
                  onFocus={() => setFocused(true)}
                  placeholder="cafes, neighborhoods, drinks"
                  className="h-11 w-full rounded-xl bg-(--paper-lo) pl-10 pr-10 text-[16px] text-(--ink) placeholder:text-(--muted) focus-visible:outline-none"
                />
                {s.q && (
                  <button
                    type="button"
                    onClick={() => {
                      s.setQ("");
                      input.current?.focus();
                    }}
                    aria-label="clear search"
                    className="absolute right-0 top-0 grid h-11 w-11 place-items-center text-(--muted)"
                  >
                    <span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-(--faint) text-(--paper-hi)">
                      <X size={12} strokeWidth={3} aria-hidden />
                    </span>
                  </button>
                )}
              </label>
              {focused && (
                <button type="button" onClick={cancel} className={cx(pbtn.text, "lvp-fade pl-2 pr-1")}>
                  cancel
                </button>
              )}
            </form>
          </div>
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3" role="group" aria-label="quick filters">
          <button type="button" onClick={() => setFilters(true)} aria-haspopup="dialog" className={chipCls(s.activeCount > 0)}>
            <SlidersHorizontal size={15} strokeWidth={1.9} aria-hidden /> filters
            {s.activeCount > 0 && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-(--paper-hi) px-1 text-[11px] font-semibold tabular-nums text-(--ink)">{s.activeCount}</span>}
          </button>
          <button type="button" onClick={() => setCityOpen(true)} aria-haspopup="dialog" className={chipCls(Boolean(s.city))}>
            {s.city || "every city"} <ChevronDown size={15} strokeWidth={2} aria-hidden />
          </button>
          {quick.map((x) => (
            <button key={x.key} type="button" aria-pressed={x.on} onClick={x.onClick} className={chipCls(x.on)} aria-label={x.key === "p1" ? "price $, budget" : undefined}>
              {x.label}
            </button>
          ))}
          {extra.map((x) => (
            <button key={x.key} type="button" aria-pressed onClick={x.onClick} className={chipCls(true)} aria-label={`remove ${x.label}`}>
              {x.label} <X size={13} strokeWidth={2.5} aria-hidden />
            </button>
          ))}
        </div>
        <div className="h-px bg-(--rule)" aria-hidden />
      </div>

      <section aria-labelledby="lvp-results">
        <div className="flex min-h-12 items-center justify-between px-5">
          <h2 id="lvp-results" className="text-[13px] text-(--muted)" aria-live="polite">
            {loading ? (
              "searching…"
            ) : (
              <>
                <span className="font-semibold tabular-nums text-(--ink)">{plural(total, "cafe")}</span> in {s.city || "every city"}
                {s.q && <> for “{s.q}”</>}
              </>
            )}
          </h2>
          {(s.activeCount > 0 || s.q || s.city) && (
            <button type="button" onClick={s.clearAll} className={cx(pbtn.text, "-mr-2 text-[15px]")}>
              reset
            </button>
          )}
        </div>
        {loading ? (
          <div aria-busy="true" aria-label="loading results">
            {Array.from({ length: 6 }, (_, i) => (
              <RowSkeleton key={i} />
            ))}
          </div>
        ) : results.length ? (
          <ul className="lvp-list lvp-in">
            {results.map((c) => (
              <CafeListRow key={c.id} cafe={c} why={c.tagline} trailing={<SaveIconButton cafe={c} />} />
            ))}
          </ul>
        ) : (
          <Empty
            title="nothing brewing"
            body={live && s.activeCount > 0 ? "we don’t know the hours, prices or vibe of real shops yet. clear the filters to see them all." : `no cafes match ${s.q ? `“${s.q}” with ` : ""}these filters${s.city ? ` in ${s.city}` : ""}. try fewer filters or another city.`}
            action={
              <>
                {s.activeCount > 0 && (
                  <button type="button" className={pbtn.dark} onClick={s.clearFilters}>
                    clear filters
                  </button>
                )}
                <button type="button" className={pbtn.ghost} onClick={s.clearAll}>
                  start over
                </button>
              </>
            }
          />
        )}
      </section>
      <BottomSpacer />

      {focused && (
        <div className="fixed inset-0 z-[61] overflow-y-auto overscroll-contain bg-(--paper) pt-[calc(var(--app-safe-top)+68px)]" role="region" aria-label="search suggestions">
          <Suggestions q={s.q} onPick={pick} recent={recent} />
        </div>
      )}

      <FilterSheet open={filters} onClose={() => setFilters(false)} s={s} count={total} loading={loading} />
      <CitySheet open={cityOpen} onClose={() => setCityOpen(false)} value={s.city} cities={CITIES} allLabel="every city" onPick={(c) => s.setCity(c)} />
    </Screen>
  );
}
