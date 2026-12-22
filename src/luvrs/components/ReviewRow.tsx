import { Link } from "react-router-dom";
import { Img } from "../../components/Img";
import { getCafe, getUser } from "../../hooks/useSelectors";
import { timeAgo } from "../../lib/format";
import { useStore } from "../../store/AppStore";
import type { Review } from "../../types";
import { btn, cafeHref, link, to, userHref } from "../theme";
import { Avatar, RatingChip } from "./ui";

// a minimal review row: who, the drink in serif italic, the words, photos, an optional x/5 chip.
// `context="user"` swaps the author line for the cafe (used on profiles).
export function ReviewRow({ review, context = "cafe" }: { review: Review; context?: "cafe" | "user" }) {
  const { meId } = useStore();
  const user = getUser(review.userId)!;
  const cafe = getCafe(review.cafeId)!;
  const mine = review.userId === meId;
  return (
    <article className="grid grid-cols-12 gap-x-6 gap-y-3 border-b border-(--rule) py-7">
      <header className="col-span-12 flex items-center gap-3 md:col-span-3 md:items-start">
        {context === "cafe" ? (
          <>
            <Avatar user={user} size={36} />
            <div className="min-w-0">
              <Link to={userHref(user.id, meId)} className={`block truncate text-[14px] font-medium ${link}`}>
                {mine ? "you" : user.name}
              </Link>
              <p className="text-[12px] text-(--muted)">
                {timeAgo(review.createdAt)}
                {review.updatedAt && " · edited"}
              </p>
            </div>
          </>
        ) : (
          <>
            <Img src={cafe.photos[0].url} w={88} h={88} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" placeholder="var(--paper-lo)" />
            <div className="min-w-0">
              <Link to={cafeHref(cafe)} className={`block truncate font-journal text-[16px] leading-tight ${link}`}>
                {cafe.name}
              </Link>
              <p className="text-[12px] text-(--muted)">
                {cafe.neighborhood} · {timeAgo(review.createdAt)}
              </p>
            </div>
          </>
        )}
      </header>
      <div className="col-span-12 md:col-span-9">
        <div className="flex items-start justify-between gap-4">
          <p className="font-journal text-[22px] italic leading-[1.1] md:text-[24px]">{review.favoriteDrink}</p>
          <div className="flex shrink-0 items-center gap-2 pt-1.5">
            {review.rating && <RatingChip value={review.rating} />}
            {mine && (
              <Link to={to(`cafe/${review.cafeId}/review`)} className={`${btn.quiet} h-7! px-2.5! text-[12px]!`}>
                edit
              </Link>
            )}
          </div>
        </div>
        <p className="mt-2 max-w-[68ch] font-journal text-[17px] leading-[1.65] text-(--ink-2)">{review.text}</p>
        {(review.atmosphereNote || review.recommendation) && (
          <dl className="mt-3 grid max-w-[68ch] gap-1 text-[13px] text-(--muted)">
            {review.atmosphereNote && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-hand text-[19px] leading-none text-(--seal)">the room</dt>
                <dd>{review.atmosphereNote}</dd>
              </div>
            )}
            {review.recommendation && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-hand text-[19px] leading-none text-(--seal)">tip</dt>
                <dd>{review.recommendation}</dd>
              </div>
            )}
          </dl>
        )}
        {review.photos.length > 0 && (
          <ul className="mt-4 flex gap-2" aria-label="review photos">
            {review.photos.map((p) => (
              <li key={p.id}>
                <Img src={p.url} w={240} h={240} alt={p.alt} className="h-20 w-20 rounded-xl object-cover md:h-28 md:w-28" placeholder="var(--paper-lo)" />
              </li>
            ))}
          </ul>
        )}
        {review.vibes.length > 0 && (
          <p className="mt-4 text-[12px] text-(--muted)">
            {review.vibes.map((v, k) => (
              <span key={v}>
                {k > 0 && <span className="mx-1.5 text-(--rule-2)">/</span>}
                {v}
              </span>
            ))}
          </p>
        )}
      </div>
    </article>
  );
}
