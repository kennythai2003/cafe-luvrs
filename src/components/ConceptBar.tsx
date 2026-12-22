import { ArrowLeftRight, LayoutGrid } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CONCEPTS } from "../concepts/registry";
import { Sheet, useIsPhone } from "./app";

// A neutral comparison control above every concept: back to the gallery, and a switcher that keeps
// you on the same page (cafe, profile, search...) in another concept. On phones a strip across the
// top would make each concept feel like a web page, so it shrinks to a small tab on the left edge
// that opens a sheet.
export function ConceptBar({ current }: { current: number }) {
  const { pathname, search } = useLocation();
  const phone = useIsPhone();
  const [open, setOpen] = useState(false);
  const sub = pathname.replace(/^\/concept\/\d+/, "");
  const meta = CONCEPTS.find((c) => c.n === current);

  if (phone)
    return (
      <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`design concept ${current} of 5: switch concepts`}
          className="fixed left-0 top-1/2 z-[60] flex -translate-y-1/2 flex-col items-center gap-1 rounded-r-xl bg-[#16120f]/85 px-1 py-2.5 font-sans text-[11px] font-semibold text-white/90 shadow-lg backdrop-blur active:scale-95"
          style={{ ["--ring" as string]: "#fff" }}
        >
          <ArrowLeftRight size={13} aria-hidden />
          <span>{current}</span>
        </button>
        <Sheet open={open} onClose={() => setOpen(false)} title="design concepts">
          <div className="px-5 pb-2 font-sans text-[14px] text-black/55">same page, another direction. you are on {current}. {meta?.name}.</div>
          <ul className="px-3 pb-3 font-sans">
            {CONCEPTS.map((c) => (
              <li key={c.n}>
                <Link
                  to={`/concept/${c.n}${sub}${search}`}
                  onClick={() => setOpen(false)}
                  aria-current={c.n === current ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-3 active:bg-black/5 ${c.n === current ? "bg-black/[0.04]" : ""}`}
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[14px] font-semibold ${c.n === current ? "bg-[#16120f] text-white" : "bg-black/[0.06] text-black/70"}`}>{c.n}</span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-black/85">{c.name}</span>
                    <span className="block truncate text-[13px] text-black/50">{c.tagline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="px-5 pb-[calc(16px+env(safe-area-inset-bottom))]">
            <Link to="/concepts" onClick={() => setOpen(false)} className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#16120f] font-sans text-[15px] font-semibold text-white active:opacity-80">
              <LayoutGrid size={16} aria-hidden /> all concepts
            </Link>
          </div>
        </Sheet>
      </>
    );

  return (
    <div className="relative z-[60] bg-[#16120f] font-sans text-[12px] text-white/75">
      <div className="mx-auto flex h-9 max-w-[1400px] items-center gap-3 px-4">
        <Link to="/concepts" className="inline-flex items-center gap-1.5 rounded px-1.5 py-1 hover:text-white" style={{ ["--ring" as string]: "#fff" }}>
          <LayoutGrid size={14} aria-hidden />
          <span>all concepts</span>
        </Link>
        <span className="hidden text-white/35 sm:inline" aria-hidden>
          /
        </span>
        <span className="hidden truncate sm:inline">
          {current}. {meta?.name}
        </span>
        <nav aria-label="switch concept" className="ml-auto flex items-center gap-1">
          <span className="mr-1 hidden text-white/45 md:inline">same page in</span>
          {CONCEPTS.map((c) => (
            <Link
              key={c.n}
              to={`/concept/${c.n}${sub}${search}`}
              aria-current={c.n === current ? "page" : undefined}
              title={c.name}
              className={`grid h-6 w-6 place-items-center rounded-full transition-colors ${c.n === current ? "bg-white text-[#16120f]" : "text-white/70 hover:bg-white/15 hover:text-white"}`}
              style={{ ["--ring" as string]: "#fff" }}
            >
              {c.n}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
