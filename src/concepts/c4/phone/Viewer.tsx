// The phone photo viewer: full screen, swipe left / right between photos, drag down to close,
// tap the photo to hide the chrome. Pointer events, so it works with a finger, a pen or a mouse;
// arrows and escape on a keyboard. The caption is a linen wall label with save and "visit the cafe".
import { ArrowUpRight, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { useAppPortal, useThemeColor } from "../../../components/app";
import { useScrollLock } from "../../../components/app/hooks";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { Dabs } from "../components/Dabs";
import type { LightItem } from "../components/Lightbox";
import { to } from "../theme";
import { SavePill, cx } from "./ui";

interface ViewerState {
  items: LightItem[];
  index: number;
}
interface Ctx {
  state: ViewerState | null;
  open: (items: LightItem[], index?: number) => void;
  close: () => void;
  setIndex: (i: number) => void;
}
const ViewerCtx = createContext<Ctx | null>(null);

export function useViewer() {
  const v = useContext(ViewerCtx);
  if (!v) throw new Error("useViewer outside ViewerProvider");
  return v;
}

/** lives outside the AppShell so the tab bar and every screen can open it */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ViewerState | null>(null);
  const open = useCallback((items: LightItem[], index = 0) => {
    if (items.length) setState({ items, index: Math.max(0, Math.min(items.length - 1, index)) });
  }, []);
  const close = useCallback(() => setState(null), []);
  const setIndex = useCallback((i: number) => setState((s) => (s ? { ...s, index: i } : s)), []);
  const { pathname } = useLocation();
  // following "visit the cafe" (or any navigation) closes the viewer
  useEffect(() => close(), [pathname, close]);
  const value = useMemo(() => ({ state, open, close, setIndex }), [state, open, close, setIndex]);
  return <ViewerCtx.Provider value={value}>{children}</ViewerCtx.Provider>;
}

/** rendered inside the AppShell so it portals into the themed root */
export function ViewerHost() {
  const { state, close, setIndex } = useViewer();
  if (!state) return null;
  return <Viewer items={state.items} index={state.index} setIndex={setIndex} onClose={close} />;
}

const FOCUSABLE = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';

