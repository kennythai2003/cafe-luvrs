import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { useCafeSummary } from "../../../hooks/useSelectors";
import { openState, priceLabel } from "../../../lib/format";
import type { Cafe, User } from "../../../types";
import { cx, firstName, to } from "../theme";
import { AvatarStack, SaveButton } from "./ui";

/** friends who reviewed or saved a cafe, without duplicates */
export function useCafeFriends(cafeId: string): User[] {
  const s = useCafeSummary(cafeId);
  const seen = new Set<string>();
  return [...s.friendReviewers, ...s.friendSavers].filter((u) => (seen.has(u.id) ? false : (seen.add(u.id), true)));
}

/** a result row: the place on the left, your people on the right */
export function CafeRow({ cafe, extra, className }: { cafe: Cafe; extra?: React.ReactNode; className?: string }) {
  const friends = useCafeFriends(cafe.id);
  const os = openState(cafe);
  return (
    <article className={cx("group relative flex items-center gap-3 rounded-2xl border border-(--line) bg-(--s1) p-2.5 pr-2 transition-colors duration-150 hover:border-(--line-2) hover:bg-[#1a1e26] sm:gap-4 sm:p-3", className)}>
      <Img src={cafe.photos[0].url} w={200} h={200} alt={cafe.photos[0].alt} placeholder="#1e222b" className="h-[76px] w-[76px] shrink-0 rounded-xl object-cover sm:h-[88px] sm:w-[88px]" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15.5px] font-bold tracking-tight">
          {/* the whole row is clickable via this link's ::after */}
          <Link to={to(`cafe/${cafe.id}`)} className="rounded after:absolute after:inset-0 after:rounded-2xl after:content-[''] group-hover:text-(--ember)">
            {cafe.name}
          </Link>
        </h3>
        <p className="truncate text-[13px] text-(--mute)">
          {cafe.neighborhood} · {cafe.city} · <span className="font-mono">{priceLabel(cafe.price)}</span>
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px]">
          <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", os.open ? "bg-(--mint)" : "bg-(--line-2)")} />
          <span className={os.open ? "text-(--mint)" : "text-(--mute)"}>{os.label}</span>
        </p>
        {friends.length > 0 ? (
          <p className="mt-1.5 flex items-center gap-2 text-[12.5px] text-(--mute)">
            <AvatarStack users={friends} size={20} max={3} />
            <span className="truncate">
              <span className="text-(--peri)">{friends.slice(0, 2).map((u) => firstName(u.name)).join(" & ")}</span>
              {friends.length > 2 ? ` +${friends.length - 2}` : ""} {friends.length === 1 ? "loves it" : "love it"}
            </span>
          </p>
        ) : (
          <p className="mt-1.5 truncate text-[12.5px] text-(--mute)">{cafe.tags.slice(0, 3).join(" · ")}</p>
        )}
        {extra}
      </div>
      <SaveButton cafeId={cafe.id} className="relative z-10" />
    </article>
  );
}

export function CafeRowSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-(--line) bg-(--s1) p-3" aria-hidden>
      <div className="skeleton h-[76px] w-[76px] shrink-0 rounded-xl sm:h-[88px] sm:w-[88px]" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-2/5 rounded" />
        <div className="skeleton h-3 w-3/5 rounded" />
        <div className="skeleton h-3 w-1/4 rounded" />
      </div>
    </div>
  );
}
