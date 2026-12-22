import { Bookmark, Compass, House, Search, User } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Dabs } from "./components/Dabs";
import { LightboxProvider } from "./components/Lightbox";
import { Toaster } from "./components/Toaster";
import { base, to } from "./theme";

// The frame around every page: a minimal top bar that floats transparently over imagery and turns
// solid linen once you scroll (desktop), and a compact bottom bar on mobile.

function useScrolled(px = 24) {
  const [s, setS] = useState(false);
  useEffect(() => {
    const on = () => setS(window.scrollY > px);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [px]);
  return s;
}

function SearchPill({ compact = false }: { compact?: boolean }) {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        nav(to.search(q.trim() ? `q=${encodeURIComponent(q.trim().toLowerCase())}` : ""));
        setQ("");
      }}
      className={`group flex h-11 items-center gap-2 rounded-full border border-(--ink)/15 bg-(--linen) pr-1.5 pl-4 shadow-[0_4px_18px_-10px_rgba(36,33,58,.5)] transition-colors focus-within:border-(--violet) hover:border-(--ink)/35 ${compact ? "w-64" : "w-[340px]"}`}
    >
      <Search size={17} className="shrink-0 text-(--violet)" aria-hidden />
      <label htmlFor="c4-pill" className="sr-only">
        search cafes
      </label>
      <input
        id="c4-pill"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="a drink, a mood, a neighborhood"
        className="min-w-0 flex-1 bg-transparent font-manrope text-[14px] text-(--ink) placeholder:text-(--ink-2)/70 focus:outline-none"
      />
      <button type="submit" className="h-8 rounded-full bg-(--ink) px-3.5 font-manrope text-[12px] font-semibold text-(--linen) hover:bg-(--violet) active:bg-(--ink)">
        look
      </button>
    </form>
  );
}

const NAV = [
  { to: base, label: "discover", icon: House, end: true },
  { to: `${base}/search`, label: "search", icon: Compass, end: false },
  { to: `${base}/saved`, label: "saved", icon: Bookmark, end: false },
  { to: `${base}/me`, label: "me", icon: User, end: false },
];

function TopBar() {
  const scrolled = useScrolled();
  const { pathname } = useLocation();
  const onSearch = pathname.startsWith(`${base}/search`);
  return (
    <header
      className={`sticky top-0 z-50 -mb-16 h-16 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled ? "border-b border-(--ink)/10 bg-(--linen) shadow-[0_6px_20px_-16px_rgba(36,33,58,.6)]" : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center gap-3 px-4 md:px-8">
        {/* the logo is a small wall plate, legible over any photo */}
        <Link to={base} className={`inline-flex items-center gap-2 rounded-[3px] px-3 py-1.5 transition-colors ${scrolled ? "" : "bg-(--linen) shadow-sm"}`} aria-label="cafe luvrs, discover">
          <Dabs set="dusk" count={3} size={26} />
          <span className="font-paint text-[22px] leading-none font-semibold italic">cafe luvrs</span>
        </Link>
        <nav aria-label="main" className={`ml-2 hidden items-center gap-0.5 rounded-full p-1 md:flex ${scrolled ? "" : "bg-(--linen) shadow-sm"}`}>
          {NAV.filter((n) => n.label !== "search").map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 font-manrope text-[13px] font-semibold transition-colors ${isActive ? "bg-(--ink) text-(--linen)" : "text-(--ink) hover:bg-(--linen-2) active:bg-(--linen-3)"}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {!onSearch && (
            <div className="hidden md:block">
              <SearchPill compact={false} />
            </div>
          )}
          {!onSearch && (
            <Link to={to.search()} aria-label="search" className="grid h-11 w-11 place-items-center rounded-full bg-(--linen) text-(--ink) shadow-sm hover:bg-white active:bg-(--linen-2) md:hidden">
              <Search size={19} aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function BottomBar() {
  return (
    <nav aria-label="main" className="fixed inset-x-0 bottom-0 z-50 border-t border-(--ink)/10 bg-(--linen) pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
        {NAV.map((n) => (
          <li key={n.to}>
            <NavLink
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `relative flex h-full flex-col items-center justify-center gap-1 font-manrope text-[11px] font-semibold transition-colors active:bg-(--linen-2) ${isActive ? "text-(--ink)" : "text-(--ink-2)/75 hover:text-(--ink)"}`
              }
            >
              {({ isActive }) => (
                <>
                  <n.icon size={21} aria-hidden strokeWidth={isActive ? 2.3 : 1.8} />
                  {n.label}
                  {isActive && <Dabs set="dusk" count={3} size={22} className="absolute bottom-1" />}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Colophon() {
  return (
    <footer className="mt-24 border-t border-(--ink)/10 px-4 pt-8 pb-28 md:px-8 md:pb-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 md:flex-row md:items-center">
        <Dabs set="rose" count={5} size={40} />
        <p className="font-paint text-[17px] italic text-(--ink-2)">
          cafe luvrs, visual discovery. paintings are code-drawn in broken colour by anidoodle; photographs from unsplash.
        </p>
        <p className="font-manrope text-[12px] text-(--ink-2)/80 md:ml-auto">a demo: everything you do stays in this browser.</p>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="c4 relative min-h-screen font-manrope">
      <a href="#c4-main" className="sr-only z-[95] rounded bg-(--ink) px-3 py-2 text-(--linen) focus:not-sr-only focus:fixed focus:top-12 focus:left-4">
        skip to content
      </a>
      <LightboxProvider>
        <TopBar />
        <main id="c4-main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Colophon />
        <BottomBar />
        <Toaster />
      </LightboxProvider>
      <div id="c4-portal" />
    </div>
  );
}

// the space a page leaves at the top so its content clears the floating bar
export const TOP_GAP = "pt-20 md:pt-24";
