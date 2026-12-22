import { Bookmark, Compass, House, Plus, Search, User as UserIcon } from "lucide-react";
import { useMemo } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Img } from "../../components/Img";
import { getCafe, getUser, useSuggestedPeople } from "../../hooks/useSelectors";
import { useStore } from "../../store/AppStore";
import { PersonRow } from "./components/people";
import { Toaster } from "./components/Toaster";
import { Avatar, AvatarStack } from "./components/ui";
import { useFriendCafeHeat, useTasteMatch } from "./local";
import { btn, cx, to } from "./theme";

// three columns on desktop (rail · feed · social context), two on tablet (icon rail · feed),
// one on phones (top bar · feed · bottom tabs + floating post button).

const NAV = [
  { to: "", label: "home feed", short: "home", icon: House, end: true },
  { to: "discover", label: "discover", short: "discover", icon: Compass },
  { to: "search", label: "search", short: "search", icon: Search },
  { to: "saved", label: "saved", short: "saved", icon: Bookmark },
  { to: "me", label: "profile", short: "me", icon: UserIcon },
];

export function Shell() {
  const { pathname } = useLocation();
  const composing = /\/(review|post)$/.test(pathname);
  return (
    <div className="c5 c5-night min-h-[calc(100vh-36px)] font-club">
      <div className="mx-auto flex max-w-[1360px]">
        <LeftRail />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileTopBar />
          <main id="c5-main" className="min-w-0 flex-1 px-4 pt-4 pb-32 md:px-6 md:pt-6 md:pb-16 lg:border-r lg:border-(--line)">
            <Outlet />
          </main>
        </div>
        <RightRail />
      </div>
      <BottomTabs />
      {!composing && (
        <Link to={to("post")} aria-label="post a visit" className="fixed right-4 bottom-[84px] z-40 grid h-14 w-14 place-items-center rounded-full bg-(--ember) text-(--ember-ink) shadow-[0_12px_30px_-8px_rgb(255_138_61/.55)] transition-transform duration-150 active:scale-90 md:hidden">
          <Plus size={26} strokeWidth={2.5} aria-hidden />
        </Link>
      )}
      <Toaster />
    </div>
  );
}

function Wordmark({ compact }: { compact?: boolean }) {
  return (
    <Link to={to()} className="inline-flex items-center gap-2 rounded-lg" aria-label="cafe luvrs club, home">
      <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-(--ember) text-[15px] font-extrabold text-(--ember-ink)" aria-hidden>
        cl
      </span>
      {!compact && (
        <span className="flex items-baseline gap-1.5">
          <span className="text-[17px] font-extrabold tracking-tight">cafe luvrs</span>
          <span className="font-mono text-[10.5px] text-(--peri)">club</span>
        </span>
      )}
    </Link>
  );
}

