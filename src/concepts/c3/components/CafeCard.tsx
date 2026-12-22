// the colourful cafe card: tinted per cafe, photo in a chunky frame, your slapped stickers tilted on top.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import type { Cafe } from "../../../types";
import { useSlappedStickers } from "../localState";
import { Sticker, stickerLabel, tiltFor } from "../stickers";
import { COFFEE_FLAVOUR, FLAVOUR, cx, flavourOf, to } from "../theme";
import { SaveHeart } from "./SaveHeart";
import { OpenBadge, Tag } from "./ui";

export function StickerCluster({ cafeId, size = 46, className }: { cafeId: string; size?: number; className?: string }) {
  const { forCafe } = useSlappedStickers();
  const ids = forCafe(cafeId);
  if (!ids.length) return null;
  return (
    <div className={cx("pointer-events-none flex -space-x-3", className)} aria-label={`your stickers: ${ids.map(stickerLabel).join(", ")}`} role="img">
      {ids.map((id) => (
        <span key={id} className="slap pointer-events-auto">
          <Sticker id={id} size={size} tilt={tiltFor(cafeId + id, 18)} />
        </span>
      ))}
    </div>
  );
}

export function CafeCard({ cafe, extra, compact }: { cafe: Cafe; extra?: ReactNode; compact?: boolean }) {
  const f = FLAVOUR[flavourOf(cafe.id)];
  return (
    <article className="lift group relative flex flex-col rounded-3xl p-2.5 hover:shadow-[4px_4px_0_#2d1b12]" style={{ backgroundColor: f.tint }}>
      <div className="relative">
        <Img src={cafe.photos[0].url} w={560} h={compact ? 360 : 420} alt={cafe.photos[0].alt} className={cx("w-full rounded-[20px] border-2 border-[#2d1b12] object-cover", compact ? "aspect-[16/10]" : "aspect-[4/3]")} />
        <StickerCluster cafeId={cafe.id} className="absolute -top-3 -left-2 z-10" size={compact ? 38 : 46} />
        <div className="absolute top-2.5 right-2.5 z-20">
          <SaveHeart cafe={cafe} />
        </div>
        <OpenBadge cafe={cafe} className="absolute bottom-2.5 left-2.5 border-2 border-[#2d1b12]/10 bg-white/95" />
      </div>
      <div className="flex flex-1 flex-col px-2 pt-3 pb-2">
        <h3 className="font-play text-[20px] leading-tight font-bold">
          <Link to={to(`cafe/${cafe.id}`)} className="outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--ring)]">
            {cafe.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-[14px] text-[#2d1b12]/65">
          {cafe.neighborhood} · {"$".repeat(cafe.price ?? 0)}
        </p>
        {!compact && <p className="mt-1.5 line-clamp-2 text-[14.5px] leading-snug">{cafe.tagline}</p>}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {cafe.coffeeTypes.slice(0, compact ? 2 : 3).map((t) => (
            <Tag key={t} flavour={COFFEE_FLAVOUR[t]} className="bg-white/80!">
              {t}
            </Tag>
          ))}
        </div>
        {extra && <div className="relative z-20 mt-3">{extra}</div>}
      </div>
    </article>
  );
}
