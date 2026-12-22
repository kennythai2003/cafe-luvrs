// full-screen photo gallery: arrows + thumbnails, left/right keys, escape closes, focus returns.
import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Img } from "../../../components/Img";
import type { Photo } from "../../../types";
import { cx } from "../theme";
import { PortalCtx, useFocusTrap } from "./overlay";

export function Lightbox({ photos, start, onClose, title }: { photos: Photo[]; start: number; onClose: () => void; title: string }) {
  const [i, setI] = useState(start);
  const ref = useRef<HTMLDivElement>(null);
  const host = useContext(PortalCtx);
  useFocusTrap(true, ref, onClose);
  const go = (d: number) => setI((n) => (n + d + photos.length) % photos.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((n) => (n + 1) % photos.length);
      if (e.key === "ArrowLeft") setI((n) => (n - 1 + photos.length) % photos.length);
    };
    document.addEventListener("keydown", onKey);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = o;
    };
  }, [photos.length]);

  const p = photos[i];
  const body = (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={`${title} photos`} tabIndex={-1} className="fade fixed inset-0 z-[85] flex flex-col bg-[#2d1b12]/95 p-4 text-[#fff6e9] outline-none md:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="font-play text-[18px] font-semibold">
          {title} · {i + 1} of {photos.length}
        </p>
        <button type="button" onClick={onClose} aria-label="close gallery" className="squish grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20" data-autofocus>
          <X size={20} aria-hidden />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-4">
        <Img key={p.id} src={p.url} w={1400} alt={p.alt} className="rise max-h-full max-w-full rounded-3xl border-2 border-[#fff6e9] object-contain" />
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="previous photo" className="squish absolute left-0 grid size-12 place-items-center rounded-full bg-[#fff6e9] text-[#2d1b12] shadow-[3px_3px_0_#ff6b8b] md:left-2">
              <ChevronLeft size={22} aria-hidden />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="next photo" className="squish absolute right-0 grid size-12 place-items-center rounded-full bg-[#fff6e9] text-[#2d1b12] shadow-[3px_3px_0_#ff6b8b] md:right-2">
              <ChevronRight size={22} aria-hidden />
            </button>
          </>
        )}
      </div>
      <p className="text-center text-[14px] opacity-75">{p.alt}</p>
      {photos.length > 1 && (
        <ul className="mt-3 flex justify-center gap-2">
          {photos.map((ph, n) => (
            <li key={ph.id}>
              <button type="button" onClick={() => setI(n)} aria-label={`photo ${n + 1}`} aria-current={n === i} className={cx("squish block overflow-hidden rounded-xl border-2", n === i ? "border-[#ff6b8b]" : "border-transparent opacity-60 hover:opacity-100")}>
                <Img src={ph.url} w={120} h={120} alt="" className="size-12 object-cover md:size-14" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
  return host ? createPortal(body, host) : body;
}
