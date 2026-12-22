import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";

// ---------------------------------------------------------------- is this a phone?
// Phones (< 768px) get the native-app shells; tablet and desktop keep the responsive web layouts.
const PHONE = "(max-width: 767px)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export const useIsPhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => false);

// ---------------------------------------------------------------- status bar colour
// Sets <meta name="theme-color">, which tints the browser / status bar on phones, and restores it.
export function useThemeColor(color: string) {
  useEffect(() => {
    let m = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!m) {
      m = document.createElement("meta");
      m.name = "theme-color";
      document.head.appendChild(m);
    }
    const prev = m.content;
    m.content = color;
    return () => {
      m!.content = prev;
    };
  }, [color]);
}

// ---------------------------------------------------------------- scroll position
// How far the page has scrolled, for collapsing large titles and solidifying transparent bars.
export function useScrollY() {
  const [y, setY] = useState(() => (typeof window === "undefined" ? 0 : window.scrollY));
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setY(window.scrollY));
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  return y;
}

// ---------------------------------------------------------------- navigation direction
// "push" when going deeper, "pop" on back: screens slide the right way, like a native stack.
export function useNavDirection(): "push" | "pop" | "none" {
  const type = useNavigationType();
  return type === "POP" ? "pop" : type === "PUSH" ? "push" : "none";
}

// back that never leaves the app: falls back to a given route when there is no history to pop
export function useBack(fallback: string) {
  const nav = useNavigate();
  const loc = useLocation();
  return () => {
    if (loc.key !== "default" && window.history.length > 1) nav(-1);
    else nav(fallback, { replace: true });
  };
}

// ---------------------------------------------------------------- scroll lock (for sheets)
let locks = 0;
export function useScrollLock(on: boolean) {
  useEffect(() => {
    if (!on) return;
    locks += 1;
    const y = window.scrollY;
    const b = document.body.style;
    if (locks === 1) {
      b.position = "fixed";
      b.top = `-${y}px`;
      b.left = "0";
      b.right = "0";
    }
    return () => {
      locks -= 1;
      if (locks === 0) {
        b.position = "";
        b.top = "";
        b.left = "";
        b.right = "";
        window.scrollTo(0, y);
      }
    };
  }, [on]);
}

// ---------------------------------------------------------------- remember scroll per screen
// Coming back to a list puts you where you were, like a native navigation stack.
const positions = new Map<string, number>();
export function useRestoreScroll() {
  const { key } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    // a replace (search typing, filters, tabs in the url) keeps the scroll where it is
    if (type === "REPLACE") return () => positions.set(key, window.scrollY);
    const y = type === "POP" ? positions.get(key) ?? 0 : 0;
    // after the new screen has laid out (and after the global scroll-to-top)
    const raf = requestAnimationFrame(() => window.scrollTo(0, y));
    return () => {
      cancelAnimationFrame(raf);
      positions.set(key, window.scrollY);
    };
  }, [key, type]);
}
