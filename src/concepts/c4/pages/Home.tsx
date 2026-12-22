import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArtCanvas, brokenTerrace } from "../../../art";
import { Img } from "../../../components/Img";
import { CAFES, useCommunityCollections, useCollections } from "../../../hooks/useSelectors";
import { CITIES } from "../../../data/cafes";
import { useStore } from "../../../store/AppStore";
import { Dab, DabRule, Dabs } from "../components/Dabs";
import type { LightItem } from "../components/Lightbox";
import { Pile } from "../components/Pile";
import { WallTile } from "../components/Tiles";
import { CITY_SHORT, MOODS, dabFor, to } from "../theme";

type WallFilter = "everything" | "the rooms" | "from visitors";

// every photo on the wall: cafe photographs interleaved with photos people attached to reviews
function useWall(filter: WallFilter): LightItem[] {
  const { state } = useStore();
  return useMemo(() => {
    const seen = new Set<string>();
    const rooms: LightItem[] = CAFES.flatMap((c) => c.photos.slice(0, 3).map((p) => ({ photo: p, cafeId: c.id })));
    const visitors: LightItem[] = state.reviews
      .filter((r) => r.photos.length)
      .flatMap((r) => r.photos.map((p) => ({ photo: p, cafeId: r.cafeId, userId: r.userId, note: `their favourite: ${r.favoriteDrink}` })));
    const pick = filter === "the rooms" ? rooms : filter === "from visitors" ? visitors : rooms.flatMap((x, i) => [x, visitors[i]].filter(Boolean) as LightItem[]);
    return pick
      .filter((x) => {
        const k = `${x.cafeId}:${x.photo.id}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .slice(0, 28);
  }, [state.reviews, filter]);
}

function Hero() {
  return (
    <section className="relative mx-auto max-w-[1440px] px-4 pt-20 md:px-8 md:pt-24" aria-labelledby="c4-hero-t">
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
        <div className="order-2 md:order-1">
          <p className="flex items-center gap-2 font-manrope text-[12px] font-semibold tracking-[0.18em] text-(--violet)">
            <Dabs set="dusk" count={3} size={28} /> a gallery of good coffee
          </p>
          <h1 id="c4-hero-t" className="mt-4 font-paint text-[52px] leading-[0.95] font-medium italic md:text-[76px] xl:text-[92px]">
            look first,
            <br />
            then go.
          </h1>
          <p className="mt-5 max-w-md font-manrope text-[16px] leading-relaxed text-(--ink-2)">
            wander a wall of rooms, cups and corners shared by people who love them. save what catches your eye; the words can wait.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <Link to={to.search()} className="inline-flex h-12 items-center gap-2 rounded-full bg-(--ink) px-6 font-manrope text-[14px] font-semibold text-(--linen) hover:bg-(--violet) active:bg-(--ink)">
              browse every cafe <ArrowRight size={16} aria-hidden />
            </Link>
            <a href="#c4-wall" className="inline-flex h-12 items-center rounded-full border border-(--ink)/20 px-5 font-manrope text-[14px] font-semibold hover:border-(--ink)/50 hover:bg-(--linen-2) active:bg-(--linen-3)">
              see the wall
            </a>
          </div>
          <p className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 font-manrope text-[13px] text-(--ink-2)">
            <span>by city</span>
            {CITIES.map((c) => (
              <Link key={c} to={to.search(`city=${encodeURIComponent(c)}`)} className="inline-flex items-center gap-1.5 font-semibold text-(--ink) underline-offset-4 hover:text-(--violet) hover:underline">
                <Dab color={dabFor(c)} /> {c} <span className="font-normal text-(--ink-2)">({CITY_SHORT[c]})</span>
              </Link>
            ))}
          </p>
        </div>
        {/* the painting hangs on the wall, with its own label */}
        <figure className="order-1 md:order-2">
          <div className="bg-[#2d2a45] p-2.5 shadow-[0_30px_60px_-30px_rgba(36,33,58,.7)] md:p-3.5">
            <ArtCanvas piece={brokenTerrace} animate label="an impressionist oil painting of a cafe terrace in the morning, painted in dabs of orange, violet and gold" className="w-full bg-(--linen-2)" />
          </div>
          <figcaption className="mt-3 flex items-baseline gap-3 font-manrope text-[12px] text-(--ink-2)">
            <span className="font-paint text-[17px] text-(--ink) italic">the terrace, morning</span>
            <span>oil on linen, painted live in code by anidoodle</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Wall() {
  const [filter, setFilter] = useState<WallFilter>("everything");
  const items = useWall(filter);
  return (
    <section id="c4-wall" className="mt-20 scroll-mt-20 md:mt-28" aria-labelledby="c4-wall-t">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-end gap-4 px-4 md:px-8">
        <div>
          <h2 id="c4-wall-t" className="font-paint text-[40px] leading-none font-medium italic md:text-[52px]">
            the wall
          </h2>
          <p className="mt-2 font-manrope text-[14px] text-(--ink-2)">tap any photo to see it large. hover for the label.</p>
        </div>
        <div role="group" aria-label="show on the wall" className="ml-auto flex gap-1 rounded-full bg-(--linen-2) p-1">
          {(["everything", "the rooms", "from visitors"] as WallFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`h-9 rounded-full px-3.5 font-manrope text-[13px] font-semibold transition-colors ${filter === f ? "bg-(--ink) text-(--linen)" : "text-(--ink) hover:bg-(--linen-3)"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      {/* full-bleed: the wall runs edge to edge with a thin gutter */}
      <div className="wall mt-6 px-2 md:px-4">
        {items.map((it, i) => (
          <WallTile key={`${filter}-${it.cafeId}-${it.photo.id}`} items={items} index={i} priority={i < 4} />
        ))}
      </div>
    </section>
  );
}

function Moods() {
  return (
    <section className="mx-auto mt-24 max-w-[1440px] px-4 md:px-8" aria-labelledby="c4-mood-t">
      <DabRule set="sun" className="mb-10" />
      <h2 id="c4-mood-t" className="font-paint text-[40px] leading-none font-medium italic md:text-[52px]">
        explore by mood
      </h2>
      <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {MOODS.map((m) => {
          const n = CAFES.filter((c) => c.atmosphere.includes(m.mood)).length;
          return (
            <li key={m.mood}>
              <Link to={to.search(`vibe=${encodeURIComponent(m.mood)}`)} className="zoom group relative block h-full overflow-hidden bg-(--linen-2)">
                <Img src={m.photo.url} w={720} h={540} alt="" className="aspect-[4/3] w-full object-cover" />
                <span className="absolute bottom-0 left-0 m-3 max-w-[85%] bg-(--linen) px-3 py-2 md:m-4 md:px-4 md:py-2.5">
                  <span className="flex items-center gap-2 font-paint text-[22px] leading-none font-medium italic md:text-[28px]">
                    <Dab color={dabFor(m.mood)} /> {m.mood}
                  </span>
                  <span className="mt-1 block font-manrope text-[12px] text-(--ink-2)">
                    <span className="hidden sm:inline">{m.line} · </span>
                    {n} cafes
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Stories() {
  const community = useCommunityCollections();
  const mine = useCollections().filter((c) => c.cafeIds.length);
  const all = [...community, ...mine].slice(0, 8);
  return (
    <section className="mt-24" aria-labelledby="c4-stories-t">
      <div className="mx-auto flex max-w-[1440px] items-end gap-4 px-4 md:px-8">
        <div>
          <h2 id="c4-stories-t" className="font-paint text-[40px] leading-none font-medium italic md:text-[52px]">
            stories
          </h2>
          <p className="mt-2 font-manrope text-[14px] text-(--ink-2)">collections people pinned together, one pile of prints each.</p>
        </div>
        <Link to={to.saved()} className="ml-auto hidden shrink-0 items-center gap-1 font-manrope text-[13px] font-semibold text-(--violet) hover:underline sm:inline-flex">
          your collections <ArrowRight size={14} aria-hidden />
        </Link>
      </div>
      <ul className="no-scrollbar mt-8 flex snap-x gap-6 overflow-x-auto px-4 pb-4 md:px-8 lg:mx-auto lg:grid lg:max-w-[1440px] lg:grid-cols-4 lg:overflow-visible">
        {all.map((c) => (
          <li key={c.id} className="w-[62vw] max-w-[260px] shrink-0 snap-start lg:w-auto lg:max-w-none">
            <Pile collection={c} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Wall />
      <Moods />
      <Stories />
    </>
  );
}
