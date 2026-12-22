// NATIVE APP KIT: the mechanics that make a phone layout feel like an app rather than a web page.
// Fixed top bar with a large title that collapses on scroll, a bottom tab bar that hides on detail
// screens, push / pop screen transitions, draggable bottom sheets, a bottom action bar, pull to
// refresh and a segmented control. Style-agnostic: concepts theme it with the css variables
// documented in app.css, and pass their own icons, fonts and content.
import { ChevronLeft, RotateCw } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router-dom";
import "./app.css";
import { useBack, useNavDirection, useRestoreScroll, useScrollLock, useScrollY, useThemeColor } from "./hooks";

export { useBack, useIsPhone, useScrollLock, useScrollY, useThemeColor } from "./hooks";

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

// ---------------------------------------------------------------- shell
interface ShellCtx {
  portal: HTMLElement | null;
  setTabBarHidden: (hidden: boolean) => void;
}
const Shell = createContext<ShellCtx>({ portal: null, setTabBarHidden: () => {} });

/**
 * The app frame for phones. Put the concept's theme variables on `className` / `style`; pass the
 * <TabBar> as `tabBar`. Sheets portal into this element so they inherit the theme.
 */
export function AppShell({ tabBar, children, className, style, statusBar }: { tabBar?: ReactNode; children: ReactNode; className?: string; style?: CSSProperties; statusBar?: string }) {
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const [hidden, setHidden] = useState(0);
  useThemeColor(statusBar ?? "#ffffff");
  // screens ask to hide the tab bar while they are mounted (detail pages, composers)
  const setTabBarHidden = useCallback((h: boolean) => setHidden((n) => Math.max(0, n + (h ? 1 : -1))), []);
  return (
    <Shell.Provider value={{ portal, setTabBarHidden }}>
      <div ref={setPortal} className={cx("app-root", className)} style={style} data-tabbar={hidden > 0 || !tabBar ? "hidden" : "shown"}>
        {children}
        {tabBar}
      </div>
    </Shell.Provider>
  );
}

/** detail screens call this to slide the tab bar away while they are on screen */
export function useHideTabBar(hide = true) {
  const { setTabBarHidden } = useContext(Shell);
  useEffect(() => {
    if (!hide) return;
    setTabBarHidden(true);
    return () => setTabBarHidden(false);
  }, [hide, setTabBarHidden]);
}

/** the element sheets and toasts should portal into, so they keep the concept's theme */
export const useAppPortal = () => useContext(Shell).portal;

// ---------------------------------------------------------------- screen
/**
 * Wraps one screen: animates it in from the right on push, from the left on back, from below for
 * modal screens, and restores the scroll position when you come back to it.
 */
