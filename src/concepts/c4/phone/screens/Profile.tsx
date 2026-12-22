// a portfolio: framed portrait, name, coffee identity, follow, stats (followers / following open a
// sheet), a three-column grid of the photos they hung, and a shelf of their collections.
// "me" is the same screen as a tab, with your saved shortcut, suggestions and a reset for the demo.
import { RotateCcw, UserCheck, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppBar, BottomSpacer, Screen, useHideTabBar } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { getCafe, getUser, useCollections, useSocial, useSuggestedPeople, useTasteProfile, useUserReviews } from "../../../../hooks/useSelectors";
import { fmtDate, plural, timeAgo } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import type { User } from "../../../../types";
import { Sheet } from "../../../../components/app";
import { DabTag, Dabs } from "../../components/Dabs";
import type { LightItem } from "../../components/Lightbox";
import { PileArt } from "../../components/Pile";
import { base, to } from "../../theme";
import { useViewer } from "../Viewer";
import { Avatar, ConfirmSheet, EmptyFrame, SectionHead, SheetTitle, cx, pb } from "../ui";
import NotFoundScreen from "./NotFound";

function useFollow() {
  const { isFollowing, toggleFollow } = useStore();
  const { toast } = useToasts();
  return {
    isFollowing,
    toggle: (u: User) => {
      const now = toggleFollow(u.id);
      toast(now ? `you follow ${u.name}` : `you unfollowed ${u.name}`, { action: { label: "undo", onClick: () => toggleFollow(u.id) } });
    },
  };
}

function FollowButton({ user, small = false }: { user: User; small?: boolean }) {
  const { isFollowing, toggle } = useFollow();
  const on = isFollowing(user.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={small ? `${on ? "unfollow" : "follow"} ${user.name}` : undefined}
      onClick={() => toggle(user)}
      className={cx(on ? pb.ghost : pb.primary, small ? "h-11! shrink-0 px-4! text-[13px]!" : "w-full")}
    >
      {on ? <UserCheck size={small ? 15 : 17} aria-hidden /> : <UserPlus size={small ? 15 : 17} aria-hidden />}
      {on ? "following" : "follow"}
    </button>
  );
}

