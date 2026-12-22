import { ArrowRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getCafe, getUser, useCollections, useFeed, useSavedCafes } from "../../../hooks/useSelectors";
import { timeAgo } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { CafeRow } from "../components/CafeRow";
import { ListTile } from "../components/ListTile";
import { Avatar, SectionHead, Segmented } from "../components/ui";
import { Page } from "../layout";
import { rankForYou, rankTrending } from "../taste";
import { cafeHref, CITIES, label, link, to, userHref } from "../theme";

const greeting = (d = new Date()) => {
  const h = d.getHours();
  return h < 5 ? "up late" : h < 12 ? "good morning" : h < 17 ? "good afternoon" : "good evening";
};

type City = (typeof CITIES)[number];

export function HomePage() {
  const { state, meId } = useStore();
  const me = getUser(meId)!;
  const saved = useSavedCafes();
  const lists = useCollections();
  const feed = useFeed();
  const [city, setCity] = useState<City>((CITIES as readonly string[]).includes(me.city) ? (me.city as City) : "new york");

  const forYou = useMemo(() => rankForYou(state, meId, me.tasteTags), [state, meId, me.tasteTags]);
  const trending = useMemo(() => rankTrending(state, city).slice(0, 4), [state, city]);
  const notes = feed.filter((f) => f.kind === "review").slice(0, 3);

  return (
    <Page>
      {/* greeting: one quiet line, then the big serif */}
      <header className="grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-9">
          <p className={label}>{new Date().toLocaleDateString("en-us", { weekday: "long", month: "long", day: "numeric" }).toLowerCase()}</p>
          <h1 className="mt-3 font-display text-[44px] leading-[0.98] tracking-[-0.02em] md:text-[72px]">
            {greeting()}. <em className="text-[#6b6b6b]">where to for your {me.usualOrder}?</em>
          </h1>
        </div>
      </header>

      {/* your lists: horizontally scrolling minimal tiles */}
      <section aria-labelledby="c2-lists" className="mt-12 md:mt-16">
        <SectionHead
          id="c2-lists"
          kicker="saved"
          title="your lists"
          action={
            <Link to={to("saved")} className={`text-[13px] text-[#6b6b6b] hover:text-[#111] ${link}`}>
              see all
            </Link>
          }
        />
        <ul className="no-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:px-0" aria-label="your lists">
          <li className="w-[148px] shrink-0 snap-start md:w-[176px]">
            <ListTile href={to("saved#wishlist")} name="wishlist" cafes={saved.map((s) => s.cafe)} />
          </li>
          {lists.map((c) => (
            <li key={c.id} className="w-[148px] shrink-0 snap-start md:w-[176px]">
              <ListTile href={to(`collections/${c.id}`)} name={c.name} cafes={c.cafeIds.map((id) => getCafe(id)!).filter(Boolean)} isPrivate={!c.isPublic} />
            </li>
          ))}
          <li className="w-[148px] shrink-0 snap-start md:w-[176px]">
            <Link
              to={to("saved?new=1")}
              className="group grid aspect-square place-items-center rounded-2xl border border-dashed border-[#d6d3d1] text-[#6b6b6b] transition-colors duration-150 hover:border-[#111] hover:text-[#111] active:scale-[0.98]"
            >
              <span className="flex flex-col items-center gap-2 text-[13px]">
                <Plus size={20} strokeWidth={1.5} aria-hidden /> new list
              </span>
            </Link>
          </li>
        </ul>
      </section>

      <div className="mt-14 grid grid-cols-12 gap-x-10 gap-y-14 md:mt-20">
        {/* for you: numbered, taste-ranked rows */}
        <section aria-labelledby="c2-foryou" className="col-span-12 lg:col-span-7">
          <SectionHead id="c2-foryou" kicker="ranked by your taste" title="for you" />
          <ol>
            {forYou.map((p, i) => (
              <CafeRow key={p.cafe.id} cafe={p.cafe} rank={i + 1} thumb={false} why={p.why} />
            ))}
          </ol>
          <p className="mt-4 text-[12px] text-[#a3a3a3]">tuned by what you save and review: {me.tasteTags.join(", ")}</p>
        </section>

        {/* trending by city */}
        <section aria-labelledby="c2-trending" className="col-span-12 lg:col-span-5">
          <div className="border-b border-[#e7e5e4] pb-3">
            <p className={label}>this month</p>
            <h2 id="c2-trending" className="mt-1 font-display text-[28px] leading-none tracking-[-0.01em] md:text-[32px]">
              trending in <em>{city}</em>
            </h2>
            <div className="no-scrollbar mt-4 overflow-x-auto">
              <Segmented label="city" size="sm" value={city} onChange={setCity} options={CITIES.map((c) => ({ value: c, label: c }))} controls="c2-trending-list" />
            </div>
          </div>
          <ol id="c2-trending-list" key={city} className="c2-rise">
            {trending.map((t) => (
              <CafeRow key={t.cafe.id} cafe={t.cafe} why={t.why} />
            ))}
          </ol>
          <Link to={to(`search?city=${encodeURIComponent(city)}`)} className={`mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium ${link}`}>
            all cafes in {city} <ArrowRight size={14} aria-hidden />
          </Link>
        </section>
      </div>

      {/* notes from people you follow: text-led, no cards */}
      {notes.length > 0 && (
        <section aria-labelledby="c2-notes" className="mt-20">
          <SectionHead id="c2-notes" kicker="people you follow" title="lately, in their cups" />
          <ul className="grid grid-cols-1 md:grid-cols-3 md:divide-x md:divide-[#e7e5e4]">
            {notes.map((n) => {
              if (n.kind !== "review") return null;
              const u = getUser(n.userId)!;
              const cafe = getCafe(n.cafeId)!;
              return (
                <li key={n.id} className="border-b border-[#e7e5e4] py-6 md:border-b-0 md:px-6 md:first:pl-0 md:last:pr-0">
                  <div className="flex items-center gap-2.5 text-[13px]">
                    <Avatar user={u} size={24} />
                    <Link to={userHref(u.id, meId)} className={`font-medium ${link}`}>
                      {u.name}
                    </Link>
                    <span className="text-[#a3a3a3]">{timeAgo(n.at)}</span>
                  </div>
                  <p className="mt-3 font-display text-[24px] italic leading-tight">{n.review.favoriteDrink}</p>
                  <p className="mt-1 text-[13px] text-[#6b6b6b]">
                    at{" "}
                    <Link to={cafeHref(cafe)} className={`text-[#111] ${link}`}>
                      {cafe.name}
                    </Link>
                  </p>
                  <p className="mt-3 line-clamp-3 text-[14px] leading-relaxed text-[#3a3a3a]">{n.review.text}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Page>
  );
}
