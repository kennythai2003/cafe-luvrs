// home: a greeting, a "what are you craving?" picker that filters the grid instantly,
// your crew's picks, cafe of the day (with a shuffle) and hidden gems.
import { useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { CAFES, getCafe, getUser, useFeed, useSavedCafes } from "../../../hooks/useSelectors";
import { EMPTY_FILTERS, searchCafes } from "../../../lib/search";
import { useStore } from "../../../store/AppStore";
import type { ActivityItem, Cafe, Filters, Review } from "../../../types";
import { CafeCard } from "../components/CafeCard";
import { SaveHeart } from "../components/SaveHeart";
import { Avatar, EmptyState, OpenBadge, PageWrap, SectionHead, Tag, btnClass } from "../components/ui";
import { Sticker, tiltFor, type StickerId } from "../stickers";
import { FLAVOUR, STICKER_EDGE, cx, flavourOf, to, type Flavour } from "../theme";

interface Craving {
  id: string;
  label: string;
  sticker: StickerId;
  flavour: Flavour;
  q?: string;
  filters: Partial<Filters>;
  params: Record<string, string>;
}

const CRAVINGS: Craving[] = [
  { id: "matcha", label: "matcha", sticker: "leaf", flavour: "matcha", filters: { coffeeTypes: ["matcha"] }, params: { coffee: "matcha" } },
  { id: "cortado", label: "cortado", sticker: "cup", flavour: "caramel", q: "cortado", filters: {}, params: { q: "cortado" } },
  { id: "pastries", label: "pastries", sticker: "croissant", flavour: "strawberry", filters: { amenities: ["pastries"] }, params: { has: "pastries" } },
  { id: "cozy", label: "cozy", sticker: "cat", flavour: "strawberry", filters: { atmosphere: ["cozy"] }, params: { vibe: "cozy" } },
  { id: "laptop", label: "laptop day", sticker: "laptop", flavour: "blueberry", filters: { atmosphere: ["laptop-friendly"] }, params: { vibe: "laptop-friendly" } },
  { id: "cold", label: "cold brew", sticker: "sun", flavour: "blueberry", filters: { coffeeTypes: ["cold brew"] }, params: { coffee: "cold brew" } },
];

function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5) return "up late, you";
  if (h < 12) return "good morning, you";
  if (h < 17) return "good afternoon, you";
  return "good evening, you";
}

