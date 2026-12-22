// the phone's list rows: cafes, list tiles, reviews, feed items and people.
import { Bookmark, ChevronRight, Lock, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../components/Img";
import { getCafe, getUser } from "../../hooks/useSelectors";
import { plural, priceLabel, timeAgo } from "../../lib/format";
import { useStore } from "../../store/AppStore";
import { useToasts } from "../../store/Toasts";
import type { ActivityItem, Cafe, Review, User } from "../../types";
import { useSaveToggle } from "../components/useSaveToggle";
import { Avatar, OpenState, RatingChip } from "../components/ui";
import { cafeHref, to, userHref } from "../theme";
import { cx, pbtn } from "./theme";

// ---------------------------------------------------------------- cafe row
/**
 * The core row: optional rank number (serif, muted) or thumbnail, serif name, one meta line, one
 * reason line. The hairline sits under the text column, ios style. Trailing actions sit beside the
 * link (never inside it), on the same hairline.
 */
export function CafeListRow({ cafe, rank, why, thumb = true, trailing, chevron = !trailing }: { cafe: Cafe; rank?: number; why?: ReactNode; thumb?: boolean; trailing?: ReactNode; chevron?: boolean }) {
  return (
    <li className="flex items-stretch">
      <Link to={cafeHref(cafe)} className="app-pressable flex min-w-0 flex-1 items-center gap-3.5 pl-5">
        {rank !== undefined && (
          <span className="w-6 shrink-0 text-center font-journal text-[22px] leading-none tabular-nums text-(--faint)" aria-label={`number ${rank}`}>
            {rank}
          </span>
        )}
        {thumb && (
          <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-(--paper-lo)">
            <Img src={cafe.photos[0].url} w={128} h={128} alt="" className="h-full w-full object-cover" placeholder="var(--paper-lo)" />
          </span>
        )}
        <span className={cx("lvp-sep flex min-w-0 flex-1 items-center gap-2 self-stretch border-b border-(--rule) py-3.5", !trailing && "pr-4")}>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-journal text-[18px] leading-[1.1] tracking-[-0.01em]">{cafe.name}</span>
            <span className="mt-1 flex items-center gap-1.5 truncate text-[13px] text-(--muted)">
              <span className="truncate">{cafe.neighborhood}</span>
              <span aria-hidden>·</span>
              {cafe.price && (
                <>
                  <span aria-label={`price ${cafe.price} of 3`}>{priceLabel(cafe.price)}</span>
                  <span aria-hidden>·</span>
                </>
              )}
              <OpenState cafe={cafe} className="truncate" />
            </span>
            {why && <span className="mt-0.5 block truncate font-journal text-[14px] italic text-(--muted)">{why}</span>}
          </span>
          {chevron && <ChevronRight size={18} strokeWidth={2} className="shrink-0 text-(--rule-2)" aria-hidden />}
        </span>
      </Link>
      {trailing && <span className="lvp-sep flex shrink-0 items-center border-b border-(--rule) pr-2">{trailing}</span>}
    </li>
  );
}

/** bookmark toggle for rows: 44px target, fills when saved, toast + undo */
export function SaveIconButton({ cafe }: { cafe: Cafe }) {
  const { isSaved } = useStore();
  const toggle = useSaveToggle();
  const on = isSaved(cafe.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `remove ${cafe.name} from wishlist` : `save ${cafe.name} to wishlist`}
      onClick={() => toggle(cafe)}
      className={cx("lvp-press grid h-11 w-11 place-items-center rounded-full", on ? "text-(--ink)" : "text-(--faint)")}
    >
      <Bookmark key={String(on)} size={20} strokeWidth={1.75} className={on ? "lvp-pop fill-current" : ""} aria-hidden />
    </button>
  );
}

