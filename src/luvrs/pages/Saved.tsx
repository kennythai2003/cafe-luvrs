import { MoreHorizontal, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { getCafe, getUser, useCollections, useCommunityCollections, useSavedCafes } from "../../hooks/useSelectors";
import { plural, timeAgo } from "../../lib/format";
import { useStore } from "../../store/AppStore";
import type { Collection } from "../../types";
import { CafeRow } from "../components/CafeRow";
import { ListEditor } from "../components/ListEditor";
import { ListTile } from "../components/ListTile";
import { Empty, SectionHead } from "../components/ui";
import { Page } from "../layout";
import { btn, label, link, press, to } from "../theme";

export function SavedPage() {
  const saved = useSavedCafes();
  const lists = useCollections();
  const community = useCommunityCollections();
  const { state } = useStore();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const [editing, setEditing] = useState<Collection | null>(null);
  const creating = params.get("new") === "1";
  const setCreating = (v: boolean) => setParams(v ? { new: "1" } : {}, { replace: true });

  // "#wishlist" from the home tiles scrolls to the list
  useEffect(() => {
    if (hash === "#wishlist") document.getElementById("wishlist")?.scrollIntoView({ block: "start" });
  }, [hash]);

  const following = new Set(state.following);
  const fromFriends = community.filter((c) => following.has(c.ownerId)).slice(0, 4);

  return (
    <Page>
      <header>
        <p className={label}>your library</p>
        <h1 className="mt-3 font-journal text-[37px] leading-none tracking-[-0.02em] md:text-[54px]">saved</h1>
        <p className="mt-3 text-[14px] text-(--muted)">
          {plural(saved.length, "cafe")} on your wishlist · {plural(lists.length, "list")}
        </p>
      </header>

      <section aria-labelledby="lv-yourlists" className="mt-12">
        <SectionHead
          id="lv-yourlists"
          title="lists"
          action={
            <button type="button" className={btn.ghost} onClick={() => setCreating(true)}>
              <Plus size={15} strokeWidth={1.75} aria-hidden /> new list
            </button>
          }
        />
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          <li>
            <ListTile href={to("saved#wishlist")} name="wishlist" cafes={saved.map((s) => s.cafe)} sub={`${plural(saved.length, "cafe")} · always private`} />
          </li>
          {lists.map((c) => (
            <li key={c.id} className="relative">
              <ListTile href={to(`collections/${c.id}`)} name={c.name} cafes={c.cafeIds.map((id) => getCafe(id)!).filter(Boolean)} isPrivate={!c.isPublic} />
              <button
                type="button"
                onClick={() => setEditing(c)}
                aria-label={`edit ${c.name}`}
                className={`absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-(--paper-hi)/90 text-(--ink) shadow-sm hover:bg-(--paper-hi) ${press}`}
              >
                <MoreHorizontal size={16} />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="grid aspect-square w-full place-items-center rounded-2xl border border-dashed border-(--rule-2) text-[13px] text-(--muted) transition-colors duration-150 hover:border-(--ink) hover:text-(--ink) active:scale-[0.98]"
            >
              <span className="flex flex-col items-center gap-2">
                <Plus size={20} strokeWidth={1.5} aria-hidden /> new list
              </span>
            </button>
          </li>
        </ul>
      </section>

      <section id="wishlist" aria-labelledby="lv-wish" className="mt-20 scroll-mt-20">
        <SectionHead id="lv-wish" kicker="want to try" title="wishlist" />
        {saved.length ? (
          <ul>
            {saved.map(({ cafe, savedAt }) => (
              <CafeRow key={cafe.id} cafe={cafe} why={`saved ${timeAgo(savedAt)}`} />
            ))}
          </ul>
        ) : (
          <div className="mt-8">
            <Empty
              title="nothing saved yet"
              body="tap the bookmark on any cafe to keep it here for later."
              action={
                <Link to={to("search")} className={btn.primary}>
                  find a cafe
                </Link>
              }
            />
          </div>
        )}
      </section>

      {fromFriends.length > 0 && (
        <section aria-labelledby="lv-friendlists" className="mt-20">
          <SectionHead id="lv-friendlists" kicker="from people you follow" title="lists to borrow" />
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
            {fromFriends.map((c) => {
              const owner = getUser(c.ownerId)!;
              return (
                <li key={c.id}>
                  <ListTile href={to(`collections/${c.id}`)} name={c.name} cafes={c.cafeIds.map((id) => getCafe(id)!).filter(Boolean)} sub={`by ${owner.name} · ${plural(c.cafeIds.length, "cafe")}`} />
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-[13px] text-(--muted)">
            follow more people from their profiles to see their lists here.{" "}
            <Link to={to("me")} className={`text-(--ink) ${link}`}>
              your profile
            </Link>
          </p>
        </section>
      )}

      {creating && <ListEditor open onClose={() => setCreating(false)} />}
      {editing && <ListEditor key={editing.id} open collection={editing} onClose={() => setEditing(null)} />}
    </Page>
  );
}
