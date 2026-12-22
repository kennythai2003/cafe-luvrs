// shell: rounded top nav on desktop, a floating bottom pill with a big "+" on phones.
import { useState } from "react";
import { FolderHeart, House, Plus, Search, Smile } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { CafePickerSheet } from "./components/CafePickerSheet";
import { PortalCtx } from "./components/overlay";
import { Toaster } from "./components/Toaster";
import { Sticker } from "./stickers";
import { BASE, cx, to } from "./theme";

const NAV = [
  { to: "", label: "home", icon: House, end: true },
  { to: "search", label: "search", icon: Search, end: false },
  { to: "saved", label: "stash", icon: FolderHeart, end: false },
  { to: "me", label: "me", icon: Smile, end: false },
];

function Logo() {
  return (
    <Link to={BASE} className="wiggle-parent squish flex items-center gap-1.5 rounded-full py-1 pr-2" aria-label="cafe luvrs home">
      <Sticker id="cup" size={38} tilt={-8} />
      <span className="font-play text-[22px] leading-none font-bold tracking-tight">
        cafe <span className="text-[#ff6b8b]">luvrs</span>
      </span>
    </Link>
  );
}

export function Layout() {
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
  const [picker, setPicker] = useState(false);
  const { pathname } = useLocation();
  const inComposer = /\/review$/.test(pathname);

  return (
    <PortalCtx.Provider value={portal}>
      <div className="relative min-h-[calc(100vh-36px)]">
        {/* desktop + tablet: rounded floating top bar */}
        <header className="sticky top-0 z-50 hidden px-4 pt-3 md:block lg:px-8">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 rounded-full border-2 border-[#2d1b12] bg-[#fffdf8] pr-2 pl-4 shadow-[4px_4px_0_#2d1b12]">
            <Logo />
            <nav aria-label="main" className="ml-auto flex items-center gap-1">
              {NAV.map((n) => (
                <NavLink
                  key={n.label}
                  to={to(n.to)}
                  end={n.end}
                  className={({ isActive }) =>
                    cx("squish inline-flex h-11 items-center gap-2 rounded-full px-4 font-play text-[16px] font-medium", isActive ? "bg-[#2d1b12] text-[#fff6e9]" : "hover:bg-[#2d1b12]/[0.07]")
                  }
                >
                  <n.icon size={18} aria-hidden />
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setPicker(true)}
              className="squish press-shadow inline-flex h-12 items-center gap-2 rounded-full border-2 border-[#2d1b12] bg-[#ff6b8b] px-5 font-play text-[16px] font-semibold shadow-[3px_3px_0_#2d1b12] hover:bg-[#ff829d]"
            >
              <Plus size={18} strokeWidth={3} aria-hidden /> luv letter
            </button>
          </div>
        </header>

        {/* phones: a simple top bar with the logo */}
        <header className="flex items-center justify-between px-4 pt-3 md:hidden">
          <Logo />
          <Link to={to("search")} aria-label="search cafes" className="squish grid size-11 place-items-center rounded-full border-2 border-[#2d1b12] bg-white">
            <Search size={19} aria-hidden />
          </Link>
        </header>

        <main id="c3-main" className={cx("pt-4 pb-32 md:pt-8 md:pb-20")}>
          <Outlet />
        </main>

        {/* phones: floating rounded bottom nav pill */}
        {!inComposer && (
          <nav aria-label="main" className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 md:hidden">
            <div className="flex w-full max-w-[400px] items-center justify-between rounded-full border-2 border-[#2d1b12] bg-[#fffdf8] px-2 py-1.5 shadow-[4px_4px_0_#2d1b12]">
              {NAV.slice(0, 2).map((n) => (
                <MobileTab key={n.label} {...n} />
              ))}
              <button
                type="button"
                onClick={() => setPicker(true)}
                aria-label="write a luv letter"
                className="squish press-shadow -my-5 grid size-16 place-items-center rounded-full border-2 border-[#2d1b12] bg-[#ff6b8b] shadow-[3px_3px_0_#2d1b12] hover:bg-[#ff829d]"
              >
                <Plus size={30} strokeWidth={3} aria-hidden />
              </button>
              {NAV.slice(2).map((n) => (
                <MobileTab key={n.label} {...n} />
              ))}
            </div>
          </nav>
        )}

        <CafePickerSheet open={picker} onClose={() => setPicker(false)} />
        <Toaster />
        <div ref={setPortal} />
      </div>
    </PortalCtx.Provider>
  );
}

function MobileTab({ to: path, label, icon: Icon, end }: (typeof NAV)[number]) {
  return (
    <NavLink
      to={to(path)}
      end={end}
      className={({ isActive }) => cx("squish flex h-14 w-16 flex-col items-center justify-center gap-0.5 rounded-full font-play text-[12px] font-medium", isActive ? "bg-[#fdecd0] text-[#2d1b12]" : "text-[#2d1b12]/65 hover:text-[#2d1b12]")}
    >
      {({ isActive }) => (
        <>
          <Icon size={21} strokeWidth={isActive ? 2.6 : 2} aria-hidden />
          {label}
        </>
      )}
    </NavLink>
  );
}