// ---------------------------------------------------------------- list tiles
/** a square list tile: quiet photo mosaic, serif name, count */
export function ListTileP({ href, name, cafes, isPrivate, sub }: { href: string; name: string; cafes: Cafe[]; isPrivate?: boolean; sub?: string }) {
  const photos = cafes.slice(0, 4).map((c) => c.photos[0]);
  return (
    <Link to={href} className="lvp-press block">
      <span className="grid aspect-square grid-cols-2 grid-rows-2 gap-[2px] overflow-hidden rounded-2xl bg-(--paper-lo)">
        {photos.length === 0 && <span className="col-span-2 row-span-2 grid place-items-center font-journal text-[17px] italic text-(--faint)">empty</span>}
        {photos.length > 0 && photos.length < 4 && <Img src={photos[0].url} w={320} h={320} alt="" className="col-span-2 row-span-2 h-full w-full object-cover" placeholder="var(--paper-lo)" />}
        {photos.length === 4 && photos.map((p, i) => <Img key={i} src={p.url} w={160} h={160} alt="" className="h-full w-full object-cover" placeholder="var(--paper-lo)" />)}
      </span>
      <span className="mt-2.5 flex items-center gap-1.5 font-journal text-[17px] leading-tight">
        <span className="truncate">{name}</span>
        {isPrivate && <Lock size={12} strokeWidth={2} className="shrink-0 text-(--faint)" aria-label="private" />}
      </span>
      <span className="block truncate text-[13px] text-(--muted)">{sub ?? plural(cafes.length, "cafe")}</span>
    </Link>
  );
}

/** the dashed "new list" tile that sits at the end of grids and shelves */
export function NewListTile({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="lvp-press block w-full text-left">
      <span className="grid aspect-square place-items-center rounded-2xl border border-dashed border-(--rule-2) bg-white/40 text-(--muted) active:bg-(--paper-lo)">
        <span className="flex flex-col items-center gap-2 text-[14px]">
          <Plus size={22} strokeWidth={1.5} aria-hidden /> new list
        </span>
      </span>
      <span className="mt-2.5 block font-journal text-[17px] leading-tight text-transparent" aria-hidden>
        .
      </span>
    </button>
  );
}

export const cafesOf = (ids: string[]) => ids.map((id) => getCafe(id)!).filter(Boolean);

// ---------------------------------------------------------------- reviews
/** a minimal review row. `context="user"` leads with the cafe instead of the author (profiles) */
export function ReviewItem({ review, context = "cafe" }: { review: Review; context?: "cafe" | "user" }) {
  const { meId } = useStore();
  const user = getUser(review.userId)!;
  const cafe = getCafe(review.cafeId)!;
  const mine = review.userId === meId;
  return (
    <article className="border-b border-(--rule) px-5 py-5 last:border-b-0">
      <header className="flex items-center gap-3">
        {context === "cafe" ? (
          <Link to={userHref(user.id, meId)} className="lvp-press flex min-h-11 min-w-0 flex-1 items-center gap-3">
            <Avatar user={user} size={36} />
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold">{mine ? "you" : user.name}</span>
              <span className="block text-[12px] text-(--muted)">
                {timeAgo(review.createdAt)}
                {review.updatedAt && " · edited"}
              </span>
            </span>
          </Link>
        ) : (
          <Link to={cafeHref(cafe)} className="lvp-press flex min-h-11 min-w-0 flex-1 items-center gap-3">
            <Img src={cafe.photos[0].url} w={88} h={88} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" placeholder="var(--paper-lo)" />
            <span className="min-w-0">
              <span className="block truncate font-journal text-[17px] leading-tight">{cafe.name}</span>
              <span className="block text-[12px] text-(--muted)">
                {cafe.neighborhood} · {timeAgo(review.createdAt)}
              </span>
            </span>
          </Link>
        )}
        {review.rating && <RatingChip value={review.rating} />}
        {mine && (
          <Link to={to(`cafe/${review.cafeId}/review`)} className={cx(pbtn.small, "bg-(--paper-lo) text-(--ink)")}>
            edit
          </Link>
        )}
      </header>
      <p className="mt-3 font-journal text-[20px] italic leading-[1.1]">{review.favoriteDrink}</p>
      <p className="mt-1.5 text-[15px] leading-[1.6] text-(--ink-2)">{review.text}</p>
      {(review.atmosphereNote || review.recommendation) && (
        <dl className="mt-2 space-y-1 text-[13px] text-(--muted)">
          {review.atmosphereNote && (
            <div className="flex gap-2">
              <dt className="shrink-0 text-(--faint)">the room</dt>
              <dd>{review.atmosphereNote}</dd>
            </div>
          )}
          {review.recommendation && (
            <div className="flex gap-2">
              <dt className="shrink-0 text-(--faint)">tip</dt>
              <dd>{review.recommendation}</dd>
            </div>
          )}
        </dl>
      )}
      {review.photos.length > 0 && (
        <ul className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5" aria-label="review photos">
          {review.photos.map((p) => (
            <li key={p.id} className="shrink-0">
              <Img src={p.url} w={200} h={200} alt={p.alt} className="h-24 w-24 rounded-xl object-cover" placeholder="var(--paper-lo)" />
            </li>
          ))}
        </ul>
      )}
      {review.vibes.length > 0 && <p className="mt-3 text-[12px] text-(--muted)">{review.vibes.join("  /  ")}</p>}
    </article>
  );
}

