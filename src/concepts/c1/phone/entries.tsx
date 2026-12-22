// a journal entry (review) laid out for one thumb: who or where, the drink by hand, the text,
// photos on a little shelf, vibe stamps, and an edit button on your own.
import { Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import { timeAgo } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import type { Review } from "../../../types";
import { Avatar, InkDots, Stamp } from "../components/ui";
import { to } from "../theme";
import { pbtn } from "./ui";

const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-us", { month: "short", day: "numeric" }).toLowerCase();

export function EntryItem({ review, show = "author" }: { review: Review; show?: "author" | "cafe" }) {
  const { meId } = useStore();
  const author = getUser(review.userId);
  const cafe = getCafe(review.cafeId);
  if (!author || !cafe) return null;
  const mine = review.userId === meId;
  return (
    <article className="border-b border-(--rule) py-5">
      <header className="flex items-center gap-3 px-5">
        {show === "author" ? (
          <Link to={to.person(author.id)} className="-my-1 flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg active:opacity-70">
            <Avatar user={author} size={38} />
            <span className="min-w-0">
              <span className="block truncate font-journal text-[16px] text-(--ink)">{mine ? "you" : author.name}</span>
              <span className="block truncate font-hand text-[18px] leading-none text-(--muted)">usually {author.usualOrder}</span>
            </span>
          </Link>
        ) : (
          <Link to={to.cafe(cafe.id)} className="-my-1 flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg active:opacity-70">
            <Img src={cafe.photos[0].url} w={100} h={100} alt="" className="cj-photo h-10 w-10 shrink-0 rounded-[4px] object-cover" />
            <span className="min-w-0">
              <span className="block truncate font-journal text-[16px] text-(--ink)">{cafe.name}</span>
              <span className="block truncate text-[13px] text-(--faint)">{cafe.neighborhood}</span>
            </span>
          </Link>
        )}
        <time dateTime={review.createdAt} className="shrink-0 font-hand text-[21px] leading-none text-(--seal)">
          {shortDate(review.createdAt)}
        </time>
      </header>

      <div className="px-5">
        <div className="mt-3 flex items-baseline gap-3">
          <p className="min-w-0 flex-1 font-hand text-[25px] leading-tight text-(--ink-2)">
            <span className="text-(--muted)">drank </span>
            <span className="cj-underline">{review.favoriteDrink}</span>
          </p>
          {review.rating && <InkDots value={review.rating} />}
        </div>
        <p className="mt-2 font-journal text-[16.5px] leading-[1.6] text-(--ink-2)">{review.text}</p>
        {(review.atmosphereNote || review.recommendation) && (
          <dl className="mt-3 space-y-1">
            {review.atmosphereNote && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-hand text-[19px] leading-6 text-(--muted)">the room:</dt>
                <dd className="font-journal text-[15px] italic leading-6 text-(--ink-2)/85">{review.atmosphereNote}</dd>
              </div>
            )}
            {review.recommendation && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-hand text-[19px] leading-6 text-(--muted)">tell a friend:</dt>
                <dd className="font-journal text-[15px] italic leading-6 text-(--ink-2)/85">{review.recommendation}</dd>
              </div>
            )}
          </dl>
        )}
      </div>

      {review.photos.length > 0 && (
        <ul className="app-shelf mt-4 gap-2!" aria-label="photos">
          {review.photos.map((p, i) => (
            <li key={p.id}>
              <Img src={p.url} w={280} h={280} alt={p.alt} className={`cj-photo h-28 w-28 border-4 border-(--paper-hi) object-cover shadow-sm ${i % 2 ? "rotate-1" : "-rotate-1"}`} />
            </li>
          ))}
        </ul>
      )}

      {review.vibes.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5 px-5" aria-label="vibes">
          {review.vibes.map((v, i) => (
            <li key={v} className={i % 2 ? "rotate-1" : "-rotate-1"}>
              <Stamp>{v}</Stamp>
            </li>
          ))}
        </ul>
      )}

      {mine && (
        <div className="mt-4 flex items-center gap-3 px-5">
          <span className="flex-1 text-[13.5px] text-(--muted)">{review.updatedAt ? `edited ${timeAgo(review.updatedAt)}` : `written ${timeAgo(review.createdAt)}`}</span>
          <Link to={to.review(cafe.id)} state={{ from: show === "author" ? "cafe" : "elsewhere" }} className={pbtn("line", "h-11 px-4 text-[15px]")}>
            <Pencil size={15} aria-hidden /> edit your entry
          </Link>
        </div>
      )}
    </article>
  );
}
