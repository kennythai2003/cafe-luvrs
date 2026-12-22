import { ArrowRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getCafe, getUser, useCollections, useFeed, useSavedCafes } from "../../hooks/useSelectors";
import { useCafeSearch } from "../../hooks/useCafes";
import { EMPTY_FILTERS } from "../../lib/search";
import { timeAgo } from "../../lib/format";
import { useStore } from "../../store/AppStore";
import { CafeRow } from "../components/CafeRow";
import { ListTile } from "../components/ListTile";
import { Avatar, SectionHead, Segmented } from "../components/ui";
import { ART, Hand, Painting } from "../journal";
import { Page } from "../layout";
import { rankForYou, rankTrending } from "../taste";
import { cafeHref, CITIES, label, link, to, userHref } from "../theme";

const greeting = (d = new Date()) => {
  const h = d.getHours();
  return h < 5 ? "up late" : h < 12 ? "good morning" : h < 17 ? "good afternoon" : "good evening";
};

type City = (typeof CITIES)[number];

// real shops in one city, for signed-in people who have no taste history yet
function PlacesToTry() {
  const [city, setCity] = useState<City>("san francisco");
  const { results } = useCafeSearch("", EMPTY_FILTERS, city);
  return (
    <section aria-labelledby="lv-places" className="mt-14 md:mt-20">
      <SectionHead id="lv-places" kicker="a good place to start" title={`places to try in ${city}`} action={<Segmented label="city" size="sm" value={city} onChange={setCity} options={CITIES.map((c) => ({ value: c, label: c }))} />} />
      <ul className="grid md:grid-cols-2 md:gap-x-10">
        {results.slice(0, 8).map((c) => (
          <CafeRow key={c.id} cafe={c} why={c.tagline} />
        ))}
      </ul>
      <Link to={to(`search?city=${encodeURIComponent(city)}`)} className={`mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium ${link}`}>
        all cafes in {city} <ArrowRight size={14} aria-hidden />
      </Link>
    </section>
  );
}

export function HomePage() {
  const { state, meId, account } = useStore();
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
          <h1 className="mt-3 font-journal text-[37px] leading-[0.98] tracking-[-0.02em] md:text-[60px]">
            {greeting()}. <em className="text-(--muted)">{me.usualOrder ? `where to for your ${me.usualOrder}?` : "where to for coffee?"}</em>
          </h1>
        </div>
        <Painting piece={ART.cup} className="col-span-3 hidden self-end md:block" />
      </header>

      {!account && (
        <p className="mt-6 text-[14px] text-(--muted)">
          you’re looking around a demo.{" "}
          <Link to={to("sign-in")} className="font-medium text-(--seal) underline underline-offset-4">
            sign in
          </Link>{" "}
          to keep your own saves, lists and reviews.
        </p>
      )}

      {/* your lists: horizontally scrolling minimal tiles */}
      <section aria-labelledby="lv-lists" className="mt-12 md:mt-16">
        <SectionHead
          id="lv-lists"
          kicker="saved"
          title="your lists"
          action={
            <Link to={to("saved")} className={`text-[13px] text-(--muted) hover:text-(--ink) ${link}`}>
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
              className="group grid aspect-square place-items-center rounded-2xl border border-dashed border-(--rule-2) text-(--muted) transition-colors duration-150 hover:border-(--ink) hover:text-(--ink) active:scale-[0.98]"
            >
              <span className="flex flex-col items-center gap-2 text-[13px]">
                <Plus size={20} strokeWidth={1.5} aria-hidden /> new list
              </span>
            </Link>
          </li>
        </ul>
      </section>

      {account ? (
        <PlacesToTry />
      ) : (
      <div className="mt-14 grid grid-cols-12 gap-x-10 gap-y-14 md:mt-20">
        {/* for you: numbered, taste-ranked rows */}
        <section aria-labelledby="lv-foryou" className="col-span-12 lg:col-span-7">
          <SectionHead id="lv-foryou" kicker="ranked by your taste" title="for you" />
          <ol>
            {forYou.map((p, i) => (
              <CafeRow key={p.cafe.id} cafe={p.cafe} rank={i + 1} thumb={false} why={p.why} />
            ))}
          </ol>
          <Hand className="mt-4 block text-[20px]">tuned by what you save and review: {me.tasteTags.join(", ")}</Hand>
        </section>

        {/* trending by city */}
        <section aria-labelledby="lv-trending" className="col-span-12 lg:col-span-5">
          <div className="border-b border-(--rule) pb-3">
            <p className={label}>this month</p>
            <h2 id="lv-trending" className="mt-1 font-journal text-[24px] leading-none tracking-[-0.01em] md:text-[27px]">
              trending in <em>{city}</em>
            </h2>
            <div className="no-scrollbar mt-4 overflow-x-auto">
              <Segmented label="city" size="sm" value={city} onChange={setCity} options={CITIES.map((c) => ({ value: c, label: c }))} controls="lv-trending-list" />
            </div>
          </div>
          <ol id="lv-trending-list" key={city} className="lv-rise">
            {trending.map((t) => (
              <CafeRow key={t.cafe.id} cafe={t.cafe} why={t.why} />
            ))}
          </ol>
          <Link to={to(`search?city=${encodeURIComponent(city)}`)} className={`mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium ${link}`}>
            all cafes in {city} <ArrowRight size={14} aria-hidden />
          </Link>
        </section>
      </div>
      )}

      {/* notes from people you follow: text-led, no cards */}
      {notes.length > 0 && (
        <section aria-labelledby="lv-notes" className="mt-20">
          <SectionHead id="lv-notes" kicker="people you follow" title="lately, in their cups" />
          <ul className="grid grid-cols-1 md:grid-cols-3 md:divide-x md:divide-(--rule)">
            {notes.map((n) => {
              if (n.kind !== "review") return null;
              const u = getUser(n.userId)!;
              const cafe = getCafe(n.cafeId)!;
              return (
                <li key={n.id} className="border-b border-(--rule) py-6 md:border-b-0 md:px-6 md:first:pl-0 md:last:pr-0">
                  <div className="flex items-center gap-2.5 text-[13px]">
                    <Avatar user={u} size={24} />
                    <Link to={userHref(u.id, meId)} className={`font-medium ${link}`}>
                      {u.name}
                    </Link>
                    <span className="text-(--faint)">{timeAgo(n.at)}</span>
                  </div>
                  <p className="mt-3 font-journal text-[20px] italic leading-tight">{n.review.favoriteDrink}</p>
                  <p className="mt-1 text-[13px] text-(--muted)">
                    at{" "}
                    <Link to={cafeHref(cafe)} className={`text-(--ink) ${link}`}>
                      {cafe.name}
                    </Link>
                  </p>
                  <p className="mt-3 line-clamp-3 text-[14px] leading-relaxed text-(--ink-2)">{n.review.text}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Page>
  );
}