// ---------------------------------------------------------------- feed
/** one compact line of activity from people you follow */
export function FeedRow({ item }: { item: ActivityItem }) {
  const u = getUser(item.userId)!;
  let href = "";
  let line: ReactNode = null;
  if (item.kind === "review") {
    const c = getCafe(item.cafeId)!;
    href = cafeHref(c);
    line = (
      <>
        <span className="font-journal text-[15px] italic text-(--ink)">{item.review.favoriteDrink}</span> at {c.name}
      </>
    );
  } else if (item.kind === "save") {
    const c = getCafe(item.cafeId)!;
    href = cafeHref(c);
    line = <>saved {c.name}</>;
  } else {
    href = to(`collections/${item.collection.id}`);
    line = (
      <>
        made a list, <span className="font-journal text-[15px] italic text-(--ink)">{item.collection.name}</span>
      </>
    );
  }
  return (
    <li>
      <Link to={href} className="app-pressable flex items-center gap-3 pl-5">
        <Avatar user={u} size={36} />
        <span className="lvp-sep flex min-w-0 flex-1 items-center gap-2 border-b border-(--rule) py-3 pr-4">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px]">
              <span className="font-semibold">{u.name}</span> <span className="text-(--faint)">· {timeAgo(item.at)}</span>
            </span>
            <span className="block truncate text-[14px] leading-snug text-(--muted)">{line}</span>
          </span>
          <ChevronRight size={18} strokeWidth={2} className="shrink-0 text-(--rule-2)" aria-hidden />
        </span>
      </Link>
    </li>
  );
}

// ---------------------------------------------------------------- people
/** follow / following: tapping "following" unfollows, with a toast and undo (no hover-only labels) */
export function FollowButton({ user, size = "md" }: { user: User; size?: "sm" | "md" }) {
  const { isFollowing, toggleFollow } = useStore();
  const { toast } = useToasts();
  const on = isFollowing(user.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `following ${user.name}, tap to unfollow` : `follow ${user.name}`}
      onClick={() => {
        const now = toggleFollow(user.id);
        toast(now ? `following ${user.name}` : `unfollowed ${user.name}`, { action: { label: "undo", onClick: () => toggleFollow(user.id) } });
      }}
      className={cx(
        size === "sm" ? pbtn.small : "lvp-press inline-flex h-11 items-center justify-center rounded-full px-5 text-[15px] font-semibold",
        "min-w-[96px]",
        on ? "border border-(--rule) bg-(--paper-hi) text-(--ink)" : "bg-(--ink) text-(--paper-hi)",
      )}
    >
      {on ? "following" : "follow"}
    </button>
  );
}

export function PersonRow({ user, onNavigate, trailing }: { user: User; onNavigate?: () => void; trailing?: ReactNode }) {
  const { meId } = useStore();
  return (
    <li className="flex items-center gap-3 pl-5">
      <Link to={userHref(user.id, meId)} onClick={onNavigate} className="app-pressable flex min-w-0 flex-1 items-center gap-3 py-2.5">
        <Avatar user={user} size={44} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{user.id === meId ? "you" : user.name}</span>
          <span className="block truncate text-[13px] text-(--muted)">
            usually <span className="font-journal text-[16px] italic text-(--ink)">{user.usualOrder}</span>
          </span>
        </span>
      </Link>
      <span className="pr-4">{trailing ?? (user.id !== meId && <FollowButton user={user} size="sm" />)}</span>
    </li>
  );
}
