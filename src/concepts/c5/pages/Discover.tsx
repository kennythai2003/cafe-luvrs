import { Coffee, Users } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser, useCommunityCollections, useSuggestedPeople } from "../../../hooks/useSelectors";
import { openState } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import type { User } from "../../../types";
import { CollectionTile } from "../components/collections";
import { PersonRow } from "../components/people";
import { AvatarStack, EmptyState, SaveButton, SectionHead } from "../components/ui";
import { useFriendCafeHeat, useTasteMatch } from "../local";
import { btn, cx, firstName, nameList, to } from "../theme";

export default function Discover() {
  const { state, meId } = useStore();
  const heat = useFriendCafeHeat();
  const suggested = useSuggestedPeople();
  const match = useTasteMatch();
  const lists = useCommunityCollections();

  // friends-first: places your club loves that you haven't posted about yet
  const recs = useMemo(() => {
    const mine = new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId));
    return heat.filter((h) => !mine.has(h.cafeId)).slice(0, 6);
  }, [heat, state.reviews, meId]);
  const twins = useMemo(() => suggested.map((s) => ({ user: s.user, m: match(s.user.id) })).sort((a, b) => b.m.pct - a.m.pct), [suggested, match]);

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-10">
      <header>
        <p className="font-mono text-[11.5px] text-(--peri)">discover</p>
        <h1 className="text-[26px] leading-tight font-extrabold tracking-tight md:text-[30px]">picked by your people</h1>
        <p className="mt-1 max-w-lg text-[14.5px] text-(--mute)">no ranking, no ads: just the places your club keeps going back to, and people who drink like you.</p>
      </header>

      <section aria-labelledby="c5-recs">
        <SectionHead id="c5-recs" title="because your club loved it" />
        {recs.length ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {recs.map((h) => {
              const cafe = getCafe(h.cafeId)!;
              const lovers = h.lovers.map((id) => getUser(id)).filter((u): u is User => Boolean(u));
              const quote = state.reviews.find((r) => r.cafeId === cafe.id && h.lovers.includes(r.userId));
              const os = openState(cafe);
              return (
                <li key={cafe.id} className="group relative overflow-hidden rounded-2xl border border-(--line) bg-(--s1) transition-colors duration-150 hover:border-(--line-2)">
                  <Img src={cafe.photos[0].url} w={640} h={400} alt={cafe.photos[0].alt} placeholder="#1e222b" className="aspect-[16/10] w-full object-cover" />
                  <div className="absolute top-2 right-2 z-10 rounded-full bg-[rgb(15_17_21/.8)]">
                    <SaveButton cafeId={cafe.id} />
                  </div>
                  <div className="p-4">
                    <p className="flex items-center gap-2 text-[13px] text-(--mute)">
                      <AvatarStack users={lovers} size={22} max={3} />
                      <span>
                        because <span className="font-semibold text-(--peri)">{nameList(lovers.map((u) => firstName(u.name)))}</span> loved it
                      </span>
                    </p>
                    <h3 className="mt-2 text-[17px] font-bold tracking-tight">
                      <Link to={to(`cafe/${cafe.id}`)} className="rounded after:absolute after:inset-0 after:content-[''] group-hover:text-(--ember)">
                        {cafe.name}
                      </Link>
                    </h3>
                    <p className="text-[13px] text-(--mute)">
                      {cafe.neighborhood} · <span className={os.open ? "text-(--mint)" : ""}>{os.label}</span>
                    </p>
                    {quote && (
                      <p className="mt-2.5 line-clamp-2 border-l-2 border-(--ember) pl-3 text-[13.5px] text-(--ink)">
                        <span className="font-semibold text-(--ember)">{quote.favoriteDrink}:</span> {quote.text}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState icon={<Coffee size={22} />} title="you've been everywhere your club loves" body="follow more people for fresh picks, or browse every cafe." action={<Link to={to("search")} className={cx(btn.base, btn.md, btn.primary)}>browse cafes</Link>} />
        )}
      </section>

      <section aria-labelledby="c5-people">
        <SectionHead id="c5-people" title="people to follow" action={<span className="font-mono text-[11.5px] text-(--mute)">sorted by taste match</span>} />
        {twins.length ? (
          <ul className="divide-y divide-(--line) rounded-2xl border border-(--line) bg-(--s1) px-4">
            {twins.map(({ user, m }) => (
              <li key={user.id}>
                <PersonRow user={user} />
                {m.sharedCafes.length > 0 && <p className="-mt-1 pb-2.5 pl-[54px] text-[12.5px] text-(--mute)">you've both been to {m.sharedCafes.map((c) => getCafe(c)?.name).join(", ")}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={<Users size={22} />} title="you follow the whole club" body="that's everyone in the demo. go see what they're up to." action={<Link to={to()} className={cx(btn.base, btn.md, btn.peri)}>back to the feed</Link>} />
        )}
      </section>

      <section aria-labelledby="c5-lists">
        <SectionHead id="c5-lists" title="lists from the club" />
        <ul className="grid gap-4 sm:grid-cols-2">
          {lists.map((c) => (
            <li key={c.id}>
              <CollectionTile collection={c} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
