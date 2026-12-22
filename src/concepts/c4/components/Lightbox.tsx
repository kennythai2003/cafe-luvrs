import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import type { Photo } from "../../../types";
import { to } from "../theme";
import { Dabs } from "./Dabs";
import { portalRoot, useFocusTrap } from "./Dialog";
import { SaveButton } from "./Save";

// The fullscreen photo viewer used by the wall, cafe detail, reviews and profiles.
// Arrows / escape on the keyboard, swipe on touch, big left and right halves as hit areas.

export interface LightItem {
  photo: Photo;
  cafeId?: string;
  /** who took it, for review photos */
  userId?: string;
  /** an extra line under the caption, e.g. "their favourite: cortado" */
  note?: string;
}

interface Api {
  open: (items: LightItem[], index?: number) => void;
}
const Ctx = createContext<Api | null>(null);
export const useLightbox = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLightbox outside provider");
  return v;
};

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ items: LightItem[]; index: number } | null>(null);
  const open = useCallback((items: LightItem[], index = 0) => items.length && setState({ items, index }), []);
  const close = useCallback(() => setState(null), []);
  const { pathname } = useLocation();
  // following the "visit the cafe" link closes the viewer
  useEffect(() => close(), [pathname, close]);
  const api = useMemo(() => ({ open }), [open]);
  return (
    <Ctx.Provider value={api}>
      {children}
      {state && <Viewer items={state.items} index={state.index} setIndex={(i) => setState((s) => (s ? { ...s, index: i } : s))} onClose={close} />}
    </Ctx.Provider>
  );
}

function Viewer({ items, index, setIndex, onClose }: { items: LightItem[]; index: number; setIndex: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const id = useId();
  useFocusTrap(true, ref, onClose, closeBtn);
  const n = items.length;
  const item = items[index];
  const cafe = item.cafeId ? getCafe(item.cafeId) : undefined;
  const user = item.userId ? getUser(item.userId) : undefined;
  const go = useCallback((d: number) => setIndex((index + d + n) % n), [index, n, setIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go]);

  // swipe: a horizontal drag of 48px or more pages; vertical drags are left alone
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY });
  const onTouchEnd = (e: React.TouchEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) onClose();
  };


  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-cap`}
      className="c4-fade fixed inset-0 z-[85] flex flex-col bg-[#17152a] text-(--linen)"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ ["--ring" as string]: "#f2c46d" }}
    >
      <div className="flex h-14 shrink-0 items-center gap-3 px-3 sm:px-5">
        <p className="font-manrope text-[12px] tracking-[0.16em] text-(--linen)/70" aria-live="polite">
          {index + 1} / {n}
        </p>
        <Dabs set="sun" count={3} size={28} />
        <button ref={closeBtn} type="button" onClick={onClose} aria-label="close viewer" className="ml-auto grid h-11 w-11 place-items-center rounded-full text-(--linen) hover:bg-white/10 active:bg-white/15">
          <X size={22} aria-hidden />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <figure key={item.photo.id + index} className="c4-rise absolute inset-0 flex items-center justify-center px-2 sm:px-20">
          <Img src={item.photo.url} w={1600} alt={item.photo.alt} className="max-h-full max-w-full object-contain" placeholder="transparent" />
        </figure>
        {n > 1 && (
          <>
            {/* big, full-height halves: easy to hit with a thumb or a mouse */}
            <button type="button" onClick={() => go(-1)} aria-label="previous photo" className="group absolute inset-y-0 left-0 flex w-1/3 items-center justify-start pl-2 sm:w-1/4 sm:pl-5">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-black/35 transition-colors group-hover:bg-(--linen) group-hover:text-(--ink) group-active:scale-95">
                <ChevronLeft size={24} aria-hidden />
              </span>
            </button>
            <button type="button" onClick={() => go(1)} aria-label="next photo" className="group absolute inset-y-0 right-0 flex w-1/3 items-center justify-end pr-2 sm:w-1/4 sm:pr-5">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-black/35 transition-colors group-hover:bg-(--linen) group-hover:text-(--ink) group-active:scale-95">
                <ChevronRight size={24} aria-hidden />
              </span>
            </button>
          </>
        )}
      </div>

      {/* the wall label */}
      <div className="shrink-0 px-3 pt-3 pb-5 sm:px-5">
        <div className="mx-auto flex max-w-3xl flex-wrap items-end gap-x-5 gap-y-3 rounded-[3px] bg-(--linen) px-4 py-3.5 text-(--ink) sm:px-5">
          <div className="min-w-0 flex-1 basis-56">
            <p id={`${id}-cap`} className="font-paint text-[22px] leading-tight font-medium italic">
              {cafe ? cafe.name : "from the library"}
            </p>
            <p className="mt-0.5 font-manrope text-[12px] text-(--ink-2)">
              {cafe && `${cafe.neighborhood}, ${cafe.city}`}
              {user && ` · photo by ${user.name}`}
            </p>
            <p className="mt-1.5 font-manrope text-[13px] leading-snug text-(--ink-2)">{item.photo.alt}</p>
            {item.note && <p className="mt-1 font-paint text-[16px] italic text-(--violet)">{item.note}</p>}
          </div>
          {cafe && (
            <div className="flex items-center gap-2">
              <SaveButton cafeId={cafe.id} variant="pill" className="h-10! px-4!" />
              <Link to={to.cafe(cafe.id)} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-(--ink)/20 px-4 font-manrope text-[13px] font-semibold hover:border-(--ink)/50 hover:bg-(--linen-2) active:bg-(--linen-3)">
                visit the cafe <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
          )}
        </div>
        <p className="mt-2 hidden text-center font-manrope text-[11px] text-(--linen)/50 sm:block">use ← → to browse, esc to close</p>
      </div>
    </div>,
    portalRoot(),
  );
}
