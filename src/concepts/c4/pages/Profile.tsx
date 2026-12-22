import { Plus, RotateCcw, UserCheck, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser, useCollections, useSocial, useSuggestedPeople, useTasteProfile, useUserReviews } from "../../../hooks/useSelectors";
import { fmtDate, plural, timeAgo } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { User } from "../../../types";
import { DabRule, DabTag, Dabs } from "../components/Dabs";
import { ConfirmDialog, btn } from "../components/Dialog";
import { useLightbox, type LightItem } from "../components/Lightbox";
import { Pile } from "../components/Pile";
import { to } from "../theme";
import NotFound from "./NotFound";

function FollowButton({ user }: { user: User }) {
  const { isFollowing, toggleFollow } = useStore();
  const { toast } = useToasts();
  const on = isFollowing(user.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        const now = toggleFollow(user.id);
        toast(now ? `you follow ${user.name}` : `you unfollowed ${user.name}`, { action: { label: "undo", onClick: () => toggleFollow(user.id) } });
      }}
      className={on ? btn.ghost : btn.primary}
    >
      {on ? <UserCheck size={16} aria-hidden /> : <UserPlus size={16} aria-hidden />}
      {on ? "following" : "follow"}
    </button>
  );
}

function Avatars({ users, label }: { users: User[]; label: string }) {
  const { meId } = useStore();
  if (!users.length) return null;
  return (
    <div>
      <p className="font-manrope text-[12px] font-semibold tracking-wide text-(--ink-2)">{label}</p>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {users.slice(0, 8).map((u) => (
          <li key={u.id}>
            <Link to={u.id === meId ? to.me() : to.person(u.id)} className="block rounded-full ring-2 ring-(--linen) hover:ring-(--violet)" title={u.name} aria-label={u.id === meId ? "you" : u.name}>
              <Img src={u.avatar} w={72} h={72} alt="" className="h-9 w-9 rounded-full object-cover" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProfileView({ userId }: { userId: string }) {
  const { meId, resetDemo } = useStore();
  const { toast } = useToasts();
  const user = getUser(userId);
  const isMe = user?.id === meId;
  const reviews = useUserReviews(user?.id);
  const collections = useCollections(user?.id);
  const social = useSocial(user?.id);
  const taste = useTasteProfile(user?.id);
  const suggested = useSuggestedPeople();
  const { open } = useLightbox();
  const [resetting, setResetting] = useState(false);

  // every photo they hung, each linked to its cafe
  const photos: LightItem[] = useMemo(() => reviews.flatMap((r) => r.photos.map((p) => ({ photo: p, cafeId: r.cafeId, userId: r.userId, note: `favourite: ${r.favoriteDrink}` }))), [reviews]);
  const wordsOnly = reviews.filter((r) => !r.photos.length);

  if (!user) return <NotFound what="person" />;

  return (
    <div className="pt-20 md:pt-24">
      <header className="mx-auto grid max-w-[1200px] gap-8 px-4 md:grid-cols-[220px_1fr] md:items-center md:gap-14 md:px-8">
        <div className="mx-auto w-40 md:w-full">
          {/* portrait in a frame, like the paintings */}
          <div className="bg-[#2d2a45] p-2">
            <Img src={user.avatar} w={440} h={520} alt={`portrait of ${isMe ? "you" : user.name}`} className="aspect-[11/13] w-full object-cover" />
          </div>
        </div>
        <div className="text-center md:text-left">
          <p className="flex items-center justify-center gap-2 font-manrope text-[12px] font-semibold tracking-[0.18em] text-(--violet) md:justify-start">
            <Dabs set="dusk" count={3} size={26} /> @{user.handle} · {user.city}
          </p>
          <h1 className="mt-2 font-paint text-[52px] leading-[0.95] font-medium italic md:text-[76px]">{isMe ? "your portfolio" : user.name}</h1>
          {/* the coffee identity line */}
          <p className="mt-3 font-paint text-[24px] italic text-(--ink)">
            usually orders <span className="text-(--violet)">{user.usualOrder}</span>
            {taste.atmosphere[0] && <> in rooms that are {taste.atmosphere[0][0]}</>}
          </p>
          <p className="mx-auto mt-3 max-w-xl font-manrope text-[15px] text-(--ink-2) md:mx-0">{user.bio}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-1.5 md:justify-start">
            {user.tasteTags.map((t) => (
              <DabTag key={t} label={t} />
            ))}
          </div>
          <dl className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 font-manrope md:justify-start">
            {[
              [reviews.length, reviews.length === 1 ? "note" : "notes"],
              [taste.cafesVisited, "cafes visited"],
              [social.followers.length, "followers"],
              [social.following.length, "following"],
            ].map(([n, l]) => (
              <div key={String(l)} className="flex items-baseline gap-1.5">
                <dt className="order-2 text-[12px] text-(--ink-2)">{l}</dt>
                <dd className="order-1 font-paint text-[30px] leading-none font-semibold italic">{n}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
            {isMe ? (
              <>
                <Link to={to.saved()} className={btn.primary}>
                  your saved cafes
                </Link>
                <button type="button" className={btn.ghost} onClick={() => setResetting(true)}>
                  <RotateCcw size={15} aria-hidden /> reset demo data
                </button>
              </>
            ) : (
              <FollowButton user={user} />
            )}
          </div>
          <p className="mt-3 font-manrope text-[12px] text-(--ink-2)">member since {fmtDate(user.joined)}</p>
        </div>
      </header>

      <div className="mx-auto mt-10 max-w-[1200px] px-4 md:px-8">
        <div className="flex flex-wrap gap-8 border-y border-(--ink)/10 py-5">
          <Avatars users={social.followers} label={`${plural(social.followers.length, "follower")}`} />
          <Avatars users={social.following} label="follows" />
          {taste.drinks.length > 0 && (
            <div>
              <p className="font-manrope text-[12px] font-semibold tracking-wide text-(--ink-2)">drinks they keep coming back to</p>
              <p className="mt-2 font-paint text-[20px] italic">{taste.drinks.map(([d]) => d).join(" · ")}</p>
            </div>
          )}
        </div>
      </div>

      <section className="mt-14" aria-labelledby="c4-pf-t">
        <div className="mx-auto max-w-[1200px] px-4 md:px-8">
          <h2 id="c4-pf-t" className="font-paint text-[38px] leading-none font-medium italic md:text-[48px]">
            {isMe ? "photos you hung" : "photos they hung"}
          </h2>
        </div>
        {photos.length === 0 ? (
          <div className="mx-auto mt-6 max-w-[1200px] px-4 md:px-8">
            <div className="border border-dashed border-(--ink)/25 px-6 py-12 text-center">
              <Dabs set="sun" count={5} size={44} className="mx-auto" />
              <p className="mt-3 font-paint text-[26px] italic">{isMe ? "your wall is waiting" : "no photos yet"}</p>
              <p className="mt-1 font-manrope text-[14px] text-(--ink-2)">{isMe ? "leave a note with a photo on any cafe and it hangs here." : "when they share photos, they'll hang here."}</p>
              {isMe && (
                <Link to={to.search()} className={`${btn.primary} mt-5`}>
                  <Plus size={15} aria-hidden /> find a cafe to write about
                </Link>
              )}
            </div>
          </div>
        ) : (
          <ul className="mx-auto mt-6 grid max-w-[1200px] grid-cols-3 gap-1.5 px-2 md:gap-3 md:px-8">
            {photos.map((p, i) => (
              <li key={`${p.cafeId}-${p.photo.id}-${i}`}>
                <button type="button" onClick={() => open(photos, i)} className="zoom tile relative block w-full overflow-hidden bg-(--linen-2)" aria-label={`view photo at ${getCafe(p.cafeId ?? "")?.name ?? "a cafe"}`}>
                  <Img src={p.photo.url} w={420} h={420} alt="" className="aspect-square w-full object-cover" />
                  <span className="tile-cap absolute inset-x-0 bottom-0 hidden bg-(--linen) px-2.5 py-1.5 text-left font-paint text-[16px] italic sm:block">{getCafe(p.cafeId ?? "")?.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {wordsOnly.length > 0 && (
          <div className="mx-auto mt-10 max-w-[1200px] px-4 md:px-8">
            <h3 className="font-manrope text-[12px] font-bold tracking-[0.18em] text-(--violet)">notes without photos</h3>
            <ul className="mt-3 grid gap-4 md:grid-cols-2">
              {wordsOnly.map((r) => {
                const c = getCafe(r.cafeId);
                return (
                  <li key={r.id} className="bg-(--linen-2) p-5">
                    <Link to={to.cafe(r.cafeId)} className="font-paint text-[22px] font-medium italic hover:text-(--violet)">
                      {c?.name}
                    </Link>
                    <p className="font-manrope text-[12px] text-(--ink-2)">
                      favourite: {r.favoriteDrink} · {timeAgo(r.createdAt)}
                    </p>
                    <p className="mt-2 line-clamp-3 font-manrope text-[14px] leading-relaxed">{r.text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      <section className="mx-auto mt-20 max-w-[1200px] px-4 md:px-8" aria-labelledby="c4-pc-t">
        <DabRule set="rose" className="mb-10" />
        <div className="flex flex-wrap items-end gap-4">
          <h2 id="c4-pc-t" className="font-paint text-[38px] leading-none font-medium italic md:text-[48px]">
            {isMe ? "your collections" : "their collections"}
          </h2>
          {isMe && (
            <Link to={to.saved() + "#c4-cols"} className={`${btn.text} ml-auto`}>
              manage collections
            </Link>
          )}
        </div>
        {collections.length === 0 ? (
          <p className="mt-4 font-manrope text-[14px] text-(--ink-2)">{isMe ? "no collections yet. start one from saved." : "no public collections yet."}</p>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {collections.map((c) => (
              <li key={c.id}>
                <Pile collection={c} showOwner={false} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {isMe && suggested.length > 0 && (
        <section className="mx-auto mt-20 max-w-[1200px] px-4 md:px-8" aria-labelledby="c4-sp-t">
          <h2 id="c4-sp-t" className="font-paint text-[32px] leading-none font-medium italic">
            people with a similar eye
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {suggested.map(({ user: u }) => (
              <li key={u.id} className="text-center">
                <Link to={to.person(u.id)} className="group block">
                  <Img src={u.avatar} w={200} h={200} alt="" className="mx-auto h-20 w-20 rounded-full object-cover ring-2 ring-transparent transition group-hover:ring-(--violet)" />
                  <span className="mt-2 block font-paint text-[18px] italic group-hover:text-(--violet)">{u.name}</span>
                  <span className="block font-manrope text-[11px] text-(--ink-2)">{u.usualOrder}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConfirmDialog
        open={resetting}
        onClose={() => setResetting(false)}
        title="reset the demo?"
        body="every save, note, collection and follow you made goes back to the starting data, in all five concepts."
        confirmLabel="reset"
        onConfirm={() => {
          resetDemo();
          setResetting(false);
          toast("the demo is back to its first hanging", { tone: "info" });
        }}
      />
    </div>
  );
}

export default function PersonPage() {
  const { userId = "" } = useParams();
  return <ProfileView userId={userId} />;
}
