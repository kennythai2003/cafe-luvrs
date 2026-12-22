// The phone wall: two columns of prints balanced by height (in reading order, unlike css columns),
// each print with a save disc in its corner and a visible gallery label underneath (no hover reveal).
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { Dab } from "../components/Dabs";
import type { LightItem } from "../components/Lightbox";
import { dabFor, rhythm, to } from "../theme";
import { useViewer } from "./Viewer";
import { PhotoSave } from "./ui";

const CAPTION = 0.3; // a label's height relative to a column's width

function balance<T>(xs: T[], ratio: (x: T, i: number) => number): Array<Array<{ x: T; i: number }>> {
  const cols: Array<Array<{ x: T; i: number }>> = [[], []];
  const h = [0, 0];
  xs.forEach((x, i) => {
    const c = h[0] <= h[1] ? 0 : 1;
    cols[c].push({ x, i });
    h[c] += ratio(x, i) + CAPTION;
  });
  return cols;
}

export function PhotoTile({ items, index, eager = false }: { items: LightItem[]; index: number; eager?: boolean }) {
  const { open } = useViewer();
  const { meId } = useStore();
  const item = items[index];
  const cafe = item.cafeId ? getCafe(item.cafeId) : undefined;
  const user = item.userId ? getUser(item.userId) : undefined;
  const [w, h] = rhythm(index);
  return (
    <figure className="p-hang" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
      <div className="relative overflow-hidden rounded-[3px] bg-(--linen-2)">
        <button type="button" onClick={() => open(items, index)} className="p-photo p-press block w-full" aria-label={`view photo: ${item.photo.alt}${cafe ? `, at ${cafe.name}` : ""}`}>
          <Img src={item.photo.url} w={380} h={Math.round((380 * h) / w)} alt="" className="block w-full object-cover" style={{ aspectRatio: `${w} / ${h}` }} loading={eager ? "eager" : "lazy"} />
        </button>
        {cafe && <PhotoSave cafeId={cafe.id} className="absolute top-0.5 right-0.5" />}
      </div>
      {cafe && (
        <figcaption>
          <Link to={to.cafe(cafe.id)} className="flex min-h-11 items-start gap-1.5 rounded-sm px-0.5 pt-2 pb-1 active:bg-(--linen-2)">
            <Dab color={dabFor(cafe.neighborhood)} className="mt-[7px]" />
            <span className="min-w-0">
              <span className="p-label block truncate text-[18px] leading-tight">{cafe.name}</span>
              <span className="block truncate text-[11px] text-(--ink-2)">
                {cafe.neighborhood}
                {user ? ` · by ${user.id === meId ? "you" : user.name.split(" ")[0]}` : ""}
              </span>
            </span>
          </Link>
        </figcaption>
      )}
    </figure>
  );
}

export function Masonry({ items, label }: { items: LightItem[]; label: string }) {
  const cols = useMemo(() => balance(items, (_, i) => rhythm(i)[1] / rhythm(i)[0]), [items]);
  return (
    <div className="grid grid-cols-2 items-start gap-2.5 px-3" role="list" aria-label={label}>
      {cols.map((col, c) => (
        <div key={c} className="flex flex-col gap-3">
          {col.map(({ x, i }) => (
            <div role="listitem" key={`${x.cafeId}-${x.photo.id}-${i}`}>
              <PhotoTile items={items} index={i} eager={i < 4} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonMasonry({ n = 8 }: { n?: number }) {
  const cols = balance(
    Array.from({ length: n }, (_, i) => i),
    (i) => rhythm(i)[1] / rhythm(i)[0],
  );
  return (
    <div className="grid grid-cols-2 items-start gap-2.5 px-3" aria-hidden>
      {cols.map((col, c) => (
        <div key={c} className="flex flex-col gap-3">
          {col.map(({ i }) => {
            const [w, h] = rhythm(i);
            return (
              <div key={i}>
                <div className="skeleton rounded-[3px]" style={{ aspectRatio: `${w} / ${h}` }} />
                <div className="skeleton mt-2 h-4 w-3/4 rounded" />
                <div className="skeleton mt-1.5 h-2.5 w-1/2 rounded" />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
