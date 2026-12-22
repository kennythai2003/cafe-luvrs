import { Bookmark, Home, PenLine, Search, User } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { getUser } from "../../hooks/useSelectors";
import { useStore } from "../../store/AppStore";
import { Avatar } from "./components/ui";
import { ReviewPicker } from "./components/ReviewPicker";
import { Toaster } from "./components/Toaster";
import { base, press, rootVars, to } from "./theme";

// concept-scoped motion + tokens. the sheet portals to <body>, so tokens live on .c2-root too.
const STYLES = `
.c2-root{--ring:#1f6f4a;--sk-a:#efedeb;--sk-b:#f7f6f4}
@keyframes c2-fade{from{opacity:0}to{opacity:1}}
@keyframes c2-up{from{transform:translateY(24px);opacity:.4}to{transform:none;opacity:1}}
@keyframes c2-zoom{from{transform:translateY(6px) scale(.985);opacity:0}to{transform:none;opacity:1}}
@keyframes c2-toast{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}
@keyframes c2-pop{0%{transform:scale(.7)}60%{transform:scale(1.18)}100%{transform:scale(1)}}
@keyframes c2-rise{from{transform:translateY(6px);opacity:0}to{transform:none;opacity:1}}
.c2-fade{animation:c2-fade .18s ease-out both}
.c2-sheet{animation:c2-up .22s cubic-bezier(.2,.8,.2,1) both}
@media (min-width:640px){.c2-sheet{animation:c2-zoom .18s cubic-bezier(.2,.8,.2,1) both}}
.c2-toast{animation:c2-toast .18s ease-out both}
.c2-pop{animation:c2-pop .26s cubic-bezier(.2,.8,.2,1)}
.c2-rise{animation:c2-rise .2s ease-out both}
`;

const NAV = [
  { href: base, label: "home", icon: Home, end: true },
  { href: to("search"), label: "search", icon: Search, end: false },
  { href: to("saved"), label: "saved", icon: Bookmark, end: false },
  { href: to("me"), label: "profile", icon: User, end: false },
];

function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to={base} className="inline-flex items-baseline gap-1 rounded text-[#111]" aria-label="cafe luvrs, home">
      {compact ? (
        <span className="font-display text-[26px] italic leading-none">cl</span>
      ) : (
        <span className="font-display text-[26px] leading-none tracking-[-0.01em]">
          cafe <em>luvrs</em>
        </span>
      )}
    </Link>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { meId } = useStore();
  const me = getUser(meId)!;
  const [picking, setPicking] = useState(false);
  const { pathname } = useLocation();
  // the composer is a focused, chrome-free page
  const focused = /\/cafe\/[^/]+\/review$/.test(pathname);

  return (
    <div className="c2-root min-h-[calc(100vh-36px)] bg-[#fafaf9] font-sans text-[#111] antialiased selection:bg-[#1f6f4a]/15" style={rootVars}>
      <style>{STYLES}</style>
      <a href="#c2-main" className="sr-only z-[95] rounded-full bg-[#111] px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-12">
        skip to content
      </a>

      {!focused && (
        <>
          {/* desktop / tablet: slim sidebar rail. icons-only at md, labelled at lg. */}
          <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-[76px] flex-col border-r border-[#e7e5e4] bg-[#fafaf9] px-3 pb-6 pt-[60px] md:flex lg:w-[232px] lg:px-5">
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
                      isActive ? "bg-[#111] text-white" : "text-[#6b6b6b] hover:bg-[#f0efed] hover:text-[#111]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={19} strokeWidth={isActive ? 2 : 1.6} aria-hidden />
                      <span className="sr-only lg:not-sr-only">{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setPicking(true)}
              className={`mt-6 flex h-11 items-center justify-center gap-2 rounded-full bg-[#1f6f4a] text-[14px] font-medium text-white hover:bg-[#195c3d] lg:justify-start lg:px-4 ${press}`}
              aria-label="write a review"
              title="write a review"
            >
              <PenLine size={17} strokeWidth={1.8} aria-hidden />
              <span className="hidden lg:inline">write a review</span>
            </button>
            <Link to={to("me")} className="mt-auto flex items-center justify-center gap-3 rounded-full p-1.5 transition-colors duration-150 hover:bg-[#f0efed] lg:justify-start">
              <Avatar user={me} size={32} />
              <span className="hidden min-w-0 lg:block">
                <span className="block text-[13px] font-medium leading-tight">@{me.handle}</span>
                <span className="block truncate text-[12px] text-[#6b6b6b]">{me.city}</span>
              </span>
            </Link>
          </aside>

          {/* phone: a quiet top line with the wordmark and the review action */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#e7e5e4] bg-[#fafaf9]/95 px-4 backdrop-blur-sm md:hidden">
            <Wordmark />
            <button type="button" onClick={() => setPicking(true)} className={`inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1f6f4a] px-3.5 text-[13px] font-medium text-white ${press}`}>
              <PenLine size={15} strokeWidth={1.8} aria-hidden /> review
            </button>
          </header>
        </>
      )}

      <main id="c2-main" className={focused ? "" : "pb-28 md:pb-16 md:pl-[76px] lg:pl-[232px]"}>
        {children}
      </main>

      {!focused && (
        <nav aria-label="tabs" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e7e5e4] bg-[#fafaf9]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden">
          <ul className="grid h-16 grid-cols-4">
            {NAV.map(({ href, label, icon: Icon, end }) => (
              <li key={label}>
                <NavLink
                  to={href}
                  end={end}
                  className={({ isActive }) => `flex h-full flex-col items-center justify-center gap-1 text-[11px] ${press} ${isActive ? "text-[#111]" : "text-[#a3a3a3] hover:text-[#6b6b6b]"}`}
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
