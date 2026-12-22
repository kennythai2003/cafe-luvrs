import { Bookmark, Home, PenLine, Search, User } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { getUser } from "../hooks/useSelectors";
import { useStore } from "../store/AppStore";
import { Avatar } from "./components/ui";
import { ReviewPicker } from "./components/ReviewPicker";
import { Toaster } from "./components/Toaster";
import { base, btn, press, to } from "./theme";

// motion. tokens live in app.css.
const STYLES = `
@keyframes lv-fade{from{opacity:0}to{opacity:1}}
@keyframes lv-up{from{transform:translateY(24px);opacity:.4}to{transform:none;opacity:1}}
@keyframes lv-zoom{from{transform:translateY(6px) scale(.985);opacity:0}to{transform:none;opacity:1}}
@keyframes lv-toast{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}
@keyframes lv-pop{0%{transform:scale(.7)}60%{transform:scale(1.18)}100%{transform:scale(1)}}
@keyframes lv-rise{from{transform:translateY(6px);opacity:0}to{transform:none;opacity:1}}
.lv-fade{animation:lv-fade .18s ease-out both}
.lv-sheet{animation:lv-up .22s cubic-bezier(.2,.8,.2,1) both}
@media (min-width:640px){.lv-sheet{animation:lv-zoom .18s cubic-bezier(.2,.8,.2,1) both}}
.lv-toast{animation:lv-toast .18s ease-out both}
.lv-pop{animation:lv-pop .26s cubic-bezier(.2,.8,.2,1)}
.lv-rise{animation:lv-rise .2s ease-out both}
`;

const NAV = [
  { href: base, label: "home", icon: Home, end: true },
  { href: to("search"), label: "search", icon: Search, end: false },
  { href: to("saved"), label: "saved", icon: Bookmark, end: false },
  { href: to("me"), label: "profile", icon: User, end: false },
];

function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to={base} className="inline-flex items-baseline gap-1 rounded text-(--ink)" aria-label="cafe luvrs, home">
      {compact ? (
        <span className="font-journal text-[22px] italic leading-none">cl</span>
      ) : (
        <span className="font-journal text-[22px] leading-none tracking-[-0.01em]">
          cafe luvrs <span className="font-hand text-[20px] text-(--seal)">journal</span>
        </span>
      )}
    </Link>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { meId, account } = useStore();
  const me = getUser(meId)!;
  const [picking, setPicking] = useState(false);
  const { pathname } = useLocation();
  // the composer is a focused, chrome-free page
  const focused = /\/cafe\/[^/]+\/review$/.test(pathname);

  return (
    <div className="lv-root min-h-screen bg-(--paper) font-sans text-(--ink) antialiased selection:bg-(--ink-2)/15">
      <style>{STYLES}</style>
      <a href="#lv-main" className="sr-only z-[95] rounded-full bg-(--ink) px-4 py-2 text-(--paper-hi) focus:not-sr-only focus:fixed focus:left-4 focus:top-12">
        skip to content
      </a>

      {!focused && (
        <>
          {/* desktop / tablet: slim sidebar rail. icons-only at md, labelled at lg. */}
          <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-[76px] flex-col border-r border-(--rule) bg-(--paper) px-3 pb-6 pt-8 md:flex lg:w-[232px] lg:px-5">
            <div className="px-1 lg:px-2">
              <span className="lg:hidden">
                <Wordmark compact />
              </span>
              <span className="hidden lg:inline">
                <Wordmark />
              </span>
            </div>
            <nav aria-label="primary" className="mt-10 flex flex-col gap-1">
              {NAV.map(({ href, label, icon: Icon, end }) => (
                <NavLink
                  key={label}
                  to={href}
                  end={end}
                  title={label}
                  className={({ isActive }) =>
                    `group flex h-11 items-center justify-center gap-3 rounded-full px-0 text-[14px] lg:justify-start lg:px-3 ${press} ${
                      isActive ? "bg-(--paper-lo) font-medium text-(--ink)" : "text-(--muted) hover:bg-(--paper-lo) hover:text-(--ink)"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={19} strokeWidth={isActive ? 2 : 1.6} aria-hidden />
                      <span className={`sr-only lg:not-sr-only ${isActive ? "lv-brush" : ""}`}>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setPicking(true)}
              className={`mt-6 flex h-11 items-center justify-center gap-2 rounded-full bg-(--ink-2) text-[14px] font-medium text-(--paper-hi) hover:bg-(--ink) lg:justify-start lg:px-4 ${press}`}
              aria-label="write a review"
              title="write a review"
            >
              <PenLine size={17} strokeWidth={1.8} aria-hidden />
              <span className="hidden lg:inline">write a review</span>
            </button>
            {!account && (
              <Link to={to("sign-in")} className={`${btn.ghost} mt-auto w-full px-2! text-[13px]!`}>
                sign in
              </Link>
            )}
            <Link to={to("me")} className={`${account ? "mt-auto" : "mt-3"} flex items-center justify-center gap-3 rounded-full p-1.5 transition-colors duration-150 hover:bg-(--paper-lo) lg:justify-start`}>
              <Avatar user={me} size={32} />
              <span className="hidden min-w-0 lg:block">
                <span className="block text-[13px] font-medium leading-tight">@{me.handle}</span>
                <span className="block truncate text-[12px] text-(--muted)">{account ? "your journal" : "demo account"}</span>
              </span>
            </Link>
          </aside>

          {/* phone: a quiet top line with the wordmark and the review action */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-(--rule) bg-(--paper)/95 px-4 backdrop-blur-sm md:hidden">
            <Wordmark />
            <button type="button" onClick={() => setPicking(true)} className={`inline-flex h-9 items-center gap-1.5 rounded-full bg-(--ink-2) px-3.5 text-[13px] font-medium text-(--paper-hi) ${press}`}>
              <PenLine size={15} strokeWidth={1.8} aria-hidden /> review
            </button>
          </header>
        </>
      )}

      <main id="lv-main" className={focused ? "" : "pb-28 md:pb-16 md:pl-[76px] lg:pl-[232px]"}>
        {children}
      </main>

      {!focused && (
        <nav aria-label="tabs" className="fixed inset-x-0 bottom-0 z-40 border-t border-(--rule) bg-(--paper)/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden">
          <ul className="grid h-16 grid-cols-4">
            {NAV.map(({ href, label, icon: Icon, end }) => (
              <li key={label}>
                <NavLink
                  to={href}
                  end={end}
                  className={({ isActive }) => `flex h-full flex-col items-center justify-center gap-1 text-[11px] ${press} ${isActive ? "text-(--ink)" : "text-(--faint) hover:text-(--muted)"}`}
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={21} strokeWidth={isActive ? 2 : 1.6} aria-hidden />
                      <span className={isActive ? "font-medium" : ""}>{label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <ReviewPicker open={picking} onClose={() => setPicking(false)} />
      <Toaster />
    </div>
  );
}

// the content column: a 12-col grid container used by every page
export function Page({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1120px] px-4 pt-6 sm:px-6 md:px-10 md:pt-12 ${className}`}>{children}</div>;
}