export default function Home() {
  const [craving, setCraving] = useState<string | null>(null);
  const active = CRAVINGS.find((c) => c.id === craving) ?? null;
  // instant, local filter for the home grid; the "see all" link carries the same filters to search
  const results = useMemo(() => (active ? searchCafes(CAFES, { q: active.q ?? "", filters: { ...EMPTY_FILTERS, ...active.filters } }) : CAFES.slice(0, 6)), [active]);
  const searchHref = active ? `${to("search")}?${new URLSearchParams(active.params).toString()}` : to("search");

  return (
    <div className="space-y-14 md:space-y-20">
      <PageWrap>
        <section aria-labelledby="c3-hello" className="grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:items-stretch">
          <div className="relative overflow-hidden rounded-[32px] bg-[#ffb3c3] p-6 md:p-10">
            <Sticker id="heart" size={70} tilt={14} className="float absolute top-5 right-5 hidden sm:block" />
            <Sticker id="croissant" size={58} tilt={-18} className="absolute right-24 -bottom-2 hidden md:block" />
            <Sticker id="sparkle" size={44} tilt={6} className="absolute top-24 right-28 hidden lg:block" />
            <p className="font-play text-[16px] font-semibold text-[#2d1b12]/70">☕ {new Date().toLocaleDateString("en-us", { weekday: "long" }).toLowerCase()} coffee o'clock</p>
            <h1 id="c3-hello" className="mt-2 max-w-[13ch] font-play text-[44px] leading-[0.95] font-bold tracking-tight md:text-[68px]">
              {greeting()}
            </h1>
            <p className="mt-4 max-w-md text-[17px] leading-snug md:text-[18px]">find a cafe to fall for, share what you sipped, and slap a sticker on the places that make you happy.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to={to("search")} className={btnClass("espresso", { size: "lg" })}>
                find a cafe <ArrowRight size={18} aria-hidden />
              </Link>
              <a href="#c3-crew" className={btnClass("white", { size: "lg", sticker: true })}>
                see your crew
              </a>
            </div>
          </div>
          <WishlistWidget />
        </section>
      </PageWrap>

      <PageWrap>
        <section aria-labelledby="c3-crave">
          <h2 id="c3-crave" className="font-play text-[30px] leading-tight font-bold md:text-[40px]">
            what are you craving?
          </h2>
          <p className="mt-1 text-[15px] text-[#2d1b12]/65">tap one and the cafes below rearrange themselves. tap again to see everything.</p>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6" role="group" aria-label="cravings">
            {CRAVINGS.map((c) => {
              const on = c.id === craving;
              const f = FLAVOUR[c.flavour];
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCraving(on ? null : c.id)}
                  className={cx(
                    "wiggle-parent squish flex items-center gap-3 rounded-3xl border-2 p-3 text-left font-play text-[18px] font-semibold md:flex-col md:items-start md:p-4",
                    on ? "border-[#2d1b12] shadow-[4px_4px_0_#2d1b12]" : "border-transparent hover:border-[#2d1b12]/30",
                  )}
                  style={{ backgroundColor: on ? f.ink : f.tint, color: on && c.flavour === "blueberry" ? "#fff" : undefined }}
                >
                  <Sticker id={c.sticker} size={46} tilt={on ? -10 : 0} />
                  {c.label}
                </button>
              );
            })}
          </div>
          <div className="mt-6 flex items-center justify-between gap-3" aria-live="polite">
            <p className="font-play text-[17px] font-medium">{active ? `${results.length} ${results.length === 1 ? "cafe" : "cafes"} for ${active.label} cravings` : "a few cafes to start with"}</p>
            <Link to={searchHref} className={btnClass("ghost", { size: "sm" })}>
              see all in search <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <div key={craving ?? "all"} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, 6).map((c, i) => (
              <div key={c.id} className="rise" style={{ animationDelay: `${i * 50}ms` }}>
                <CafeCard cafe={c} />
              </div>
            ))}
          </div>
          {active && !results.length && <EmptyState title="nothing for that craving yet" body="new cafes join every week. try another craving for now." />}
        </section>
      </PageWrap>

      <CrewPicks />

      <PageWrap>
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <CafeOfTheDay />
          <HiddenGems />
        </div>
      </PageWrap>
    </div>
  );
}