function PeopleSheet({ open, onClose, title, people }: { open: boolean; onClose: () => void; title: string; people: User[] }) {
  const { meId } = useStore();
  return (
    <Sheet open={open} onClose={onClose} title={title} header={<SheetTitle title={title} kicker={plural(people.length, "person", "people")} />}>
      {people.length === 0 ? (
        <p className="px-5 pb-8 text-[14px] text-(--ink-2)">no one here yet.</p>
      ) : (
        <ul className="px-2 pb-[calc(12px+var(--app-safe-bottom))]">
          {people.map((u) => (
            <li key={u.id} className="flex items-center gap-2 pr-2">
              <Link to={u.id === meId ? to.me() : to.person(u.id)} onClick={onClose} className="app-pressable flex min-h-[60px] min-w-0 flex-1 items-center gap-3 rounded-xl px-3">
                <Avatar src={u.avatar} size={42} />
                <span className="min-w-0">
                  <span className="block truncate font-paint text-[19px] leading-tight font-semibold italic">{u.id === meId ? "you" : u.name}</span>
                  <span className="block truncate text-[12px] text-(--ink-2)">usually {u.usualOrder}</span>
                </span>
              </Link>
              {u.id !== meId && <FollowButton user={u} small />}
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

function ProfileBody({ user }: { user: User }) {
  const { meId, resetDemo } = useStore();
  const { toast } = useToasts();
  const isMe = user.id === meId;
  const reviews = useUserReviews(user.id);
  const collections = useCollections(user.id);
  const social = useSocial(user.id);
  const taste = useTasteProfile(user.id);
  const suggested = useSuggestedPeople();
  const { open } = useViewer();
  const [people, setPeople] = useState<"followers" | "following" | null>(null);
  const [resetting, setResetting] = useState(false);

  const photos: LightItem[] = useMemo(() => reviews.flatMap((r) => r.photos.map((p) => ({ photo: p, cafeId: r.cafeId, userId: r.userId, note: `favourite: ${r.favoriteDrink}` }))), [reviews]);
  const wordsOnly = reviews.filter((r) => !r.photos.length);
  // "me" already has the large title as its h1
  const Name = isMe ? "h2" : "h1";

  const stats: Array<{ n: number; label: string; onClick?: () => void }> = [
    { n: reviews.length, label: reviews.length === 1 ? "visit" : "visits" },
    { n: taste.cafesVisited, label: "cafes" },
    { n: social.followers.length, label: "followers", onClick: () => setPeople("followers") },
    { n: social.following.length, label: "following", onClick: () => setPeople("following") },
  ];

  return (
    <>
      <header className="px-5 pt-2">
        <div className="flex items-center gap-4">
          {/* the portrait hangs in a frame, like the paintings */}
          <div className="shrink-0 rounded-[4px] bg-[#2d2a45] p-1.5">
            <Img src={user.avatar} w={200} h={236} alt={`portrait of ${isMe ? "you" : user.name}`} className="h-[106px] w-[90px] object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-[11px] font-bold tracking-[0.14em] text-(--violet)">
              <Dabs set="dusk" count={3} size={20} /> @{user.handle}
            </p>
            <Name className="mt-1 font-paint text-[34px] leading-[0.95] font-medium italic">{isMe ? "you" : user.name}</Name>
            <p className="mt-1 text-[12.5px] text-(--ink-2)">
              {user.city} · since {fmtDate(user.joined).replace(/ \d+,/, "")}
            </p>
          </div>
        </div>
        {/* the coffee identity line */}
        <p className="mt-4 font-paint text-[21px] leading-snug italic">
          usually orders <span className="font-semibold text-(--violet)">{user.usualOrder}</span>
          {taste.atmosphere[0] && <> in rooms that are {taste.atmosphere[0][0]}</>}
        </p>
        <p className="mt-1.5 text-[14px] leading-relaxed text-(--ink-2)">{user.bio}</p>

        <ul aria-label="stats" className="mt-4 grid grid-cols-4 overflow-hidden rounded-2xl bg-(--linen-2)/80">
          {stats.map((s) => {
            const inner = (
              <>
                <span className="font-paint text-[26px] leading-none font-semibold italic">{s.n}</span>
                <span className="mt-1 text-[11px] text-(--ink-2)">{s.label}</span>
              </>
            );
            return (
              <li key={s.label} className="flex">
                {s.onClick ? (
                  <button type="button" onClick={s.onClick} className="app-pressable flex min-h-[60px] w-full flex-col items-center justify-center" aria-label={`${s.n} ${s.label}, see the list`}>
                    {inner}
                  </button>
                ) : (
                  <div className="flex min-h-[60px] w-full flex-col items-center justify-center">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-3.5">
          {isMe ? (
            <div className="grid grid-cols-2 gap-2">
              <Link to={to.saved()} className={pb.primary}>
                your saved
              </Link>
              <button type="button" className={pb.ghost} onClick={() => setResetting(true)}>
                <RotateCcw size={15} aria-hidden /> reset demo
              </button>
            </div>
          ) : (
            <FollowButton user={user} />
          )}
        </div>
        {user.tasteTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {user.tasteTags.map((t) => (
              <DabTag key={t} label={t} />
            ))}
          </div>
        )}
      </header>

      <section className="mt-8" aria-labelledby="c4p-pf">
        <SectionHead id="c4p-pf" title={isMe ? "photos you hung" : "photos they hung"} kicker={plural(photos.length, "print")} />
        {photos.length === 0 ? (
          <EmptyFrame title={isMe ? "your wall is waiting" : "no photos yet"} body={isMe ? "share a visit with a photo and it hangs here." : "when they share photos, they'll hang here."} set="sun">
            {isMe && (
              <Link to={to.search()} className={pb.primary}>
                find a cafe to share
              </Link>
            )}
          </EmptyFrame>
        ) : (
          <ul className="mt-3 grid grid-cols-3 gap-0.5">
            {photos.map((p, i) => (
              <li key={`${p.cafeId}-${p.photo.id}-${i}`}>
                <button type="button" onClick={() => open(photos, i)} className="p-photo p-press relative block w-full overflow-hidden bg-(--linen-2)" aria-label={`view photo at ${getCafe(p.cafeId ?? "")?.name ?? "a cafe"}`}>
                  <Img src={p.photo.url} w={260} h={260} alt="" className="aspect-square w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {wordsOnly.length > 0 && (
          <div className="mt-6 px-4">
            <p className="px-1 pb-2 text-[11px] font-bold tracking-[0.16em] text-(--ink-2)">visits without photos</p>
            <ul className="space-y-2">
              {wordsOnly.map((r) => (
                <li key={r.id}>
                  <Link to={to.cafe(r.cafeId)} className="app-pressable block rounded-2xl bg-(--linen-2)/80 px-4 py-3">
                    <span className="block font-paint text-[21px] leading-tight font-semibold italic">{getCafe(r.cafeId)?.name}</span>
                    <span className="block text-[12px] text-(--ink-2)">
                      favourite: {r.favoriteDrink} · {timeAgo(r.createdAt)}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-[14px] leading-relaxed">{r.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="mt-9" aria-labelledby="c4p-pc">
        <SectionHead
          id="c4p-pc"
          title={isMe ? "your collections" : "their collections"}
          kicker={plural(collections.length, "pile")}
          set="rose"
          action={
            isMe ? (
              <Link to={`${to.saved()}?tab=collections`} className="inline-flex h-11 items-center text-[13px] font-semibold text-(--violet)">
                manage
              </Link>
            ) : undefined
          }
        />
        {collections.length === 0 ? (
          <p className="px-5 pt-3 text-[14px] text-(--ink-2)">{isMe ? "no collections yet. start one from saved." : "no public collections yet."}</p>
        ) : (
          <ul className="app-shelf mt-3 pb-1">
            {collections.map((c) => (
              <li key={c.id} className="w-[150px]">
                <Link to={to.collection(c.id)} className="p-press block">
                  <PileArt collection={c} />
                  <span className="block truncate px-1 text-center font-paint text-[18px] leading-tight font-semibold italic">{c.name}</span>
                  <span className="block text-center text-[11px] text-(--ink-2)">{plural(c.cafeIds.length, "cafe")}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {isMe && suggested.length > 0 && (
        <section className="mt-9" aria-labelledby="c4p-sp">
          <SectionHead id="c4p-sp" title="a similar eye" kicker="people you might like" set="leaf" />
          <ul className="app-shelf mt-3 pb-1">
            {suggested.map(({ user: u }) => (
              <li key={u.id} className="w-[132px] rounded-2xl bg-(--linen-2)/80 p-3 text-center">
                <Link to={to.person(u.id)} className="p-press block">
                  <Avatar src={u.avatar} size={64} className="mx-auto" />
                  <span className="mt-2 block truncate font-paint text-[18px] leading-tight font-semibold italic">{u.name}</span>
                  <span className="block truncate text-[11px] text-(--ink-2)">{u.usualOrder}</span>
                </Link>
                <div className="mt-2">
                  <FollowButton user={u} small />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {isMe && <p className="px-6 pt-8 text-center text-[12px] text-(--ink-2)">a demo: everything you do stays in this browser. paintings are code-drawn in broken colour by anidoodle; photographs from unsplash.</p>}

      <BottomSpacer />

      <PeopleSheet open={people === "followers"} onClose={() => setPeople(null)} title="followers" people={social.followers} />
      <PeopleSheet open={people === "following"} onClose={() => setPeople(null)} title="following" people={social.following} />
      <ConfirmSheet
        open={resetting}
        onClose={() => setResetting(false)}
        title="reset the demo?"
        body="every save, visit, collection and follow you made goes back to the starting data, in all five concepts."
        confirmLabel="reset everything"
        onConfirm={() => {
          resetDemo();
          setResetting(false);
          toast("the demo is back to its first hanging", { tone: "info" });
        }}
      />
    </>
  );
}

/** "me" (a tab) and other people (a pushed detail screen) */
export default function ProfileScreen({ userId }: { userId: string }) {
  const { meId } = useStore();
  const user = getUser(userId);
  const isMe = userId === meId;
  useHideTabBar(!isMe);
  if (!user) return <NotFoundScreen what="person" />;
  return (
    <Screen>
      {isMe ? <AppBar title="your portfolio" large /> : <AppBar title={user.name} back={base} />}
      <ProfileBody key={user.id} user={user} />
    </Screen>
  );
}

export function PersonScreen() {
  const { userId = "" } = useParams();
  return <ProfileScreen userId={userId} />;
}
