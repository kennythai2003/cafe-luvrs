import { Hash, MapPin, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Img } from "../../../components/Img";
import { CAFES } from "../../../hooks/useSelectors";
import { suggest } from "../../../lib/search";
import { CITIES, label, to } from "../theme";

type Item =
  | { kind: "cafe"; id: string; text: string; sub: string; photo: string }
  | { kind: "place"; id: string; text: string }
  | { kind: "tag"; id: string; text: string };

// a command-palette-feel combobox: live suggestions grouped by cafes / places / tags,
// arrow keys move, enter picks, escape closes, "/" focuses from anywhere on the page.
export function SearchBox({ q, onQ, onCity }: { q: string; onQ: (v: string) => void; onCity: (c: string) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const ref = useRef<HTMLInputElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const nav = useNavigate();
  const listId = useId();

  const items: Item[] = useMemo(() => {
    const s = suggest(CAFES, q);
    return [
      ...s.cafes.map((c): Item => ({ kind: "cafe", id: c.id, text: c.name, sub: `${c.neighborhood}, ${c.city}`, photo: c.photos[0].url })),
      ...s.places.map((p): Item => ({ kind: "place", id: `p-${p}`, text: p })),
      ...s.tags.map((t): Item => ({ kind: "tag", id: `t-${t}`, text: t })),
    ];
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/input|textarea|select/i.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  const pick = (it: Item) => {
    setOpen(false);
    if (it.kind === "cafe") nav(to(`cafe/${it.id}`));
    else if (it.kind === "place" && (CITIES as readonly string[]).includes(it.text)) {
      // the page clears q and sets the city in one url write
      onCity(it.text);
    } else onQ(it.text);
  };

  const show = open && q.trim().length > 0;
  const groups: Array<{ name: string; kind: Item["kind"] }> = [
    { name: "cafes", kind: "cafe" },
    { name: "places", kind: "place" },
    { name: "tags", kind: "tag" },
  ];

  return (
    <div ref={wrap} className="relative">
      <div className="relative">
        <Search size={20} strokeWidth={1.6} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[#6b6b6b]" aria-hidden />
        <label htmlFor="c2-q" className="sr-only">
          search cafes, neighborhoods, drinks
        </label>
        <input
          id="c2-q"
          ref={ref}
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 && items[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={q}
          onChange={(e) => {
            onQ(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((a) => Math.min(items.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(-1, a - 1));
            } else if (e.key === "Enter") {
              if (show && active >= 0 && items[active]) {
                e.preventDefault();
                pick(items[active]);
              } else setOpen(false);
            } else if (e.key === "Escape") {
              if (show) setOpen(false);
              else onQ("");
            }
          }}
          placeholder="search cafes, neighborhoods, drinks"
          className="h-14 w-full rounded-2xl border border-[#e7e5e4] bg-white pl-14 pr-24 text-[16px] text-[#111] shadow-[0_1px_0_rgba(0,0,0,.02)] transition-[border-color,box-shadow] duration-150 placeholder:text-[#a3a3a3] hover:border-[#cfccc9] focus:border-[#111] focus:shadow-[0_8px_30px_-12px_rgba(0,0,0,.18)] focus-visible:outline-none md:h-16 md:text-[18px]"
        />
        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
          {q ? (
            <button
              type="button"
              aria-label="clear search"
              onClick={() => {
                onQ("");
                ref.current?.focus();
              }}
              className="grid h-8 w-8 place-items-center rounded-full text-[#6b6b6b] transition-colors duration-150 hover:bg-[#f2f1ef] hover:text-[#111]"
            >
              <X size={16} />
            </button>
          ) : (
            <kbd className="hidden h-6 min-w-6 place-items-center rounded-md border border-[#e7e5e4] px-1.5 font-sans text-[12px] text-[#a3a3a3] md:grid" aria-hidden>
              /
            </kbd>
          )}
        </div>
      </div>

      {show && (
        <div className="c2-rise absolute inset-x-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl border border-[#e7e5e4] bg-white shadow-[0_24px_60px_-24px_rgba(0,0,0,.25)]">
          <ul id={listId} role="listbox" aria-label="suggestions" className="max-h-[60vh] overflow-y-auto py-2">
            {items.length === 0 && (
              <li role="presentation" className="px-5 py-4 text-[14px] text-[#6b6b6b]">
                no quick matches. press enter to search everything for “{q}”.
              </li>
            )}
            {groups.map((g) => {
              const rows = items.map((it, i) => ({ it, i })).filter((x) => x.it.kind === g.kind);
              if (!rows.length) return null;
              return (
                <li key={g.kind} role="presentation">
                  <p className={`${label} px-5 pb-1 pt-3`} aria-hidden>
                    {g.name}
                  </p>
                  <ul role="group" aria-label={g.name}>
                    {rows.map(({ it, i }) => (
                      <li
                        key={it.id}
                        id={`${listId}-${i}`}
                        role="option"
                        aria-selected={active === i}
                        onMouseEnter={() => setActive(i)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => pick(it)}
                        className={`flex cursor-pointer items-center gap-3 px-5 py-2.5 transition-colors duration-100 ${active === i ? "bg-[#f2f1ef]" : ""}`}
                      >
                        {it.kind === "cafe" ? (
                          <Img src={it.photo} w={72} h={72} alt="" className="h-9 w-9 rounded-lg object-cover" placeholder="#ecebe9" />
                        ) : (
                          <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f2f1ef] text-[#6b6b6b]">{it.kind === "place" ? <MapPin size={15} strokeWidth={1.75} /> : <Hash size={15} strokeWidth={1.75} />}</span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className={`block truncate ${it.kind === "cafe" ? "font-display text-[19px] leading-tight" : "text-[14px]"}`}>{it.text}</span>
                          {it.kind === "cafe" && <span className="block truncate text-[12px] text-[#6b6b6b]">{it.sub}</span>}
                        </span>
                        <span className="text-[12px] text-[#a3a3a3]">{it.kind === "cafe" ? "open" : "search"}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
