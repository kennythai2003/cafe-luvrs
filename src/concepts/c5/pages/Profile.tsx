import { Coffee, ListPlus, MapPin, RotateCcw, Sparkles, UserX } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { PHOTOS } from "../../../data/photos";
import { getCafe, getUser, useCollections, useFeed, useSocial, useTasteProfile, useUserReviews } from "../../../hooks/useSelectors";
import { fmtDate } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { ActivityItem, User } from "../../../types";
import { CollectionTile } from "../components/collections";
import { FeedCard } from "../components/FeedCard";
import { PeopleDialog } from "../components/people";
import { Tabs } from "../components/Tabs";
import { Avatar, Card, ConfirmDialog, EmptyState, FollowButton, Handle, Vibe } from "../components/ui";
import { useClub, useTasteMatch } from "../local";
import { btn, cx, firstName, to } from "../theme";

type Tab = "activity" | "reviews" | "lists";

export default function Profile({ self }: { self?: boolean }) {
  const { userId } = useParams();
  const { meId } = useStore();
  const user = getUser(self ? meId : userId ?? "");
  if (!self && user?.id === meId) return <Navigate to={to("me")} replace />;
  if (!user)
    return (
      <div className="mx-auto max-w-[680px]">
        <EmptyState icon={<UserX size={22} />} title="no one by that name in the club" body="the profile might have moved, or the link has a typo." action={<Link to={to("discover")} className={cx(btn.base, btn.md, btn.peri)}>find people</Link>} />
      </div>
    );
  return <ProfileView key={user.id} user={user} isMe={user.id === meId} />;
}