function LeftRail() {
  const { meId } = useStore();
  const me = getUser(meId)!;
  return (
    <aside className="sticky top-0 hidden h-screen w-[84px] shrink-0 flex-col border-r border-(--line) px-3 py-5 md:flex xl:w-[248px] xl:px-4">
      <div className="mb-6 flex justify-center xl:justify-start xl:px-2">
        <span className="xl:hidden">
          <Wordmark compact />
        </span>
        <span className="hidden xl:inline">
          <Wordmark />
        </span>
      </div>
      <nav aria-label="main" className="flex flex-col gap-1">
        {NAV.map((n) => (
          <NavLink
            key={n.label}
            to={to(n.to)}
            end={n.end}
            title={n.label}
            className={({ isActive }) =>
              cx(
                "group relative flex h-12 items-center justify-center gap-3.5 rounded-xl px-3 text-[15px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[.97] xl:justify-start",
                isActive ? "bg-(--s2) text-(--ink)" : "text-(--mute) hover:bg-(--s1) hover:text-(--ink)",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span aria-hidden className="absolute top-3 bottom-3 left-0 w-[3px] rounded-full bg-(--ember)" />}
                {n.to === "me" ? <Avatar user={me} size={24} className={isActive ? "ring-2 ring-(--ember)" : ""} /> : <n.icon size={22} aria-hidden strokeWidth={isActive ? 2.4 : 2} />}
                <span className="sr-only xl:not-sr-only">{n.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <Link to={to("post")} className={cx(btn.base, btn.primary, "mt-5 h-12 w-full px-0 xl:px-5")} title="post a visit">
        <Plus size={20} strokeWidth={2.5} aria-hidden />
        <span className="sr-only xl:not-sr-only">post a visit</span>
      </Link>
      <p className="mt-auto hidden px-2 font-mono text-[11px] leading-relaxed text-(--mute) xl:block">demo club · everything you do stays in this browser</p>
    </aside>
  );
}

function MobileTopBar() {
  const { meId } = useStore();
  const me = getUser(meId)!;
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-(--line) bg-[rgb(15_17_21/.92)] px-4 backdrop-blur-md md:hidden">
      <Wordmark />
      <div className="flex items-center gap-1">
        <Link to={to("search")} aria-label="search" className="grid h-10 w-10 place-items-center rounded-full text-(--ink) hover:bg-(--s2) active:scale-90">
          <Search size={20} aria-hidden />
        </Link>
        <Link to={to("me")} aria-label="your profile" className="grid h-10 w-10 place-items-center rounded-full hover:bg-(--s2) active:scale-90">
          <Avatar user={me} size={28} />
        </Link>
      </div>
    </header>
  );
}

function BottomTabs() {
  return (
    <nav aria-label="main" className="fixed inset-x-0 bottom-0 z-40 border-t border-(--line) bg-[rgb(15_17_21/.95)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <ul className="mx-auto flex max-w-md">
        {NAV.map((n) => (
          <li key={n.label} className="flex-1">
            <NavLink
              to={to(n.to)}
              end={n.end}
              className={({ isActive }) => cx("flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors duration-150 active:scale-95", isActive ? "text-(--ember)" : "text-(--mute) hover:text-(--ink)")}
            >
              {({ isActive }) => (
                <>
                  <n.icon size={22} aria-hidden strokeWidth={isActive ? 2.4 : 2} />
                  {n.short}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// ---------------------------------------------------------------- right rail: who and what, socially

function RightRail() {
  const suggested = useSuggestedPeople();
  const match = useTasteMatch();
  const heat = useFriendCafeHeat();
  const { state } = useStore();
  const twins = useMemo(() => suggested.map((s) => ({ user: s.user, pct: match(s.user.id).pct })).sort((a, b) => b.pct - a.pct).slice(0, 3), [suggested, match]);
  const club = state.following.map((id) => getUser(id)).filter((u): u is NonNullable<typeof u> => Boolean(u));

  return (
    <aside aria-label="your club" className="sticky top-0 hidden h-screen w-[300px] shrink-0 space-y-4 overflow-y-auto px-5 py-6 lg:block xl:w-[330px]">
      <section aria-labelledby="c5-twins" className="rounded-2xl border border-(--line) bg-(--s1) p-4">
        <div className="mb-1 flex items-baseline justify-between">
          <h2 id="c5-twins" className="text-[15px] font-bold">
            taste twins
          </h2>
          <Link to={to("discover")} className="rounded text-[12.5px] font-semibold text-(--peri) hover:underline">
            see all
          </Link>
        </div>
        <p className="mb-1 text-[12.5px] text-(--mute)">people whose cups look like yours</p>
        {twins.length ? (
          <ul className="divide-y divide-(--line)">
            {twins.map((t) => (
              <li key={t.user.id}>
                <PersonRow user={t.user} dense />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-3 text-[13px] text-(--mute)">you follow everyone in the demo. nice club.</p>
        )}
      </section>

      <section aria-labelledby="c5-trend" className="rounded-2xl border border-(--line) bg-(--s1) p-4">
        <h2 id="c5-trend" className="mb-3 text-[15px] font-bold">
          trending with friends
        </h2>
        {heat.length ? (
          <ol className="space-y-3">
            {heat.slice(0, 4).map((h, i) => {
              const cafe = getCafe(h.cafeId)!;
              const lovers = h.lovers.map((id) => getUser(id)!).filter(Boolean);
              return (
                <li key={h.cafeId}>
                  <Link to={to(`cafe/${cafe.id}`)} className="group flex items-center gap-3 rounded-xl">
                    <span className="w-4 font-mono text-[12px] text-(--mute)">{i + 1}</span>
                    <Img src={cafe.photos[0].url} w={100} h={100} alt="" placeholder="#1e222b" className="h-11 w-11 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold group-hover:text-(--ember)">{cafe.name}</span>
                      <span className="flex items-center gap-1.5 text-[12px] text-(--mute)">
                        <AvatarStack users={lovers} size={16} max={3} />
                        {lovers.length} {lovers.length === 1 ? "friend" : "friends"}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="text-[13px] text-(--mute)">follow a few people and their favourite spots show up here.</p>
        )}
      </section>

      <section aria-labelledby="c5-club" className="rounded-2xl border border-(--line) bg-(--s1) p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="c5-club" className="text-[15px] font-bold">
            your club
          </h2>
          <span className="font-mono text-[12px] text-(--mute)">{club.length}</span>
        </div>
        {club.length ? (
          <ul className="flex flex-wrap gap-2">
            {club.map((u) => (
              <li key={u.id}>
                <Link to={to(`people/${u.id}`)} title={`${u.name} · @${u.handle}`} aria-label={u.name} className="block rounded-full transition-transform duration-150 hover:-translate-y-0.5 active:scale-90">
                  <Avatar user={u} size={40} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-(--mute)">your club is empty. follow a taste twin to start it.</p>
        )}
      </section>
      <p className="px-1 font-mono text-[11px] text-(--mute)">cafe luvrs · demo data, no real accounts</p>
    </aside>
  );
}
