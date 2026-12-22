import { SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useCafeSearch } from "../../../hooks/useCafes";
import { useSearchState } from "../../../hooks/useForms";
import { plural, priceLabel } from "../../../lib/format";
import { AMENITIES, ATMOSPHERES, COFFEE_TYPES, PRICES } from "../../../lib/search";
import { CafeRow } from "../components/CafeRow";
import { SearchBox } from "../components/SearchBox";
import { Sheet } from "../components/Sheet";
import { Empty, RowSkeleton, Segmented } from "../components/ui";
import { Page } from "../layout";
import { CITIES, btn, chip, label, link } from "../theme";

const TRY = ["bakery", "roasters", "mission st", "tartine", "croissant", "tea"];

type S = ReturnType<typeof useSearchState>;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-b border-[#e7e5e4] py-5 first:pt-0 last:border-b-0">
      <legend className={`${label} mb-3`}>{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

// every filter group, live: changes apply as you tap, the footer shows the result count
function FilterSheet({ open, onClose, s, count, loading }: { open: boolean; onClose: () => void; s: S; count: number; loading: boolean }) {
  const f = s.filters;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="filters"
      description={s.activeCount ? `${plural(s.activeCount, "filter")} on` : "narrow it down"}
      size="lg"
      footer={
        <>
          <button type="button" className={`${btn.quiet} mr-auto`} onClick={s.clearFilters} disabled={!s.activeCount}>
            clear all
          </button>
          <button type="button" className={btn.primary} onClick={onClose}>
            {loading ? "show cafes" : `show ${plural(count, "cafe")}`}
          </button>
        </>
      }
    >
      <Group title="availability">
        <button type="button" aria-pressed={f.openNow} className={chip(f.openNow)} onClick={s.toggleOpenNow}>
          <span className={`h-1.5 w-1.5 rounded-full ${f.openNow ? "bg-[#8fd3ae]" : "bg-[#1f6f4a]"}`} aria-hidden /> open now
        </button>
      </Group>
      <Group title="coffee">
        {COFFEE_TYPES.map((t) => (
          <button key={t} type="button" aria-pressed={f.coffeeTypes.includes(t)} className={chip(f.coffeeTypes.includes(t))} onClick={() => s.toggle("coffeeTypes", t)}>
            {t}
          </button>
        ))}
      </Group>
      <Group title="atmosphere">
        {ATMOSPHERES.map((t) => (
          <button key={t} type="button" aria-pressed={f.atmosphere.includes(t)} className={chip(f.atmosphere.includes(t))} onClick={() => s.toggle("atmosphere", t)}>
            {t}
          </button>
        ))}
      </Group>
      <Group title="price">
        {PRICES.map((p) => (
          <button key={p} type="button" aria-pressed={f.price.includes(p)} aria-label={`price ${p} of 3`} className={`${chip(f.price.includes(p))} min-w-12 justify-center tabular-nums`} onClick={() => s.toggle("price", p)}>
            {priceLabel(p)}
          </button>
        ))}
      </Group>
      <Group title="amenities (all must match)">
        {AMENITIES.map((t) => (
          <button key={t} type="button" aria-pressed={f.amenities.includes(t)} className={chip(f.amenities.includes(t))} onClick={() => s.toggle("amenities", t)}>
            {t}
          </button>
        ))}
      </Group>
    </Sheet>
  );
}

export function SearchPage() {
  const s = useSearchState();
  const { results, total, live, loading } = useCafeSearch(s.q, s.filters, s.city || undefined);
  const [sheet, setSheet] = useState(false);
  const f = s.filters;

  // picking a city from suggestions clears the text and sets the city in one write
  const pickCity = (city: string) => s.update({ q: "", city });

  // the quick row: the most-used filters, everything else lives in the sheet
  const quick: Array<{ key: string; on: boolean; label: string; onClick: () => void }> = [
    { key: "open", on: f.openNow, label: "open now", onClick: s.toggleOpenNow },
    ...(["pour-over", "espresso", "matcha"] as const).map((t) => ({ key: t, on: f.coffeeTypes.includes(t), label: t, onClick: () => s.toggle("coffeeTypes", t) })),
    ...(["quiet", "laptop-friendly", "cozy"] as const).map((t) => ({ key: t, on: f.atmosphere.includes(t), label: t, onClick: () => s.toggle("atmosphere", t) })),
    { key: "p1", on: f.price.includes(1), label: "$", onClick: () => s.toggle("price", 1) },
  ];
  // active filters that are not in the quick row still show up as removable chips
  const quickKeys = new Set(quick.map((q) => q.key));
  const extra: Array<{ key: string; label: string; onClick: () => void }> = [
    ...f.coffeeTypes.filter((t) => !quickKeys.has(t)).map((t) => ({ key: t, label: t, onClick: () => s.toggle("coffeeTypes", t) })),
    ...f.atmosphere.filter((t) => !quickKeys.has(t)).map((t) => ({ key: t, label: t, onClick: () => s.toggle("atmosphere", t) })),
    ...f.price.filter((p) => p !== 1).map((p) => ({ key: `p${p}`, label: priceLabel(p), onClick: () => s.toggle("price", p) })),
    ...f.amenities.map((t) => ({ key: t, label: t, onClick: () => s.toggle("amenities", t) })),
  ];

  const where = s.city || "every city";
  return (
    <Page>
      <header className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-9">
          <h1 className="font-display text-[44px] leading-none tracking-[-0.02em] md:text-[64px]">
            search
          </h1>
          <div className="mt-6">
            <SearchBox q={s.q} onQ={s.setQ} onCity={pickCity} />
          </div>
        </div>
      </header>

      <div className="mt-5 grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-9">
          <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0">
            <Segmented
              label="city"
              size="sm"
              value={s.city || "all"}
              onChange={(v) => s.setCity(v === "all" ? "" : v)}
              options={[{ value: "all", label: "all cities" }, ...CITIES.map((c) => ({ value: c, label: c }))]}
            />
          </div>
          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="quick filters">
            <button type="button" onClick={() => setSheet(true)} className={chip(s.activeCount > 0)} aria-haspopup="dialog">
              <SlidersHorizontal size={14} strokeWidth={1.75} aria-hidden /> filters
              {s.activeCount > 0 && <span className="grid h-4 min-w-4 place-items-center rounded-full bg-white px-1 text-[10px] font-semibold tabular-nums text-[#111]">{s.activeCount}</span>}
            </button>
            <span className="mx-1 w-px shrink-0 self-stretch bg-[#e7e5e4]" aria-hidden />
            {quick.map((q) => (
              <button key={q.key} type="button" aria-pressed={q.on} onClick={q.onClick} className={chip(q.on)} aria-label={q.key === "p1" ? "price $ (budget)" : undefined}>
                {q.label}
              </button>
            ))}
            {extra.map((x) => (
              <button key={x.key} type="button" aria-pressed onClick={x.onClick} className={chip(true)} aria-label={`remove ${x.label}`}>
                {x.label} <span aria-hidden>×</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <section aria-labelledby="c2-results" className="mt-10 grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-9">
          <div className="flex items-baseline justify-between border-b border-[#e7e5e4] pb-3">
            <h2 id="c2-results" className="text-[13px] text-[#6b6b6b]" aria-live="polite">
              {loading ? (
                "searching…"
              ) : (
                <>
                  <span className="font-medium tabular-nums text-[#111]">{plural(total, "cafe")}</span> in {where}
                  {s.q && <> for “{s.q}”</>}
                </>
              )}
            </h2>
            {(s.activeCount > 0 || s.q || s.city) && (
              <button type="button" onClick={s.clearAll} className={`${btn.quiet} -mr-3`}>
                reset
              </button>
            )}
          </div>
          {loading ? (
            <div aria-busy="true" aria-label="loading results">
              {Array.from({ length: 5 }, (_, i) => (
                <RowSkeleton key={i} />
              ))}
            </div>
          ) : results.length ? (
            <ul className="c2-rise">
              {results.map((c) => (
                <CafeRow key={c.id} cafe={c} why={c.tagline} />
              ))}
            </ul>
          ) : (
            <div className="mt-8">
              <Empty
                title="nothing brewing here"
                body={live && s.activeCount > 0 ? "we don’t know the hours, prices or vibe of real shops yet. clear the filters to see them all." : `no cafes match ${s.q ? `“${s.q}” with ` : ""}these filters${s.city ? ` in ${s.city}` : ""}. try fewer filters or another city.`}
                action={
                  <div className="flex flex-wrap gap-2 md:justify-center">
                    {s.activeCount > 0 && (
                      <button type="button" className={btn.primary} onClick={s.clearFilters}>
                        clear filters
                      </button>
                    )}
                    <button type="button" className={btn.ghost} onClick={s.clearAll}>
                      start over
                    </button>
                  </div>
                }
              />
            </div>
          )}
        </div>
        <aside className="col-span-12 lg:col-span-3" aria-labelledby="c2-try">
          <p id="c2-try" className={`${label} border-b border-[#e7e5e4] pb-3`}>
            try searching
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 lg:block">
            {TRY.map((t) => (
              <li key={t}>
                <button type="button" onClick={() => s.setQ(t)} className={`py-1.5 font-display text-[20px] italic text-[#6b6b6b] hover:text-[#111] ${link}`}>
                  {t}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <FilterSheet open={sheet} onClose={() => setSheet(false)} s={s} count={total} loading={loading} />
    </Page>
  );
}