function ProfileView({ user, isMe }: { user: User; isMe: boolean }) {
  const [params, setParams] = useSearchParams();
  const tab = (["activity", "reviews", "lists"].includes(params.get("tab") ?? "") ? params.get("tab") : "activity") as Tab;
  const reviews = useUserReviews(user.id);
  const social = useSocial(user.id);
  const taste = useTasteProfile(user.id);
  const match = useTasteMatch()(user.id);
  const everyone = useFeed({ everyone: true });
  const activity = useMemo(() => everyone.filter((i) => i.userId === user.id), [everyone, user.id]);
  const lists = useCollections(user.id);
  const [people, setPeople] = useState<null | "followers" | "following">(null);
  const cover = reviews.find((r) => r.photos.length)?.photos[0] ?? (reviews[0] ? getCafe(reviews[0].cafeId)?.photos[0] : undefined) ?? PHOTOS.latteCheers;
  const setTab = (v: Tab) => setParams(v === "activity" ? {} : { tab: v }, { replace: true });
  const reviewItems: ActivityItem[] = reviews.map((r) => ({ kind: "review", id: `a-${r.id}`, at: r.updatedAt ?? r.createdAt, userId: r.userId, cafeId: r.cafeId, review: r }));

  const stat = "flex flex-col items-start rounded-xl px-3 py-2 text-left transition-colors duration-150";
  return (
    <div className="mx-auto w-full max-w-[720px]">
      {/* cover + identity */}
      <header>
        <div className="relative">
          <Img src={cover.url} w={1200} h={420} alt={cover.alt} placeholder="#1e222b" className="aspect-[5/2] w-full rounded-2xl object-cover sm:aspect-[3/1]" />
          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-[rgb(15_17_21/.7)] to-transparent" />
        </div>
        <div className="-mt-12 flex flex-wrap items-end gap-4 px-2 sm:-mt-14 sm:px-4">
          <span className="relative rounded-full bg-(--bg) p-1">
            <Avatar user={user} size={96} />
          </span>
          <div className="ml-auto flex items-center gap-2 pb-1">
            {isMe ? (
              <span className="rounded-full border border-(--line) px-3 py-1.5 font-mono text-[11.5px] text-(--mute)">your demo profile</span>
            ) : (
              <FollowButton userId={user.id} size="md" />
            )}
          </div>
        </div>
        <div className="mt-3 px-2 sm:px-4">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight">{isMe ? "you" : user.name}</h1>
          <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-(--mute)">
            <Handle user={user} className="text-[13px]" />
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={13} aria-hidden /> {user.city}
            </span>
            <span aria-hidden>·</span>
            <span className="font-mono text-[12px]">joined {fmtDate(user.joined)}</span>
          </p>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed">{user.bio}</p>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-1 rounded-2xl border border-(--line) bg-(--s1) p-1">
          <button type="button" onClick={() => setTab("reviews")} className={cx(stat, "hover:bg-(--s2)")}>
            <span className="order-2 text-[12px] text-(--mute)">visits</span>
            <span className="font-mono text-[18px] font-medium">{reviews.length}</span>
          </button>
          <div className={stat}>
            <span className="order-2 text-[12px] text-(--mute)">cafes</span>
            <span className="font-mono text-[18px] font-medium">{taste.cafesVisited}</span>
          </div>
          <button type="button" onClick={() => setPeople("followers")} className={cx(stat, "hover:bg-(--s2)")} aria-haspopup="dialog">
            <span className="order-2 text-[12px] text-(--mute)">followers</span>
            <span key={social.followers.length} className="c5-tick font-mono text-[18px] font-medium">
              {social.followers.length}
            </span>
          </button>
          <button type="button" onClick={() => setPeople("following")} className={cx(stat, "hover:bg-(--s2)")} aria-haspopup="dialog">
            <span className="order-2 text-[12px] text-(--mute)">following</span>
            <span key={social.following.length} className="c5-tick font-mono text-[18px] font-medium">
              {social.following.length}
            </span>
          </button>
        </div>
      </header>

      <div className={cx("mt-4 grid gap-3", !isMe && "sm:grid-cols-[1fr_1.4fr]")}>
        {!isMe && (
          <Card className="flex flex-col justify-between p-5" aria-labelledby="c5-match">
            <h2 id="c5-match" className="text-[13px] font-bold text-(--mute)">
              taste match with you
            </h2>
            <p className="my-2 font-mono text-[44px] leading-none font-medium text-(--peri)">{match.pct}%</p>
            <p className="text-[13px] text-(--mute)">
              {match.sharedTags.length ? (
                <>
                  you both like <span className="text-(--ink)">{match.sharedTags.join(", ")}</span>
                </>
              ) : (
                "different cups, which is how you find new favourites."
              )}
              {match.sharedCafes.length > 0 && <> · both been to {match.sharedCafes.map((c) => getCafe(c)?.name).join(", ")}</>}
            </p>
          </Card>
        )}
        <Identity user={user} isMe={isMe} taste={taste} />
      </div>

      {isMe && <DemoNote />}

      <div className="mt-8">
        <Tabs
          label="profile sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "activity", label: "activity", count: activity.length },
            { value: "reviews", label: "visits", count: reviews.length },
            { value: "lists", label: "lists", count: lists.length },
          ]}
        >
          {tab === "activity" &&
            (activity.length ? (
              <ul className="space-y-4">
                {activity.map((i) => (
                  <li key={i.id}>
                    <FeedCard item={i} />
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing isMe={isMe} name={firstName(user.name)} what="activity" />
            ))}
          {tab === "reviews" &&
            (reviewItems.length ? (
              <ul className="space-y-4">
                {reviewItems.map((i) => (
                  <li key={i.id}>
                    <FeedCard item={i} />
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing isMe={isMe} name={firstName(user.name)} what="visits" />
            ))}
          {tab === "lists" &&
            (lists.length ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {lists.map((c) => (
                  <li key={c.id}>
                    <CollectionTile collection={c} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={<ListPlus size={22} />} title={isMe ? "no lists yet" : `${firstName(user.name)} hasn't shared a list`} body={isMe ? "make one from the saved page." : "public lists show up here."} action={isMe ? <Link to={to("saved?tab=lists")} className={cx(btn.base, btn.md, btn.primary)}>go to saved</Link> : undefined} />
            ))}
        </Tabs>
      </div>

      <PeopleDialog open={people !== null} onClose={() => setPeople(null)} title={people === "followers" ? `${isMe ? "your" : `${firstName(user.name)}'s`} followers` : `${isMe ? "you follow" : `${firstName(user.name)} follows`}`} users={people === "followers" ? social.followers : social.following} />
    </div>
  );
}

function Identity({ user, isMe, taste }: { user: User; isMe: boolean; taste: ReturnType<typeof useTasteProfile> }) {
  return (
    <Card className="p-5" aria-labelledby="c5-identity">
      <h2 id="c5-identity" className="flex items-center gap-1.5 text-[13px] font-bold text-(--mute)">
        <Sparkles size={14} aria-hidden className="text-(--ember)" /> coffee identity
      </h2>
      <p className="mt-2 text-[12px] text-(--mute)">usual order</p>
      <p className="flex items-center gap-2 text-[19px] font-extrabold tracking-tight text-(--ember)">
        <Coffee size={18} aria-hidden /> {user.usualOrder}
      </p>
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="taste tags">
        {user.tasteTags.map((t) => (
          <li key={t}>
            <Vibe>{t}</Vibe>
          </li>
        ))}
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
        <div>
          <p className="mb-1 text-[12px] text-(--mute)">top neighborhoods</p>
          {taste.neighborhoods.length ? (
            <ul className="space-y-0.5">
              {taste.neighborhoods.slice(0, 3).map(([n, c]) => (
                <li key={n} className="flex justify-between gap-2">
                  <span className="truncate">{n}</span>
                  <span className="font-mono text-[11.5px] text-(--mute)">{c}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-(--mute)">{isMe ? "save or post to find out" : "still exploring"}</p>
          )}
        </div>
        <div>
          <p className="mb-1 text-[12px] text-(--mute)">drinks most</p>
          {taste.coffeeTypes.length ? (
            <ul className="space-y-0.5">
              {taste.coffeeTypes.slice(0, 3).map(([n, c]) => (
                <li key={n} className="flex justify-between gap-2">
                  <span className="truncate">{n}</span>
                  <span className="font-mono text-[11.5px] text-(--mute)">{c}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-(--mute)">—</p>
          )}
        </div>
      </div>
    </Card>
  );
}

function DemoNote() {
  const { resetDemo } = useStore();
  const { clearLocal } = useClub();
  const { toast } = useToasts();
  const [confirm, setConfirm] = useState(false);
  return (
    <Card className="mt-3 flex flex-wrap items-center gap-3 border-dashed p-4" aria-labelledby="c5-demo">
      <div className="min-w-0 flex-1">
        <h2 id="c5-demo" className="text-[14px] font-bold">
          this is a demo account
        </h2>
        <p className="text-[13px] text-(--mute)">your saves, lists, follows, visits, cheers and comments live only in this browser.</p>
      </div>
      <button type="button" onClick={() => setConfirm(true)} className={cx(btn.base, btn.md, btn.danger)}>
        <RotateCcw size={15} aria-hidden /> reset demo data
      </button>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="reset the demo?"
        body="everything you've saved, posted, followed, cheered or commented goes back to the starting data, in all five concepts."
        confirmLabel="reset everything"
        onConfirm={() => {
          resetDemo();
          clearLocal();
          toast("demo data reset", { tone: "info" });
        }}
      />
    </Card>
  );
}

function Nothing({ isMe, name, what }: { isMe: boolean; name: string; what: string }) {
  return isMe ? (
    <EmptyState icon={<Coffee size={22} />} title={`no ${what} yet`} body="post your first visit and it shows up here and in your club's feed." action={<Link to={to("post")} className={cx(btn.base, btn.md, btn.primary)}>post a visit</Link>} />
  ) : (
    <EmptyState icon={<Coffee size={22} />} title={`${name} is quiet for now`} body="follow them and you'll see their next visit in your feed." />
  );
}
