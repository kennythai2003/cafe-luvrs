import { Images } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import { openState, priceLabel } from "../../../lib/format";
import type { Cafe } from "../../../types";
import { dabFor, rhythm, to } from "../theme";
import { Dab } from "./Dabs";
import { useLightbox, type LightItem } from "./Lightbox";
import { SaveButton } from "./Save";

// --------------------------------------------------------------- the masonry wall
// Each tile: a photo that opens the viewer, a museum caption that slides in, a save button.

export function WallTile({ items, index, priority = false }: { items: LightItem[]; index: number; priority?: boolean }) {
  const { open } = useLightbox();
  const item = items[index];
  const cafe = item.cafeId ? getCafe(item.cafeId) : undefined;
  const user = item.userId ? getUser(item.userId) : undefined;
  const [w, h] = rhythm(index);
  return (
    <figure className="tile zoom relative overflow-hidden bg-(--linen-2)">
      <button type="button" onClick={() => open(items, index)} className="block w-full outline-offset-[-3px]" aria-label={`view photo: ${item.photo.alt}${cafe ? `, at ${cafe.name}` : ""}`}>
        <Img src={item.photo.url} w={520} h={Math.round((520 * h) / w)} alt="" className="block w-full object-cover" style={{ aspectRatio: `${w} / ${h}` }} fetchPriority={priority ? "high" : undefined} />
      </button>
      {cafe && (
        <>
          <div className="absolute top-2 right-2">
            <SaveButton cafeId={cafe.id} />
          </div>
          {/* the wall label: a solid linen band, never a gradient */}
          <figcaption className="tile-cap absolute inset-x-0 bottom-0 bg-(--linen) px-3 py-2.5">
            <div className="flex items-start gap-2">
              <Dab color={dabFor(cafe.neighborhood)} className="mt-2" />
              <div className="min-w-0">
                <Link to={to.cafe(cafe.id)} className="block truncate font-paint text-[18px] leading-tight font-medium italic hover:text-(--violet) sm:text-[19px]">
                  {cafe.name}
                </Link>
                <p className="truncate font-manrope text-[11px] text-(--ink-2)">
                  {cafe.neighborhood}
                  {user ? ` · by ${user.name.split(" ")[0]}` : ""}
                </p>
              </div>
            </div>
          </figcaption>
        </>
      )}
    </figure>
  );
}

export function SkeletonWall({ n = 8 }: { n?: number }) {
  return (
    <div className="wall" aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const [w, h] = rhythm(i);
        return <div key={i} className="skeleton" style={{ aspectRatio: `${w} / ${h}` }} />;
      })}
    </div>
  );
}

// --------------------------------------------------------------- search result card
// a print with a label underneath: photo first, then name, place, and a few dabs.

export function CafeCard({ cafe, index = 0 }: { cafe: Cafe; index?: number }) {
  const { open } = useLightbox();
  const os = openState(cafe);
  return (
    <article className="group relative">
      <div className="zoom relative overflow-hidden bg-(--linen-2)">
        <Link to={to.cafe(cafe.id)} className="block outline-offset-[-3px]" aria-label={`${cafe.name}, ${cafe.neighborhood}`}>
          <Img src={cafe.photos[index % cafe.photos.length].url} w={520} h={650} alt="" className="aspect-[4/5] w-full object-cover" />
        </Link>
        <div className="absolute top-2 right-2">
          <SaveButton cafeId={cafe.id} />
        </div>
        <button
          type="button"
          onClick={() => open(cafe.photos.map((p) => ({ photo: p, cafeId: cafe.id })))}
          className="absolute bottom-2 left-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-(--linen) px-3 font-manrope text-[12px] font-semibold text-(--ink) shadow-sm hover:bg-white active:bg-(--linen-2)"
          aria-label={`view ${cafe.photos.length} photos of ${cafe.name}`}
        >
          <Images size={14} aria-hidden /> {cafe.photos.length}
        </button>
      </div>
      <div className="pt-2.5">
        <h3 className="font-paint text-[22px] leading-tight font-medium italic">
          <Link to={to.cafe(cafe.id)} className="hover:text-(--violet)">
            {cafe.name}
          </Link>
        </h3>
        <p className="mt-0.5 font-manrope text-[12px] text-(--ink-2)">
          {cafe.neighborhood} · {priceLabel(cafe.price)} · <span className={os.open ? "text-[#4f6b3f]" : ""}>{os.label}</span>
        </p>
        <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-manrope text-[12px] text-(--ink)">
          {cafe.coffeeTypes.slice(0, 3).map((t) => (
            <span key={t} className="inline-flex items-center gap-1">
              <Dab color={dabFor(t)} /> {t}
            </span>
          ))}
        </p>
      </div>
    </article>
  );
}

export function SkeletonCards({ n = 8 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/5]" />
          <div className="skeleton mt-3 h-5 w-3/4 rounded" />
          <div className="skeleton mt-2 h-3 w-1/2 rounded" />
        </div>
      ))}
    </div>
  );
}
