import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../components/Img";
import { priceLabel } from "../../lib/format";
import type { Cafe } from "../../types";
import { SaveButton } from "./Save";
import { cafeHref } from "../theme";
import { OpenState } from "./ui";

// The core list row of the app: a beli-like line with a rank number or thumbnail, the name in
// serif, one meta line, and an optional "why" line. The whole row is one link; actions sit beside it.
export function CafeRow({
  cafe,
  rank,
  why,
  thumb = true,
  trailing,
  as: Tag = "li",
}: {
  cafe: Cafe;
  rank?: number;
  why?: ReactNode;
  thumb?: boolean;
  trailing?: ReactNode;
  as?: "li" | "div";
}) {
  return (
    <Tag className="group relative flex items-center gap-3 border-b border-(--rule) md:gap-5">
      <Link to={cafeHref(cafe)} className="flex min-w-0 flex-1 items-center gap-4 py-4 transition-opacity duration-150 active:opacity-70 md:gap-5">
        {rank !== undefined && (
          <span className="w-7 shrink-0 font-journal text-[24px] leading-none tabular-nums text-(--faint) transition-colors duration-150 group-hover:text-(--ink) md:w-9 md:text-[29px]" aria-hidden>
            {rank}
          </span>
        )}
        {thumb && (
          <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-(--paper-lo) md:h-20 md:w-20">
            <Img src={cafe.photos[0].url} w={160} h={160} alt={cafe.photos[0].alt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" placeholder="var(--paper-lo)" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-journal text-[18px] leading-[1.1] tracking-[-0.01em] underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-150 group-hover:decoration-current md:text-[22px]">
            {cafe.name}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 text-[13px] text-(--muted)">
            <span>{cafe.neighborhood}</span>
            <span aria-hidden>·</span>
            {cafe.price && (
              <>
                <span aria-label={`price ${cafe.price} of 3`}>{priceLabel(cafe.price)}</span>
                <span aria-hidden>·</span>
              </>
            )}
            <OpenState cafe={cafe} />
          </span>
          {why && <span className="mt-1 block truncate font-journal text-[14px] italic text-(--muted)">{why}</span>}
        </span>
      </Link>
      <div className="flex shrink-0 items-center">{trailing ?? <SaveButton cafe={cafe} />}</div>
    </Tag>
  );
}
