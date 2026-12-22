// phone app: kit theme + class recipes. same palette as desktop, in an ios-native register:
// frosted paper bars, hairlines, red ink accents.
import type { CSSProperties } from "react";
import { C } from "../theme";

export { C };

/** css variables consumed by the native app kit (src/components/app/app.css) */
export const shellVars = {
  "--app-bg": C.bg,
  "--app-fg": C.ink,
  "--app-muted": C.muted,
  "--app-bar-bg": "rgba(248,244,234,0.86)",
  "--app-bar-border": "rgba(59,42,32,0.12)",
  "--app-accent": C.accent,
  "--app-tab-inactive": "var(--faint)",
  "--app-sheet-bg": C.bg,
  "--app-backdrop": "rgba(59,42,32,0.32)",
  "--app-title-font": "var(--font-journal)",
  "--app-title-size": "36px",
  "--app-title-weight": "400",
  "--app-radius": "16px",
  "--app-seg-bg": "var(--paper-lo)",
  "--app-seg-on": "var(--paper-hi)",
  "--app-press": "rgba(59,42,32,0.045)",
  "--app-badge": C.accent,
} as CSSProperties;

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/** the serif title that appears in the bar once a large title collapses */
export const barTitle = "font-journal text-[17px] leading-none tracking-[-0.01em]";

// buttons: 44-48px tall, pressed = scale .97, 150ms
export const pbtn = {
  primary: "lvp-press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-(--ink-2) px-5 text-[16px] font-semibold text-(--paper-hi) active:bg-(--ink)",
  dark: "lvp-press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-(--ink) px-5 text-[16px] font-semibold text-(--paper-hi) active:bg-(--ink-2)",
  ghost: "lvp-press inline-flex h-12 items-center justify-center gap-2 rounded-full border border-(--rule) bg-(--paper-hi) px-5 text-[16px] font-medium text-(--ink) active:bg-(--paper-lo)",
  small: "lvp-press inline-flex h-9 min-w-[44px] items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-semibold",
  text: "lvp-press inline-flex h-11 items-center justify-center px-2 text-[16px] font-medium text-(--seal) active:opacity-60",
  danger: "lvp-press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-(--danger) px-5 text-[16px] font-semibold text-(--paper-hi)",
};

export const chipCls = (on: boolean) =>
  cx(
    "lvp-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[14px]",
    on ? "border-(--ink) bg-(--ink) text-(--paper-hi)" : "border-(--rule) bg-(--paper-hi) text-(--ink) active:bg-(--paper-lo)",
  );

/** text fields: 16px+ so ios never zooms */
export const fieldCls =
  "h-12 w-full rounded-xl border border-(--rule) bg-(--paper-hi) px-4 text-[16px] text-(--ink) placeholder:text-(--faint) transition-[border-color,box-shadow] duration-150 focus:border-(--seal) focus:shadow-[0_0_0_3px_rgba(184,53,43,0.14)] focus-visible:outline-none";

/** small muted section label above grouped lists (no uppercase: hierarchy comes from size + grey) */
export const groupLabel = "px-5 pb-1 font-hand text-[20px] text-(--seal)";