function Viewer({ items, index, setIndex, onClose }: { items: LightItem[]; index: number; setIndex: (i: number) => void; onClose: () => void }) {
  const portal = useAppPortal();
  const { meId } = useStore();
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [chrome, setChrome] = useState(true);
  const g = useRef<{ x: number; y: number; t: number; axis: "x" | "y" | null; id: number } | null>(null);
  const n = items.length;
  useScrollLock(true);
  useThemeColor("#17152a");

  const go = useCallback((d: number) => setIndex(Math.max(0, Math.min(n - 1, index + d))), [index, n, setIndex]);

  // focus in, trap, return
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus({ preventScroll: true });
    return () => opener?.focus?.({ preventScroll: true });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && root.current) {
        const f = [...root.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  // ---- gestures
  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    g.current = { x: e.clientX, y: e.clientY, t: performance.now(), axis: null, id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = g.current;
    if (!s || s.id !== e.pointerId) return;
    const mx = e.clientX - s.x, my = e.clientY - s.y;
    if (!s.axis) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
      s.axis = Math.abs(mx) > Math.abs(my) ? "x" : "y";
      setDragging(true);
    }
    if (s.axis === "x") {
      // rubber band at the first and last photo
      const edge = (index === 0 && mx > 0) || (index === n - 1 && mx < 0);
      setDx(edge ? mx * 0.3 : mx);
    } else setDy(Math.max(0, my));
  };
  const onUp = (e: React.PointerEvent) => {
    const s = g.current;
    g.current = null;
    if (!s) return;
    const dt = Math.max(1, performance.now() - s.t);
    const mx = e.clientX - s.x, my = e.clientY - s.y;
    setDragging(false);
    if (!s.axis) {
      // a tap on the photo hides or shows the label and buttons
      if (e.type === "pointerup") setChrome((c) => !c);
    } else if (s.axis === "x") {
      const w = window.innerWidth;
      if (mx < -w * 0.18 || mx / dt < -0.45) go(1);
      else if (mx > w * 0.18 || mx / dt > 0.45) go(-1);
    } else if (my > 110 || my / dt > 0.6) {
      onClose();
      return;
    }
    setDx(0);
    setDy(0);
  };

  const item = items[index];
  const cafe = item.cafeId ? getCafe(item.cafeId) : undefined;
  const user = item.userId ? getUser(item.userId) : undefined;
  const fade = Math.max(0.25, 1 - dy / 420);

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`photo ${index + 1} of ${n}${cafe ? `, ${cafe.name}` : ""}`}
      className="c4p-viewer fixed inset-0 z-[85] flex flex-col text-(--linen)"
      data-dragging={dragging}
      style={{ backgroundColor: `rgba(23,21,42,${fade})`, ["--ring" as string]: "#f2c46d" }}
    >
      {/* top: close, counter */}
      <div className={cx("relative z-10 flex shrink-0 items-center gap-3 px-2 pt-[var(--app-safe-top)] transition-opacity duration-300", chrome && !dy ? "opacity-100" : "pointer-events-none opacity-0")}>
        <button ref={closeBtn} type="button" onClick={onClose} aria-label="close viewer" className="grid h-11 w-11 place-items-center rounded-full active:bg-white/15">
          <X size={24} aria-hidden />
        </button>
        <p className="flex-1 text-center text-[12px] font-semibold tracking-[0.18em] text-(--linen)/75" aria-live="polite">
          {index + 1} / {n}
        </p>
        <span className="grid h-11 w-11 place-items-center" aria-hidden>
          <Dabs set="sun" count={3} size={26} />
        </span>
      </div>

      {/* the stage: a horizontal track of three photos around the current one */}
      <div
        className="v-stage relative min-h-0 flex-1 touch-none select-none"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ transform: dy ? `translateY(${dy}px) scale(${1 - dy / 1800})` : undefined }}
      >
        {items.map((it, i) =>
          Math.abs(i - index) > 1 ? null : (
            <figure key={`${it.photo.id}-${i}`} className="v-track absolute inset-0 flex items-center justify-center px-1" style={{ transform: `translateX(calc(${(i - index) * 100}% + ${(i - index) * 12}px + ${dx}px))` }} aria-hidden={i !== index}>
              <Img src={it.photo.url} w={1200} alt={i === index ? it.photo.alt : ""} draggable={false} className="max-h-full max-w-full object-contain" placeholder="transparent" />
            </figure>
          ),
        )}
        {n > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden>
            {items.slice(Math.max(0, index - 4), index + 5).map((it, j) => {
              const i = Math.max(0, index - 4) + j;
              return <span key={`${it.photo.id}-${i}`} className={cx("h-1.5 rounded-full transition-all duration-500", i === index ? "w-5 bg-(--gold)" : "w-1.5 bg-white/35")} />;
            })}
          </div>
        )}
      </div>

      {/* the wall label */}
      <div className={cx("relative z-10 shrink-0 px-3 pt-3 pb-[calc(12px+var(--app-safe-bottom))] transition-[opacity,transform] duration-500", chrome && !dy ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0")}>
        <div className="rounded-[4px] bg-(--linen) px-4 pt-3.5 pb-3 text-(--ink)">
          <p className="font-paint text-[24px] leading-tight font-semibold italic">{cafe ? cafe.name : "from the library"}</p>
          <p className="mt-0.5 text-[12px] text-(--ink-2)">
            {cafe && `${cafe.neighborhood}, ${cafe.city}`}
            {user && (
              <>
                {" · photo by "}
                <Link to={user.id === meId ? to.me() : to.person(user.id)} className="font-semibold text-(--ink) underline decoration-(--ink)/25 underline-offset-2">
                  {user.id === meId ? "you" : user.name}
                </Link>
              </>
            )}
          </p>
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-(--ink-2)">{item.photo.alt}</p>
          {item.note && <p className="mt-1 font-paint text-[17px] italic text-(--violet)">{item.note}</p>}
          {cafe && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <SavePill cafeId={cafe.id} />
              <Link to={to.cafe(cafe.id)} className="p-press inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-(--ink)/20 text-[14px] font-semibold active:bg-(--linen-2)">
                visit the cafe <ArrowUpRight size={16} aria-hidden />
              </Link>
            </div>
          )}
        </div>
        <p className="mt-2 text-center text-[11px] text-(--linen)/55">swipe to browse · drag down to close</p>
      </div>
    </div>,
    portal ?? document.body,
  );
}
