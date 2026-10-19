import { LayoutGrid } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { CONCEPTS } from "../concepts/registry";

// A thin, neutral strip above every concept: back to the gallery, and a switcher that keeps you on
// the same page (cafe, profile, search...) in another concept, for honest side-by-side comparison.
export function ConceptBar({ current }: { current: number }) {
  const { pathname, search } = useLocation();
  const sub = pathname.replace(/^\/concept\/\d+/, "");
  const meta = CONCEPTS.find((c) => c.n === current);
  return (
    <div className="relative z-[60] bg-[#16120f] font-sans text-[12px] text-white/75">
      <div className="mx-auto flex h-9 max-w-[1400px] items-center gap-3 px-4">
        <Link to="/" className="inline-flex items-center gap-1.5 rounded px-1.5 py-1 hover:text-white" style={{ ["--ring" as string]: "#fff" }}>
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