// "3 saved, 1 visited": visited means you wrote a luv letter for it
function WishlistWidget() {
  const saved = useSavedCafes();
  const { state, meId } = useStore();
  const reviewed = new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId));
  const visited = saved.filter((s) => reviewed.has(s.cafe.id)).length;
  const pct = saved.length ? Math.round((visited / saved.length) * 100) : 0;
  return (
    <section aria-labelledby="c3-wish" className={cx("flex flex-col rounded-[32px] bg-[#fffdf8] p-6", STICKER_EDGE)}>
      <div className="flex items-center gap-3">
        <Sticker id="sparkle" size={44} tilt={-8} />
        <h2 id="c3-wish" className="font-play text-[22px] font-bold">
          your wishlist
        </h2>
      </div>
      {saved.length ? (
        <>
          <p className="mt-4 font-play text-[34px] leading-none font-bold">
            {saved.length} saved, <span className="text-[#5aa449]">{visited} visited</span>
          </p>
          <div className="mt-4 h-5 overflow-hidden rounded-full border-2 border-[#2d1b12] bg-[#fdecd0]" role="progressbar" aria-label="wishlist visited" aria-valuenow={visited} aria-valuemin={0} aria-valuemax={saved.length}>
            <div className="h-full rounded-full bg-[#7cc36b] transition-[width] duration-700 ease-[cubic-bezier(.34,1.56,.64,1)]" style={{ width: `${Math.max(pct, 4)}%` }} />
          </div>
          <p className="mt-2 text-[14px] text-[#2d1b12]/65">{visited === saved.length ? "you've been everywhere you wanted. save a few more!" : `${saved.length - visited} still waiting for a visit (and a luv letter)`}</p>
          <ul className="mt-5 flex -space-x-3">
            {saved.slice(0, 5).map(({ cafe }) => (
              <li key={cafe.id}>
                <Link to={to(`cafe/${cafe.id}`)} className="lift block" aria-label={cafe.name}>
                  <Img src={cafe.photos[0].url} w={120} h={120} alt="" className="size-14 rounded-2xl border-2 border-[#2d1b12] object-cover" style={{ rotate: `${tiltFor(cafe.id, 8)}deg` }} />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-4 text-[15px] text-[#2d1b12]/70">tap a heart on any cafe and it lands here. it's like a bucket list, but tastier.</p>
      )}
      <Link to={to("saved")} className={cx(btnClass("matcha", { sticker: true }), "mt-6 self-start")}>
        open your stash <ArrowRight size={17} aria-hidden />
      </Link>
    </section>
  );
}

function CrewPicks() {
  const feed = useFeed();
  const picks = useMemo(() => feed.filter((a): a is Extract<ActivityItem, { kind: "review" }> => a.kind === "review").slice(0, 10), [feed]);
  const rail = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * Math.min(rail.current.clientWidth * 0.8, 640), behavior: "smooth" });

  return (
    <section aria-labelledby="c3-crew" id="c3-crew" className="scroll-mt-28">
      <PageWrap>
        <SectionHead
          id="c3-crew-h"
          title="your crew's picks"
          kicker="fresh from people you follow"
          sticker="heart"
          action={
            picks.length > 2 ? (
              <div className="hidden gap-2 sm:flex">
                <button type="button" onClick={() => scroll(-1)} aria-label="previous picks" className="squish grid size-11 place-items-center rounded-full border-2 border-[#2d1b12] bg-white hover:bg-[#fdecd0]">
                  <ChevronLeft size={20} aria-hidden />
                </button>
                <button type="button" onClick={() => scroll(1)} aria-label="more picks" className="squish grid size-11 place-items-center rounded-full border-2 border-[#2d1b12] bg-white hover:bg-[#fdecd0]">
                  <ChevronRight size={20} aria-hidden />
                </button>
              </div>
            ) : undefined
          }
        />
      </PageWrap>
      {picks.length ? (
        <ul ref={rail} className="no-scrollbar snap-x flex gap-5 overflow-x-auto px-4 pt-3 pb-6 md:px-[max(1.5rem,calc((100vw_-_1200px)/2_+_2rem))]" aria-labelledby="c3-crew-h">
          {picks.map((p, i) => (
            <li key={p.id} className="snap-start shrink-0">
              <CrewCard review={p.review} tilt={i % 2 ? 1.6 : -1.6} />
            </li>
          ))}
        </ul>
      ) : (
        <PageWrap>
          <EmptyState sticker="cat" title="your crew is quiet" body="follow a few coffee luvrs and their picks will pile up here.">
            <Link to={to("me")} className={btnClass("espresso")}>
              find people to follow
            </Link>
          </EmptyState>
        </PageWrap>
      )}
    </section>
  );
}

function CrewCard({ review, tilt }: { review: Review; tilt: number }) {
  const cafe = getCafe(review.cafeId)!;
  const user = getUser(review.userId)!;
  const f = FLAVOUR[flavourOf(review.id)];
  const photo = review.photos[0] ?? cafe.photos[0];
  return (
    <article className="lift relative w-[272px] rounded-3xl border-2 border-[#2d1b12] bg-[#fffdf8] p-3 shadow-[4px_4px_0_#2d1b12] md:w-[300px]" style={{ rotate: `${tilt}deg` }}>
      <div className="relative">
        <Img src={photo.url} w={600} h={420} alt={photo.alt} className="aspect-[10/7] w-full rounded-2xl object-cover" />
        <span className="absolute -bottom-4 left-3 inline-flex max-w-[85%] items-center gap-1.5 rounded-full border-2 border-[#2d1b12] py-1 pr-3 pl-1 font-play text-[14px] font-semibold" style={{ backgroundColor: f.ink, rotate: "-3deg", color: f.ink === "#6f7cff" ? "#fff" : undefined }}>
          <Sticker id="cup" size={26} />
          <span className="truncate">{review.favoriteDrink}</span>
        </span>
      </div>
      <div className="px-1 pt-7">
        <h3 className="font-play text-[19px] leading-tight font-bold">
          <Link to={to(`cafe/${cafe.id}`)} className="outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] hover:underline focus-visible:after:outline-2 focus-visible:after:outline-[var(--ring)]">
            {cafe.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-3 text-[14.5px] leading-snug">“{review.text}”</p>
        <Link to={to(`people/${user.id}`)} className="relative z-10 mt-3 inline-flex items-center gap-2 rounded-full py-0.5 pr-2 hover:bg-[#2d1b12]/[0.06]">
          <Avatar user={user} size={28} ring="#2d1b12" />
          <span className="text-[13.5px] font-bold">{user.name}</span>
        </Link>
      </div>
    </article>
  );
}

// deterministic daily order of cafes; "shuffle" walks through it with a flip
const hash = (s: string) => [...s].reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) >>> 0, 5381);

