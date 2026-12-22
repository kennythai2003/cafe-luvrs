import { Coffee, PenLine, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { getUser, useFeed } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { FeedCard } from "../components/FeedCard";
import { Avatar, EmptyState, Segmented } from "../components/ui";
import { btn, cx, to } from "../theme";

type Tab = "following" | "everyone" | "me";
const PAGE = 10;

export default function Home() {
  const [params, setParams] = useSearchParams();
  const tab = (["following", "everyone", "me"].includes(params.get("feed") ?? "") ? params.get("feed") : "following") as Tab;
  const location = useLocation();
  const highlight = (location.state as { highlight?: string } | null)?.highlight;
  const { meId, state } = useStore();
  const me = getUser(meId)!;
  const following = useFeed({ includeMe: true });
  const everyone = useFeed({ everyone: true });
  const mine = useMemo(() => everyone.filter((i) => i.userId === meId), [everyone, meId]);
  const items = tab === "everyone" ? everyone : tab === "me" ? mine : following;
  const [limit, setLimit] = useState(PAGE);
  const club = state.following.map((id) => getUser(id)!).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-[680px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11.5px] text-(--peri)">your friends are the algorithm</p>
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight md:text-[30px]">what the club is drinking</h1>
        </div>
      </div>

      {/* phones + tablets don't have the right rail, so the club gets a strip here */}
      <section aria-label="your club" className="no-scrollbar -mx-4 mb-4 flex gap-3 overflow-x-auto px-4 lg:hidden">
        <Link to={to("post")} className="flex w-16 shrink-0 flex-col items-center gap-1.5 rounded-xl text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-dashed border-(--ember) text-(--ember)">
            <PenLine size={20} aria-hidden />
          </span>
          <span className="w-full truncate text-[11.5px] font-semibold">post</span>
        </Link>
        {club.map((u) => (
          <Link key={u.id} to={to(`people/${u.id}`)} className="flex w-16 shrink-0 flex-col items-center gap-1.5 rounded-xl text-center">
            <span className="rounded-full p-[2px] ring-2 ring-(--peri)">
              <Avatar user={u} size={52} />
            </span>
            <span className="w-full truncate font-mono text-[10.5px] text-(--mute)">{u.handle}</span>
          </Link>
        ))}
        <Link to={to("discover")} className="flex w-16 shrink-0 flex-col items-center gap-1.5 rounded-xl text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-(--s2) text-(--peri)">
            <Users size={20} aria-hidden />
          </span>
          <span className="w-full truncate text-[11.5px] font-semibold">find people</span>
        </Link>
      </section>

      <Link to={to("post")} className="group mb-4 flex items-center gap-3 rounded-2xl border border-(--line) bg-(--s1) p-3 transition-colors duration-150 hover:border-(--line-2)">
        <Avatar user={me} size={40} />
        <span className="flex-1 text-[15px] text-(--mute) group-hover:text-(--ink)">what did you drink today?</span>
        <span className={cx(btn.base, btn.sm, btn.primary)}>
          <Coffee size={15} aria-hidden /> post a visit
        </span>
      </Link>

      <div className="sticky top-14 z-30 -mx-4 mb-4 bg-[rgb(15_17_21/.92)] px-4 py-2 backdrop-blur-md md:top-0 md:mx-0 md:px-0">
        <Segmented<Tab>
          label="feed filter"
          value={tab}
          onChange={(v) => {
            setLimit(PAGE);
            const p = new URLSearchParams(params);
            if (v === "following") p.delete("feed");
            else p.set("feed", v);
            setParams(p, { replace: true, state: location.state });
          }}
          options={[
            { value: "following", label: "following", count: following.length },
            { value: "everyone", label: "everyone", count: everyone.length },
            { value: "me", label: "just me", count: mine.length },
          ]}
          className="w-fit max-w-full"
        />
      </div>

      {items.length ? (
        <>
          <ul className="space-y-4" aria-label={`${tab === "me" ? "your" : tab} activity`}>
            {items.slice(0, limit).map((it) => (
              <li key={it.id}>
                <FeedCard item={it} highlight={highlight === it.id} />
              </li>
            ))}
          </ul>
          {items.length > limit ? (
            <div className="mt-6 flex justify-center">
              <button type="button" onClick={() => setLimit((l) => l + PAGE)} className={cx(btn.base, btn.md, btn.ghost)}>
                show more <span className="font-mono text-[12px] text-(--mute)">{items.length - limit}</span>
              </button>
            </div>
          ) : (
            <p className="mt-8 text-center font-mono text-[12px] text-(--mute)">you're all caught up · {items.length} posts</p>
          )}
        </>
      ) : tab === "me" ? (
        <EmptyState icon={<Coffee size={22} />} title="you haven't posted yet" body="share a visit: what you ordered, the vibe, a photo. your club will see it here." action={<Link to={to("post")} className={cx(btn.base, btn.md, btn.primary)}>post your first visit</Link>} />
      ) : (
        <EmptyState icon={<Users size={22} />} title="your feed is quiet" body="follow a few people and their visits, lists and saves land here." action={<Link to={to("discover")} className={cx(btn.base, btn.md, btn.peri)}>find your taste twins</Link>} />
      )}
    </div>
  );
}
