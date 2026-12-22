import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Img } from "../../components/Img";
import type { Photo } from "../../types";
import { press } from "../theme";

// A refined horizontal carousel: native scroll-snap (so touch swipes feel right), arrow buttons,
// arrow keys when focused, and a quiet "2 / 4" counter.
export function Carousel({ photos, name }: { photos: Photo[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const n = photos.length;

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setI(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    const t = Math.max(0, Math.min(n - 1, to));
    el.scrollTo({ left: t * el.clientWidth, behavior: "smooth" });
    setI(t);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`photos of ${name}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(i + 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(i - 1);
        }
      }}
      className="group relative overflow-hidden bg-(--paper-lo) md:rounded-[20px]"
    >
      <div ref={track} className="no-scrollbar flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto sm:aspect-[16/9] lg:aspect-[21/9]">
        {photos.map((p, k) => (
          <figure key={p.id + k} className="relative h-full w-full shrink-0 snap-center" role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`} aria-hidden={k !== i}>
            <Img src={p.url} w={1600} h={900} alt={p.alt} className="h-full w-full object-cover" placeholder="var(--paper-lo)" loading={k === 0 ? "eager" : "lazy"} />
          </figure>
        ))}
      </div>

      {n > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(i - 1)}
            disabled={i === 0}
            aria-label="previous photo"
            className={`absolute left-4 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-(--paper-hi)/90 text-(--ink) opacity-0 shadow-sm group-hover:opacity-100 group-focus-within:opacity-100 disabled:!opacity-0 disabled:pointer-events-none md:grid ${press}`}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => go(i + 1)}
            disabled={i === n - 1}
            aria-label="next photo"
            className={`absolute right-4 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-(--paper-hi)/90 text-(--ink) opacity-0 shadow-sm group-hover:opacity-100 group-focus-within:opacity-100 disabled:!opacity-0 disabled:pointer-events-none md:grid ${press}`}
          >
            <ChevronRight size={18} />
          </button>
          <div className="absolute bottom-4 right-4 flex items-center gap-3">
            <div className="hidden gap-1.5 sm:flex" aria-hidden>
              {photos.map((p, k) => (
                <button
                  key={p.id + k}
                  type="button"
                  tabIndex={-1}
                  onClick={() => go(k)}
                  className={`h-1.5 rounded-full bg-(--paper-hi) transition-all duration-200 ${k === i ? "w-5 opacity-100" : "w-1.5 opacity-60 hover:opacity-90"}`}
                />
              ))}
            </div>
            <span className="rounded-full bg-(--ink)/70 px-2.5 py-1 text-[12px] tabular-nums text-(--paper-hi)" aria-live="polite">
              {i + 1} / {n}
            </span>
          </div>
        </>
      )}
      {n > 1 && <p className="sr-only">use the left and right arrow keys to browse photos</p>}
    </div>
  );
}
