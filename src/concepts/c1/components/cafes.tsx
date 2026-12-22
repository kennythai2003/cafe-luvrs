// cafes as pages in the journal: editorial rows for the issue, compact entries for the index.
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { useCafeSummary } from "../../../hooks/useSelectors";
import { openState, priceLabel } from "../../../lib/format";
import type { Cafe } from "../../../types";
import { roman, to } from "../theme";
import { KeepButton } from "./actions";
import { Avatar, Hand, Skeleton } from "./ui";

// an alternating editorial row: plate on one side, the story on the other
export function CafeRow({ cafe, index }: { cafe: Cafe; index: number }) {
  const s = useCafeSummary(cafe.id);
  const flip = index % 2 === 1;
  const open = openState(cafe);
  return (
    <article className={`group grid items-center gap-5 md:grid-cols-12 md:gap-10`}>
      <Link to={to.cafe(cafe.id)} className={`relative block overflow-hidden md:col-span-7 ${flip ? "md:order-2" : ""}`} tabIndex={-1} aria-hidden>
        <Img src={cafe.photos[0].url} w={900} h={600} alt="" className="cj-photo aspect-[3/2] w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
      </Link>
      <div className={`md:col-span-5 ${flip ? "md:order-1 md:text-right" : ""}`}>
        <p className="font-journal text-[13px] tracking-[0.12em] text-(--muted)">
          page {roman(index + 1)} · {cafe.neighborhood}, {cafe.city}
        </p>
        <h3 className="mt-2 font-journal text-[32px] leading-[1.02] font-[420] tracking-[-0.015em] text-(--ink) md:text-[40px]">
          <Link to={to.cafe(cafe.id)} className="rounded-sm decoration-(--seal)/60 decoration-2 underline-offset-[6px] hover:underline">
            {cafe.name}
          </Link>
        </h3>
        <p className="mt-2 font-journal text-[18px] italic leading-snug text-(--ink-2)/85">{cafe.tagline}</p>
        {s.topDrinks[0] && (
          <p className="mt-3">
            <Hand className="text-[22px]">people drink: {s.topDrinks.slice(0, 2).join(" & ")}</Hand>
          </p>
        )}
        <div className={`mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-(--muted) ${flip ? "md:justify-end" : ""}`}>
          <span className={open.open ? "text-(--ink-2)" : ""}>
            <span aria-hidden className={`mr-1.5 inline-block h-1.5 w-1.5 -translate-y-px rounded-full ${open.open ? "bg-(--seal)" : "bg-(--faint)"}`} />
            {open.label}
          </span>
          <span>{priceLabel(cafe.price)}</span>
          <span>{s.reviewCount} {s.reviewCount === 1 ? "entry" : "entries"}</span>
        </div>
        <div className={`mt-5 flex items-center gap-3 ${flip ? "md:flex-row-reverse" : ""}`}>
          <KeepButton cafe={cafe} compact />
          <Link to={to.cafe(cafe.id)} className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-journal text-[15px] text-(--ink-2) hover:text-(--seal)">
            read the page <ArrowRight size={15} aria-hidden />
          </Link>
          {s.friendReviewers.length > 0 && (
            <span className={`flex -space-x-2 ${flip ? "md:mr-auto" : "ml-auto"}`} aria-label={`${s.friendReviewers.map((u) => u.name).join(", ")} wrote about it`}>
              {s.friendReviewers.slice(0, 3).map((u) => (
                <Avatar key={u.id} user={u} size={28} />
              ))}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

// a compact entry, like a line in a book's index
export function IndexEntry({ cafe }: { cafe: Cafe }) {
  const open = openState(cafe);
  return (
    <article className="group flex gap-4 border-b border-(--rule) py-4">
      <Link to={to.cafe(cafe.id)} tabIndex={-1} aria-hidden className="block shrink-0 overflow-hidden">
        <Img src={cafe.photos[0].url} w={220} h={220} alt="" className="cj-photo h-[84px] w-[84px] object-cover sm:h-[104px] sm:w-[104px]" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <h3 className="min-w-0 truncate font-journal text-[20px] leading-tight text-(--ink)">
            <Link to={to.cafe(cafe.id)} className="rounded-sm hover:text-(--seal)">
              {cafe.name}
            </Link>
          </h3>
          <span aria-hidden className="cj-leader hidden sm:block" />
          <span className="hidden shrink-0 text-[14px] text-(--muted) sm:inline">{cafe.neighborhood}</span>
        </div>
        <p className="mt-0.5 truncate font-journal text-[15px] italic text-(--ink-2)/80">{cafe.tagline}</p>
        <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-(--muted)">
          <span className="sm:hidden">{cafe.neighborhood}</span>
          <span>{cafe.coffeeTypes.join(", ")}</span>
          <span>{priceLabel(cafe.price)}</span>
          <span className={open.open ? "text-(--seal)" : ""}>{open.label}</span>
        </p>
      </div>
      <KeepButton cafe={cafe} compact className="self-center" />
    </article>
  );
}

export function IndexEntrySkeleton() {
  return (
    <div className="flex gap-4 border-b border-(--rule) py-4" aria-hidden>
      <Skeleton className="h-[84px] w-[84px] shrink-0 sm:h-[104px] sm:w-[104px]" />
      <div className="flex-1 space-y-2.5 pt-1">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-2/5" />
      </div>
    </div>
  );
}
