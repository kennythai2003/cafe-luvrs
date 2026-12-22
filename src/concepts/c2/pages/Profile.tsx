import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getCafe, getUser, useCollections, useSocial, useSuggestedPeople, useTasteProfile, useUserReviews } from "../../../hooks/useSelectors";
import { fmtDate, plural } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { User } from "../../../types";
import { ListTile } from "../components/ListTile";
import { ReviewRow } from "../components/ReviewRow";
import { Confirm, Sheet } from "../components/Sheet";
import { Avatar, Empty, SectionHead, UnderlineTabs } from "../components/ui";
import { Page } from "../layout";
import { btn, label, link, press, to, userHref } from "../theme";
import { NotFoundPage } from "./NotFound";

type Tab = "reviews" | "lists";

function FollowButton({ user, size = "md" }: { user: User; size?: "sm" | "md" }) {
  const { isFollowing, toggleFollow } = useStore();
  const { toast } = useToasts();
  const on = isFollowing(user.id);
  const sm = size === "sm" ? "h-8! px-3.5! text-[13px]!" : "";
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        const now = toggleFollow(user.id);
        toast(now ? `following ${user.name}` : `unfollowed ${user.name}`, { action: { label: "undo", onClick: () => toggleFollow(user.id) } });
      }}
      className={`${on ? btn.ghost : btn.primary} ${sm} group min-w-[96px]`}
    >
      {on ? (
        <>
          <span className="group-hover:hidden">following</span>
          <span className="hidden group-hover:inline">unfollow</span>
        </>
      ) : (
        "follow"
      )}
    </button>
  );
}

function PeopleSheet({ open, onClose, title, people }: { open: boolean; onClose: () => void; title: string; people: User[] }) {
  const { meId } = useStore();
  return (
    <Sheet open={open} onClose={onClose} title={title} description={plural(people.length, "person", "people")}>
      <ul className="divide-y divide-[#e7e5e4] border-y border-[#e7e5e4]">
        {people.map((u) => (
          <li key={u.id} className="flex items-center gap-3 py-3">
            <Avatar user={u} size={40} />
            <Link to={userHref(u.id, meId)} onClick={onClose} className="min-w-0 flex-1">
              <span className={`block truncate text-[14px] font-medium ${link}`}>{u.id === meId ? "you" : u.name}</span>
              <span className="block truncate text-[12px] text-[#6b6b6b]">usually: {u.usualOrder}</span>
            </Link>
            {u.id !== meId && <FollowButton user={u} size="sm" />}
          </li>
        ))}
        {!people.length && <li className="py-8 text-center text-[14px] text-[#6b6b6b]">nobody here yet.</li>}
      </ul>
    </Sheet>
  );
}

// "usually orders an oat cortado; drawn to light roast and quiet rooms"
function identityLine(user: User, taste: ReturnType<typeof useTasteProfile>) {
  const coffee = taste.coffeeTypes[0]?.[0] ?? user.tasteTags[0];
  const room = taste.atmosphere[0]?.[0];
  const drawn = [coffee, room ? `${room} rooms` : user.tasteTags[1]].filter(Boolean).join(" and ");
  return { order: user.usualOrder, drawn };
}

