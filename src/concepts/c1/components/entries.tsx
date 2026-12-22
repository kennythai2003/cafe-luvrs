// reviews as journal entries: a date in the margin, the drink written by hand, the text set in serif.
import { Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import { fmtDate, timeAgo } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import type { Review } from "../../../types";
import { to } from "../theme";
import { Avatar, Hand, InkDots, Stamp } from "./ui";

const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-us", { month: "short", day: "numeric" }).toLowerCase();

export function JournalEntry({ review, show = "author" }: { review: Review; show?: "author" | "cafe" }) {
  const { meId } = useStore();
  const author = getUser(review.userId);
  const cafe = getCafe(review.cafeId);
  const mine = review.userId === meId;
  if (!author || !cafe) return null;
  return (
    <article className="grid gap-x-6 gap-y-2 border-t border-(--rule) py-7 sm:grid-cols-[120px_1fr]">
      {/* the margin: date and who */}
      <div className="flex items-center gap-3 sm:block">
        <time dateTime={review.createdAt} className="block font-hand text-[24px] leading-none text-(--seal)" title={fmtDate(review.createdAt)}>
          {shortDate(review.createdAt)}
        </time>
        {show === "author" ? (
          <Link to={to.person(author.id)} className="flex items-center gap-2 rounded-md sm:mt-3 sm:flex-col sm:items-start hover:text-(--seal)">
            <Avatar user={author} size={36} />
            <span className="font-journal text-[14px] leading-tight text-(--ink-2)">{mine ? "you" : author.name}</span>
          </Link>
        ) : (
          <Link to={to.cafe(cafe.id)} className="block rounded-md sm:mt-3 hover:text-(--seal)">
            <Img src={cafe.photos[0].url} w={160} h={120} alt="" className="cj-photo hidden aspect-[4/3] w-full object-cover sm:block" />
            <span className="font-journal text-[14px] leading-tight sm:mt-1.5 sm:block">{cafe.name}</span>
          </Link>
        )}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="font-hand text-[26px] leading-tight text-(--ink-2)">
            <span className="text-(--muted)">drank </span>
            <span className="cj-underline">{review.favoriteDrink}</span>
          </p>
          {review.rating && <InkDots value={review.rating} className="ml-auto" />}
        </div>
        <p className="mt-2 max-w-[62ch] font-journal text-[17px] leading-[1.65] text-(--ink-2)">{review.text}</p>
        {(review.atmosphereNote || review.recommendation) && (
          <dl className="mt-3 grid gap-1.5 text-[15px]">
            {review.atmosphereNote && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-hand text-[19px] leading-6 text-(--muted)">the room:</dt>
                <dd className="font-journal italic leading-6 text-(--ink-2)/85">{review.atmosphereNote}</dd>
              </div>
            )}
            {review.recommendation && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-hand text-[19px] leading-6 text-(--muted)">tell a friend:</dt>
                <dd className="font-journal italic leading-6 text-(--ink-2)/85">{review.recommendation}</dd>
              </div>
            )}
          </dl>
        )}
        {review.photos.length > 0 && (
          <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar">
            {review.photos.map((p, i) => (
              <Img key={p.id} src={p.url} w={240} h={240} alt={p.alt} className={`cj-photo h-24 w-24 shrink-0 object-cover sm:h-28 sm:w-28 ${i % 2 ? "rotate-1" : "-rotate-1"} border-4 border-(--paper-hi) shadow-sm`} />
            ))}
          </div>
        )}
        {review.vibes.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="vibes">
            {review.vibes.map((v, i) => (
              <li key={v} className={i % 2 ? "rotate-1" : "-rotate-1"}>
                <Stamp>{v}</Stamp>
              </li>
            ))}
          </ul>
        )}
        {mine && (
          <p className="mt-4 flex items-center gap-3 text-[14px] text-(--muted)">
            <span>{review.updatedAt ? `edited ${timeAgo(review.updatedAt)}` : "your entry"}</span>
            <Link to={to.review(cafe.id)} className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-(--ink-2) hover:bg-(--paper-lo)">
              <Pencil size={13} aria-hidden /> edit your entry
            </Link>
          </p>
        )}
      </div>
    </article>
  );
}

// a friend's note pinned in the margin of the issue
export function MarginNote({ review, tilt = 0 }: { review: Review; tilt?: number }) {
  const author = getUser(review.userId);
  const cafe = getCafe(review.cafeId);
  if (!author || !cafe) return null;
  return (
    <article className="cj-card relative flex h-full flex-col p-5 transition-transform duration-300 hover:-translate-y-0.5" style={{ rotate: `${tilt}deg` }}>
      <span aria-hidden className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-3deg] bg-[#e2d4b8]/80" />
      <div className="flex items-center gap-2.5">
        <Avatar user={author} size={34} />
        <div className="min-w-0">
          <Link to={to.person(author.id)} className="block truncate font-journal text-[15px] text-(--ink) hover:text-(--seal)">
            {author.name}
          </Link>
          <p className="text-[12.5px] text-(--faint)">{timeAgo(review.createdAt)}</p>
        </div>
      </div>
      <p className="mt-3 font-hand text-[23px] leading-[1.1] text-(--ink-2)">
        {review.favoriteDrink} <span className="text-(--muted)">at</span>{" "}
        <Link to={to.cafe(cafe.id)} className="text-(--seal) underline decoration-(--seal)/30 underline-offset-4 hover:decoration-(--seal)">
          {cafe.name}
        </Link>
      </p>
      <p className="mt-2 line-clamp-4 font-journal text-[15px] leading-relaxed text-(--ink-2)/85">{review.text}</p>
      {review.recommendation && (
        <p className="mt-auto pt-3">
          <Hand className="text-[18px]">→ {review.recommendation}</Hand>
        </p>
      )}
    </article>
  );
}
