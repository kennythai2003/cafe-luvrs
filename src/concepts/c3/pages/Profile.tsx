// profiles (yours at /me, others at /people/:id): coffee personality, badges, notes, lists, follows
import { useState } from "react";
import { Coffee, MapPin, RotateCcw } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getUser, useCollections, useSocial, useSuggestedPeople, useTasteProfile, useUserReviews } from "../../../hooks/useSelectors";
import { fmtDate } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { User } from "../../../types";
import { FollowButton } from "../components/FollowButton";
import { ConfirmDialog, Dialog } from "../components/overlay";
import { ReviewBubble } from "../components/ReviewBubble";
import { Avatar, Button, EmptyState, PageWrap, SectionHead, btnClass } from "../components/ui";
import { useSlappedStickers } from "../localState";
import { badgesFor, personaFor } from "../personality";
import { Sticker } from "../stickers";
import { FLAVOUR, STICKER_EDGE, cx, to } from "../theme";
import NotFound from "./NotFound";
import { FolderCard } from "./Saved";

export default function ProfilePage({ me }: { me?: boolean }) {
  const { userId } = useParams();
  const { meId } = useStore();
  const user = getUser(me ? meId : (userId ?? ""));
  if (!user) return <NotFound what="person" />;
  return <Profile key={user.id} user={user} isMe={user.id === meId} />;
}