export function ProfilePage({ userId }: { userId: string }) {
  const { meId, resetDemo } = useStore();
  const { toast } = useToasts();
  const user = getUser(userId);
  const isMe = user?.id === meId;
  const reviews = useUserReviews(user?.id);
  const lists = useCollections(user?.id);
  const social = useSocial(user?.id);
  const taste = useTasteProfile(user?.id);
  const suggested = useSuggestedPeople();
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get("tab") === "lists" ? "lists" : "reviews";
  const [people, setPeople] = useState<"followers" | "following" | null>(null);
  const [reset, setReset] = useState(false);

  if (!user) return <NotFoundPage what="person" />;
  const id = identityLine(user, taste);
  const visibleLists = isMe ? lists : lists.filter((l) => l.isPublic);

  const stats: Array<{ n: number; label: string; onClick?: () => void }> = [
    { n: reviews.length, label: "reviews", onClick: () => setParams({}, { replace: true }) },
    { n: taste.cafesVisited, label: "cafes" },
    { n: social.followers.length, label: "followers", onClick: () => setPeople("followers") },
    { n: social.following.length, label: "following", onClick: () => setPeople("following") },
  ];

  return (
    <Page>
      <header className="grid grid-cols-12 gap-x-6 gap-y-8">
        <div className="col-span-12 flex items-start gap-5 md:col-span-8 md:gap-8">
          <Avatar user={user} size={96} className="hidden md:block" />
          <Avatar user={user} size={64} className="md:hidden" />
          <div className="min-w-0">
            <p className={label}>
              @{user.handle} · {user.city}
            </p>
            <h1 className="mt-2 font-display text-[48px] leading-[0.95] tracking-[-0.02em] md:text-[72px]">{isMe ? "you" : user.name}</h1>
            {/* the coffee identity, as one editorial line */}
            <p className="mt-4 max-w-[34ch] font-display text-[24px] leading-snug text-[#3a3a3a] md:text-[28px]">
              usually orders <em>{id.order}</em>
              {id.drawn && (
                <>
                  ; drawn to <em>{id.drawn}</em>
                </>
              )}
              .
            </p>
            <p className="mt-4 max-w-[56ch] text-[14px] leading-relaxed text-[#6b6b6b]">{user.bio}</p>
          </div>
        </div>
        <div className="col-span-12 flex items-start gap-2 md:col-span-4 md:justify-end">
          {isMe ? (
            <>
              <Link to={to("saved")} className={btn.ghost}>
                your saved
              </Link>
              <button type="button" className={btn.quiet} onClick={() => setReset(true)}>
                <RotateCcw size={14} strokeWidth={1.75} aria-hidden /> reset demo
              </button>
            </>
          ) : (
            <FollowButton user={user} />
          )}
        </div>
      </header>

      {/* clean stat row on hairlines */}
      <ul className="mt-10 grid grid-cols-4 divide-x divide-[#e7e5e4] border-y border-[#e7e5e4]" aria-label="stats">
        {stats.map((s) => {
          const body = (
            <>
              <span className="block font-display text-[32px] leading-none tabular-nums md:text-[44px]">{s.n}</span>
              <span className="mt-1.5 block text-[12px] text-[#6b6b6b]">{s.label}</span>
            </>
          );
          return (
            <li key={s.label}>
              {s.onClick ? (
                <button type="button" onClick={s.onClick} className={`block h-full w-full px-3 py-5 text-left hover:bg-[#f2f1ef] md:px-6 ${press}`}>
                  {body}
                </button>
              ) : (
                <div className="px-3 py-5 md:px-6">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      {user.tasteTags.length > 0 && (
        <p className="mt-5 text-[13px] text-[#6b6b6b]">
          into {user.tasteTags.join(" · ")} · member since {fmtDate(user.joined)}
        </p>
      )}

      <div className="mt-12">
        <UnderlineTabs
          label="profile sections"
          idBase="c2-profile"
          value={tab}
          onChange={(t) => setParams(t === "reviews" ? {} : { tab: t }, { replace: true })}
          options={[
            { value: "reviews", label: "reviews", count: reviews.length },
            { value: "lists", label: "lists", count: visibleLists.length },
          ]}
        />
      </div>
      <div id="c2-profile-panel" role="tabpanel" aria-labelledby={`c2-profile-tab-${tab}`} key={tab} className="c2-rise">
        {tab === "reviews" &&
          (reviews.length ? (
            reviews.map((r) => <ReviewRow key={r.id} review={r} context="user" />)
          ) : (
            <div className="mt-8">
              <Empty
                title="no reviews yet"
                body={isMe ? "share the last great cup you had. it takes a minute and a rating is optional." : `${user.name} hasn’t shared a review yet.`}
                action={
                  isMe ? (
                    <Link to={to("search")} className={btn.accent}>
                      pick a cafe to review
                    </Link>
                  ) : undefined
                }
              />
            </div>
          ))}
        {tab === "lists" &&
          (visibleLists.length ? (
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {visibleLists.map((c) => (
                <li key={c.id}>
                  <ListTile href={to(`collections/${c.id}`)} name={c.name} cafes={c.cafeIds.map((x) => getCafe(x)!).filter(Boolean)} isPrivate={!c.isPublic} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8">
              <Empty
                title="no lists yet"
                body={isMe ? "group cafes into lists like “laptop days” or “sunday mornings”." : `${user.name} hasn’t made a public list yet.`}
                action={
                  isMe ? (
                    <Link to={to("saved?new=1")} className={btn.primary}>
                      make a list
                    </Link>
                  ) : undefined
                }
              />
            </div>
          ))}
      </div>

      {isMe && suggested.length > 0 && (
        <section aria-labelledby="c2-suggested" className="mt-20">
          <SectionHead id="c2-suggested" kicker="similar taste" title="people to follow" />
          <ul className="divide-y divide-[#e7e5e4]">
            {suggested.map(({ user: u }) => (
              <li key={u.id} className="flex items-center gap-4 py-4">
                <Avatar user={u} size={44} />
                <div className="min-w-0 flex-1">
                  <Link to={userHref(u.id, meId)} className={`text-[15px] font-medium ${link}`}>
                    {u.name}
                  </Link>
                  <p className="truncate text-[13px] text-[#6b6b6b]">
                    usually orders <span className="font-display text-[16px] italic text-[#111]">{u.usualOrder}</span> · {u.city}
                  </p>
                </div>
                <FollowButton user={u} size="sm" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <PeopleSheet open={people !== null} onClose={() => setPeople(null)} title={people ?? ""} people={people === "followers" ? social.followers : social.following} />
      <Confirm
        open={reset}
        onClose={() => setReset(false)}
        onConfirm={() => {
          resetDemo();
          toast("demo reset to its starting data", { tone: "info" });
        }}
        title="reset the demo?"
        body="this clears every save, list, review and follow you made, in all five concepts, and restores the starting data."
        confirmLabel="reset"
      />
    </Page>
  );
}
