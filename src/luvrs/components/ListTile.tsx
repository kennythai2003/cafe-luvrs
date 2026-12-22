import { Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../components/Img";
import { plural } from "../../lib/format";
import type { Cafe } from "../../types";

// a minimal list tile: a quiet 2x2 photo mosaic, the name in serif, a count
export function ListTile({ href, name, cafes, isPrivate, className = "", sub }: { href: string; name: string; cafes: Cafe[]; isPrivate?: boolean; className?: string; sub?: string }) {
  const photos = cafes.slice(0, 4).map((c) => c.photos[0]);
  return (
    <Link to={href} className={`group block rounded-2xl transition-transform duration-150 active:scale-[0.98] ${className}`}>
      <span className="grid aspect-square grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-2xl bg-(--paper-lo)">
        {photos.length === 0 && <span className="col-span-2 row-span-2 grid place-items-center font-journal text-[17px] italic text-(--faint)">empty</span>}
        {photos.length === 1 && <Img src={photos[0].url} w={360} h={360} alt="" className="col-span-2 row-span-2 h-full w-full object-cover" placeholder="var(--paper-lo)" />}
        {photos.length === 2 &&
          photos.map((p, i) => <Img key={i} src={p.url} w={180} h={360} alt="" className="row-span-2 h-full w-full object-cover" placeholder="var(--paper-lo)" />)}
        {photos.length === 3 && (
          <>
            <Img src={photos[0].url} w={180} h={360} alt="" className="row-span-2 h-full w-full object-cover" placeholder="var(--paper-lo)" />
            <Img src={photos[1].url} w={180} h={180} alt="" className="h-full w-full object-cover" placeholder="var(--paper-lo)" />
            <Img src={photos[2].url} w={180} h={180} alt="" className="h-full w-full object-cover" placeholder="var(--paper-lo)" />
          </>
        )}
        {photos.length === 4 && photos.map((p, i) => <Img key={i} src={p.url} w={180} h={180} alt="" className="h-full w-full object-cover" placeholder="var(--paper-lo)" />)}
      </span>
      <span className="mt-3 flex items-center gap-1.5 font-journal text-[18px] leading-tight underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-150 group-hover:decoration-current">
        <span className="truncate">{name}</span>
        {isPrivate && <Lock size={12} strokeWidth={2} className="shrink-0 text-(--faint)" aria-label="private" />}
      </span>
      <span className="block text-[12px] text-(--muted)">{sub ?? plural(cafes.length, "cafe")}</span>
    </Link>
  );
}