export function Screen({ children, modal, className }: { children: ReactNode; modal?: boolean; className?: string }) {
  const dir = useNavDirection();
  // keyed by path, not location key: query-string changes (search typing) must not remount the screen
  const { pathname } = useLocation();
  useRestoreScroll();
  return (
    <div key={pathname} className={cx("app-screen", className)} data-dir={modal && dir !== "pop" ? "modal" : dir}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------- top bar
export interface AppBarProps {
  /** shown centred in the bar (and as the large title when `large`) */
  title?: ReactNode;
  /** iOS-style large title under the bar that collapses into it as you scroll */
  large?: boolean;
  /** extra content under the large title (a search field, a segmented control...) */
  below?: ReactNode;
  /** a back chevron; the value is where to go when there is no history */
  back?: string;
  backLabel?: string;
  /** leading content instead of a back button */
  leading?: ReactNode;
  /** trailing buttons (use <BarButton>) */
  actions?: ReactNode;
  /** floats over a full-bleed photo: transparent with frosted buttons, solid once scrolled past */
  overMedia?: boolean;
  /** scroll distance before an `overMedia` bar turns solid (default 220) */
  solidAfter?: number;
  className?: string;
  titleClassName?: string;
}

export function AppBar({ title, large, below, back, backLabel = "back", leading, actions, overMedia, solidAfter = 220, className, titleClassName }: AppBarProps) {
  const y = useScrollY();
  const goBack = useBack(back ?? "/");
  const solid = overMedia ? y > solidAfter : large ? y > 4 : true;
  const showTitle = overMedia ? y > solidAfter + 20 : large ? y > 44 : true;
  return (
    <>
      <header className={cx("app-bar app-chrome", className)} data-solid={solid} data-over-media={Boolean(overMedia)}>
        <div className="app-bar__row">
          <div className="flex items-center justify-start">
            {leading ??
              (back !== undefined && (
                <button type="button" className="app-bar-btn" onClick={goBack} aria-label={backLabel}>
                  <ChevronLeft size={26} strokeWidth={2.2} aria-hidden />
                </button>
              ))}
          </div>
          <div className={cx("app-bar__title", titleClassName)} style={{ opacity: showTitle ? 1 : 0, transform: showTitle ? "none" : "translateY(4px)" }} aria-hidden={!showTitle}>
            {title}
          </div>
          <div className="flex items-center justify-end">{actions}</div>
        </div>
      </header>
      {!overMedia && <div className="app-bar-spacer" aria-hidden />}
      {large && (
        <div>
          <h1 className="app-large-title" style={{ opacity: Math.max(0, 1 - y / 60) }}>
            {title}
          </h1>
          {below}
        </div>
      )}
      {!large && below}
    </>
  );
}

/** a 44pt round tap target for bars */
export function BarButton({ label, children, onClick, to, pressed, className, badge }: { label: string; children: ReactNode; onClick?: () => void; to?: string; pressed?: boolean; className?: string; badge?: number }) {
  const inner = (
    <>
      {children}
      {badge ? <span className="app-tab__badge">{badge}</span> : null}
    </>
  );
  if (to)
    return (
      <Link to={to} aria-label={label} className={cx("app-bar-btn relative", className)}>
        {inner}
      </Link>
    );
  return (
    <button type="button" aria-label={label} aria-pressed={pressed} onClick={onClick} className={cx("app-bar-btn relative", className)}>
      {inner}
    </button>
  );
}

// ---------------------------------------------------------------- tab bar
export interface Tab {
  to: string;
  label: string;
  icon: (active: boolean) => ReactNode;
  end?: boolean;
  badge?: number;
  /** a raised centre action instead of a destination */
  action?: () => void;
}

export function TabBar({ tabs, className, centre }: { tabs: Tab[]; className?: string; centre?: ReactNode }) {
  const half = Math.ceil(tabs.length / 2);
  const renderTab = (t: Tab) =>
    t.action ? (
      <button key={t.label} type="button" onClick={t.action} className="app-tab" aria-label={t.label}>
        <span className="app-tab__icon">{t.icon(false)}</span>
        <span>{t.label}</span>
      </button>
    ) : (
      <NavLink key={t.to} to={t.to} end={t.end} className="app-tab">
        {({ isActive }) => (
          <>
            <span className="app-tab__icon">
              {t.icon(isActive)}
              {t.badge ? <span className="app-tab__badge">{t.badge}</span> : null}
            </span>
            <span>{t.label}</span>
          </>
        )}
      </NavLink>
    );
  return (
    <nav className={cx("app-tabbar app-chrome", className)} aria-label="tabs">
      <div className="app-tabbar__row">
        {centre ? (
          <>
            {tabs.slice(0, half).map(renderTab)}
            <div className="flex flex-1 items-center justify-center">{centre}</div>
            {tabs.slice(half).map(renderTab)}
          </>
        ) : (
          tabs.map(renderTab)
        )}
      </div>
    </nav>
  );
}

/** reserve room at the bottom of a scrolling screen for the tab bar (or the home indicator) */
export const BottomSpacer = () => <div className="app-tabbar-spacer" aria-hidden />;

// ---------------------------------------------------------------- bottom action bar
/** a sticky bar of primary actions at the bottom of a detail screen (hides the tab bar) */
export function ActionBar({ children, className }: { children: ReactNode; className?: string }) {
  useHideTabBar();
  return (
    <>
      <div className="app-actionbar-spacer" aria-hidden />
      <div className={cx("app-actionbar app-chrome", className)}>{children}</div>
    </>
  );
}

// ---------------------------------------------------------------- bottom sheet
export interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** accessible name; also shown as the sheet's header unless `header` is given */
  title: string;
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** take (nearly) the full height, like a page sheet */
  full?: boolean;
  className?: string;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/** a bottom sheet: slides up, drag the handle (or the header) down to dismiss, escape closes, focus is trapped and returned */
export function Sheet({ open, onClose, title, header, children, footer, full, className }: SheetProps) {
  const portal = useAppPortal();
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(0);
  const start = useRef<{ y: number; t: number } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  useScrollLock(open);

  useLayoutEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement;
    const el = ref.current;
    const first = el?.querySelector<HTMLElement>("[data-autofocus]") ?? el;
    first?.focus({ preventScroll: true });
    return () => opener.current?.focus?.({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
      if (e.key === "Tab" && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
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
  }, [open, onClose]);

  if (!open) return null;
  const onDown = (e: React.PointerEvent) => {
    // buttons and fields inside the header keep working; only bare surface starts a drag
    if ((e.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    start.current = { y: e.clientY, t: performance.now() };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    setDrag(Math.max(0, e.clientY - start.current.y));
  };
  const onUp = (e: React.PointerEvent) => {
    if (!start.current) return;
    const dy = e.clientY - start.current.y, v = dy / Math.max(1, performance.now() - start.current.t);
    start.current = null;
    if (dy > 120 || v > 0.6) onClose();
    setDrag(0);
  };
  const dragProps = { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp };

  const node = (
    <>
      <div className="app-backdrop" onClick={onClose} aria-hidden style={drag ? { opacity: Math.max(0.2, 1 - drag / 400) } : undefined} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cx("app-sheet outline-none", className)}
        data-full={Boolean(full)}
        style={drag ? { transform: `translateY(${drag}px)`, transition: "none" } : { transition: "transform .25s cubic-bezier(.2,.9,.25,1)" }}
      >
        <div className="app-sheet__grab" {...dragProps} aria-hidden />
        <div {...dragProps} style={{ touchAction: "none" }}>
          {header ?? <h2 className="px-5 pb-2 pt-1 text-[17px] font-semibold">{title}</h2>}
        </div>
        <div className="app-sheet__body">{children}</div>
        {footer && <div className="app-sheet__footer">{footer}</div>}
      </div>
    </>
  );
  return createPortal(node, portal ?? document.body);
}

// ---------------------------------------------------------------- pull to refresh
/**
 * Pull down at the top of the screen to refresh, like a native list. `onRefresh` may be async; the
 * spinner stays until it resolves (at least ~600ms, so it never flickers).
 */
export function PullToRefresh({ onRefresh, children, label = "refreshing" }: { onRefresh: () => unknown | Promise<unknown>; children: ReactNode; label?: string }) {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const startY = useRef<number | null>(null);
  const THRESH = 70;
  useEffect(() => {
    const down = (e: TouchEvent) => {
      // never while a sheet or an overlay owns the screen (its scroll lock pins the window at 0)
      const blocked = document.body.style.position === "fixed" || (e.target as HTMLElement).closest?.(".app-sheet, [role=dialog]");
      startY.current = window.scrollY <= 0 && !busy && !blocked ? e.touches[0].clientY : null;
    };
    const move = (e: TouchEvent) => {
      if (startY.current === null) return;
      const d = e.touches[0].clientY - startY.current;
      if (d > 0 && window.scrollY <= 0) setPull(Math.min(120, d * 0.5));
      else setPull(0);
    };
    const up = async () => {
      if (startY.current === null) return;
      startY.current = null;
      if (pull >= THRESH) {
        setBusy(true);
        setPull(THRESH);
        await Promise.all([onRefresh(), new Promise((r) => setTimeout(r, 650))]);
        setBusy(false);
      }
      setPull(0);
    };
    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("touchstart", down);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
    };
  }, [pull, busy, onRefresh]);
  const shown = pull > 6 || busy;
  return (
    <>
      {shown && (
        <div className="app-ptr" data-busy={busy} role="status" aria-label={busy ? label : undefined} style={{ transform: `translateY(${busy ? 0 : pull - THRESH}px) rotate(${pull * 3}deg)`, opacity: busy ? 1 : Math.min(1, pull / THRESH) }}>
          <RotateCw size={17} aria-hidden />
        </div>
      )}
      <div style={{ transform: pull ? `translateY(${pull}px)` : undefined, transition: startY.current === null ? "transform .25s ease" : "none" }}>{children}</div>
    </>
  );
}

// ---------------------------------------------------------------- segmented control
export function Segmented<T extends string>({ value, onChange, options, label, className, size }: { value: T; onChange: (v: T) => void; options: Array<{ value: T; label: ReactNode }>; label: string; className?: string; size?: "lg" }) {
  return (
    <div role="group" aria-label={label} className={cx("app-seg", size === "lg" && "app-seg--lg", className)}>
      {options.map((o) => (
        <button key={o.value} type="button" className="app-seg__opt" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** a container that keeps toasts above the tab bar / action bar; render your toaster inside it */
export const ToastAnchor = ({ children }: { children: ReactNode }) => <div className="app-toast-anchor">{children}</div>;