function Profile({ user, isMe }: { user: User; isMe: boolean }) {
  const taste = useTasteProfile(user.id);
  const reviews = useUserReviews(user.id);
  const lists = useCollections(user.id);
  const social = useSocial(user.id);
  const suggested = useSuggestedPeople();
  const { total: stickerCount } = useSlappedStickers();
  const { resetDemo } = useStore();
  const { toast } = useToasts();
  const [confirmReset, setConfirmReset] = useState(false);
  const [people, setPeople] = useState<null | "followers" | "following">(null);
  const persona = personaFor(taste);
  const pf = FLAVOUR[persona.flavour];
  const badges = badgesFor(taste, { lists: lists.length, following: social.following.length, stickers: isMe ? stickerCount : undefined });
  const earned = badges.filter((b) => b.earned).length;
  const first = isMe ? "you" : user.name.split(" ")[0];

  return (
    <PageWrap className="space-y-14 md:space-y-16">
      <header className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-stretch">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center lg:flex-col lg:items-start">
          <div className="relative shrink-0">
            <Avatar user={user} size={132} ring="#2d1b12" className="border-4 border-white" />
            <span className="absolute -right-3 -bottom-2">
              <Sticker id={persona.sticker} size={56} tilt={14} />
            </span>
          </div>
          <div>
            <h1 className="font-play text-[40px] leading-none font-bold md:text-[52px]">{isMe ? "hi, it's you" : user.name}</h1>
            <p className="mt-1.5 text-[15px] font-bold opacity-60">
              @{user.handle} · <MapPin size={13} className="inline" aria-hidden /> {user.city} · luvr since {fmtDate(user.joined)}
            </p>
            <p className="mt-3 max-w-md text-[16.5px] leading-snug">{user.bio}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {!isMe && <FollowButton user={user} />}
              <button type="button" onClick={() => setPeople("followers")} className="squish rounded-full bg-white px-4 py-2.5 text-[14.5px] hover:shadow-[0_0_0_2px_#2d1b12]">
                <b className="font-play text-[17px]">{social.followers.length}</b> followers
              </button>
              <button type="button" onClick={() => setPeople("following")} className="squish rounded-full bg-white px-4 py-2.5 text-[14.5px] hover:shadow-[0_0_0_2px_#2d1b12]">
                <b className="font-play text-[17px]">{social.following.length}</b> following
              </button>
            </div>
          </div>
        </div>

        {/* the coffee personality card */}
        <section aria-labelledby="c3-persona" className={cx("relative overflow-hidden rounded-[32px] p-6 md:p-8", STICKER_EDGE)} style={{ backgroundColor: pf.ink, color: pf.ink === "#6f7cff" ? "#fff" : undefined }}>
          <Sticker id={persona.sticker} size={120} tilt={-12} className="float absolute -top-3 -right-3 opacity-95" />
          <p className="font-play text-[14px] font-semibold opacity-80">{isMe ? "your" : `${first}'s`} coffee personality</p>
          <h2 id="c3-persona" className="mt-1 max-w-[12ch] font-play text-[38px] leading-[0.95] font-bold md:text-[46px]">
            {persona.label}
          </h2>
          <p className="mt-3 max-w-sm text-[16px] leading-snug">
            {persona.blurb}
            {persona.vibe ? ` ${persona.vibe}.` : ""}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-[#2d1b12]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[14px] font-bold">
              <Coffee size={14} aria-hidden /> usually: {user.usualOrder}
            </span>
            {taste.coffeeTypes.slice(0, 3).map(([t]) => (
              <span key={t} className="rounded-full bg-white/70 px-3 py-1.5 text-[14px] font-bold">
                {t}
              </span>
            ))}
            {user.tasteTags.slice(0, 2).map((t) => (
              <span key={t} className="rounded-full bg-white/50 px-3 py-1.5 text-[14px] font-bold">
                #{t}
              </span>
            ))}
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-2 text-center text-[#2d1b12]">
            {[
              ["notes", taste.reviewCount],
              ["cafes visited", taste.cafesVisited],
              [isMe ? "saved" : "lists", isMe ? taste.savedCount : lists.length],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse rounded-2xl bg-white/85 px-2 py-3">
                <dt className="mt-1 text-[12px] font-extrabold opacity-60">{k}</dt>
                <dd className="font-play text-[26px] leading-none font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </header>

      <section aria-labelledby="c3-badges-h">
        <SectionHead id="c3-badges-h" title="badges" kicker={`${earned} of ${badges.length} collected`} sticker="sparkle" />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {badges.map((b, i) => (
            <li key={b.id} className={cx("wiggle-parent flex flex-col items-center rounded-3xl p-4 text-center", b.earned ? "bg-white shadow-[0_0_0_2px_#2d1b12]" : "border-2 border-dashed border-[#2d1b12]/20")}>
              <span className={cx(!b.earned && "opacity-30 grayscale")}>
                <Sticker id={b.sticker} size={58} tilt={b.earned ? (i % 2 ? 8 : -8) : 0} />
              </span>
              <p className="mt-2 font-play text-[15.5px] leading-tight font-semibold">{b.label}</p>
              <p className="mt-0.5 text-[12px] opacity-60">{b.earned ? "unlocked" : b.hint}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="c3-pnotes-h">
        <SectionHead id="c3-pnotes-h" title={isMe ? "your luvr notes" : `${first}'s luvr notes`} kicker={`${reviews.length} ${reviews.length === 1 ? "note" : "notes"}`} sticker="heart" />
        {reviews.length ? (
          <div className="grid gap-x-6 gap-y-12 pt-4 md:grid-cols-2">
            {reviews.map((r) => (
              <ReviewBubble key={r.id} review={r} show="cafe" />
            ))}
          </div>
        ) : (
          <EmptyState sticker="cup" title={isMe ? "no notes yet" : `${first} hasn't written any notes yet`} body={isMe ? "your first luv letter unlocks the “first sip” badge." : "maybe they're still sipping."}>
            {isMe && (
              <Link to={to("search")} className={btnClass("espresso")}>
                pick a cafe to write about
              </Link>
            )}
          </EmptyState>
        )}
      </section>

      <section aria-labelledby="c3-plists-h">
        <SectionHead
          id="c3-plists-h"
          title={isMe ? "your lists" : `${first}'s lists`}
          sticker="cat"
          action={
            isMe ? (
              <Link to={to("saved")} className={btnClass("ghost", { size: "sm" })}>
                manage in your stash
              </Link>
            ) : undefined
          }
        />
        {lists.length ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
            {lists.map((c) => (
              <li key={c.id}>
                <FolderCard c={c} readOnly />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState sticker="croissant" title="no public lists yet" body={isMe ? "lists you make in your stash show up here." : `${first} keeps their lists close for now.`} />
        )}
      </section>

      {isMe && (
        <>
          <section aria-labelledby="c3-sugg-h">
            <SectionHead id="c3-sugg-h" title="luvrs you might like" kicker="people with your kind of taste" sticker="sun" />
            {suggested.length ? (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {suggested.map(({ user: u, shared }) => (
                  <li key={u.id} className="flex items-center gap-3 rounded-3xl bg-white p-3 pr-4 shadow-[0_0_0_2px_rgba(45,27,18,0.08)]">
                    <Link to={to(`people/${u.id}`)} className="squish flex min-w-0 flex-1 items-center gap-3 rounded-2xl">
                      <Avatar user={u} size={52} ring="#2d1b12" />
                      <span className="min-w-0">
                        <span className="block truncate font-play text-[17px] font-semibold">{u.name}</span>
                        <span className="block truncate text-[13px] opacity-60">{shared.length ? `into ${shared.slice(0, 2).join(", ")}` : u.usualOrder}</span>
                      </span>
                    </Link>
                    <FollowButton user={u} size="sm" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[15px] opacity-70">you follow everyone already. what a social butterfly!</p>
            )}
          </section>

          <section aria-labelledby="c3-demo-h" className="rounded-3xl border-2 border-dashed border-[#2d1b12]/25 p-5">
            <h2 id="c3-demo-h" className="font-play text-[18px] font-bold">
              demo corner
            </h2>
            <p className="mt-1 text-[14.5px] opacity-70">everything you save, write or follow lives in this browser. stickers are local to this concept.</p>
            <Button tone="white" className="mt-3" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={15} aria-hidden /> reset demo data
            </Button>
          </section>
          <ConfirmDialog
            open={confirmReset}
            onClose={() => setConfirmReset(false)}
            onConfirm={() => {
              resetDemo();
              toast("fresh start! the demo is back to day one", { tone: "info" });
            }}
            title="reset the demo?"
            body="your saves, notes, lists and follows go back to the starting data (in every concept). stickers stay."
            confirmLabel="reset it"
          />
        </>
      )}

      <Dialog open={people !== null} onClose={() => setPeople(null)} title={people === "followers" ? `${isMe ? "your" : `${first}'s`} followers` : `${isMe ? "you follow" : `${first} follows`}`} sticker="cat">
        {(people === "followers" ? social.followers : social.following).length ? (
          <ul className="space-y-2 pt-1">
            {(people === "followers" ? social.followers : social.following).map((u) => (
              <li key={u.id} className="flex items-center gap-3 rounded-2xl bg-white p-2 pr-3">
                <Link to={to(u.id === "u-me" ? "me" : `people/${u.id}`)} onClick={() => setPeople(null)} className="squish flex min-w-0 flex-1 items-center gap-3 rounded-xl">
                  <Avatar user={u} size={42} ring="#2d1b12" />
                  <span className="truncate font-play text-[16px] font-semibold">{u.id === "u-me" ? "you" : u.name}</span>
                </Link>
                {u.id !== "u-me" && <FollowButton user={u} size="sm" />}
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center opacity-70">nobody here yet</p>
        )}
      </Dialog>
    </PageWrap>
  );
}