function CafeOfTheDay() {
  const day = new Date().toISOString().slice(0, 10);
  const order = useMemo(() => [...CAFES].sort((a, b) => hash(a.id + day) - hash(b.id + day)), [day]);
  const [i, setI] = useState(0);
  const cafe: Cafe = order[i % order.length];
  const sig = cafe.menu.flatMap((s) => s.items).find((m) => m.signature);
  const f = FLAVOUR[flavourOf(cafe.id)];

  return (
    <section aria-labelledby="c3-cotd" className="rounded-[32px] p-5 md:p-7" style={{ backgroundColor: f.mid }}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Sticker id="sun" size={48} tilt={-10} className="float" />
          <h2 id="c3-cotd" className="font-play text-[26px] leading-tight font-bold">
            {i === 0 ? "cafe of the day" : "or maybe..."}
          </h2>
        </div>
        <button type="button" onClick={() => setI((n) => n + 1)} className={cx(btnClass("white", { sticker: true }), "wiggle-parent")} aria-label="shuffle cafe of the day">
          <Shuffle key={i} size={18} className={cx(i > 0 && "spin-once")} aria-hidden />
          shuffle
        </button>
      </div>
      <div key={cafe.id} className={cx("mt-5 grid gap-4 sm:grid-cols-[1fr_1.1fr] sm:items-center", i > 0 && "shuffle")} aria-live="polite">
        <div className="relative">
          <Img src={cafe.photos[0].url} w={640} h={520} alt={cafe.photos[0].alt} className="aspect-[5/4] w-full rounded-3xl border-2 border-[#2d1b12] object-cover" style={{ rotate: "-2deg" }} />
          <div className="absolute -top-2 -right-2">
            <SaveHeart cafe={cafe} />
          </div>
        </div>
        <div>
          <OpenBadge cafe={cafe} className="bg-white/80" />
          <h3 className="mt-2 font-play text-[30px] leading-[1.02] font-bold">{cafe.name}</h3>
          <p className="mt-1 text-[15px] opacity-75">
            {cafe.neighborhood}, {cafe.city}
          </p>
          <p className="mt-2 text-[16px] leading-snug">{cafe.tagline}</p>
          {sig && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-white/75 px-3 py-2 text-[14.5px]">
              <Sticker id="cup" size={28} /> order the <b>{sig.name}</b>
            </p>
          )}
          <div className="mt-4">
            <Link to={to(`cafe/${cafe.id}`)} className={btnClass("espresso")}>
              take a peek <ArrowRight size={17} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
      <p className="mt-4 text-[12.5px] opacity-60">a new pick every day, the same for everyone. shuffle as much as you like.</p>
    </section>
  );
}

function HiddenGems() {
  const { state } = useStore();
  // fewest notes first: places the community hasn't fully discovered yet
  const gems = useMemo(() => {
    const n = (id: string) => state.reviews.filter((r) => r.cafeId === id).length;
    return [...CAFES].sort((a, b) => n(a.id) - n(b.id) || a.name.localeCompare(b.name)).slice(0, 4);
  }, [state.reviews]);
  return (
    <section aria-labelledby="c3-gems" className="rounded-[32px] bg-[#e4f4dc] p-5 md:p-7">
      <div className="flex items-center gap-3">
        <Sticker id="leaf" size={46} tilt={12} />
        <div>
          <h2 id="c3-gems" className="font-play text-[26px] leading-tight font-bold">
            hidden gems
          </h2>
          <p className="text-[14px] opacity-65">loved by a few, about to be loved by many</p>
        </div>
      </div>
      <ul className="mt-5 space-y-2.5">
        {gems.map((c) => {
          const count = state.reviews.filter((r) => r.cafeId === c.id).length;
          return (
            <li key={c.id}>
              <Link to={to(`cafe/${c.id}`)} className="lift flex items-center gap-3 rounded-2xl bg-white p-2 pr-4 hover:shadow-[3px_3px_0_#2d1b12]">
                <Img src={c.photos[0].url} w={140} h={140} alt="" className="size-16 shrink-0 rounded-xl border-2 border-[#2d1b12] object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-play text-[17px] font-semibold">{c.name}</span>
                  <span className="block truncate text-[13px] opacity-65">{c.tagline}</span>
                </span>
                <Tag flavour="matcha" className="shrink-0">
                  {count ? `${count} ${count === 1 ? "note" : "notes"}` : "be first"}
                </Tag>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
