// concept 2 phone app: kit theme + class recipes. same palette as desktop (theme.ts), translated
// into an ios-native register: frosted white bars, hairlines, one deep green accent.
import type { CSSProperties } from "react";
import { C } from "../theme";

export { C };

/** css variables consumed by the native app kit (src/components/app/app.css) */
export const shellVars = {
  "--app-bg": C.bg,
  "--app-fg": C.ink,
  "--app-muted": C.muted,
  "--app-bar-bg": "rgba(255,255,255,0.82)",
  "--app-bar-border": "rgba(17,17,17,0.12)",
  "--app-accent": C.accent,
  "--app-tab-inactive": "#9a9a9a",
  "--app-sheet-bg": C.bg,
  "--app-backdrop": "rgba(17,17,17,0.32)",
  "--app-title-font": "var(--font-display)",
  "--app-title-size": "40px",
  "--app-title-weight": "400",
  "--app-radius": "16px",
  "--app-seg-bg": "#efeeec",
  "--app-seg-on": "#ffffff",
  "--app-press": "rgba(17,17,17,0.045)",
  "--app-badge": C.accent,
  "--ring": C.accent,
  "--sk-a": "#efedeb",
  "--sk-b": "#f7f6f4",
} as CSSProperties;

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/** the serif title that appears in the bar once a large title collapses */
export const barTitle = "font-display text-[20px] leading-none tracking-[-0.01em]";

// buttons: 44-48px tall, pressed = scale .97, 150ms
export const pbtn = {
  primary: "c2p-press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1f6f4a] px-5 text-[16px] font-semibold text-white active:bg-[#195c3d]",
  dark: "c2p-press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#111] px-5 text-[16px] font-semibold text-white active:bg-[#2a2a2a]",
  ghost: "c2p-press inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#e7e5e4] bg-white px-5 text-[16px] font-medium text-[#111] active:bg-[#f2f1ef]",
  small: "c2p-press inline-flex h-9 min-w-[44px] items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-semibold",
  text: "c2p-press inline-flex h-11 items-center justify-center px-2 text-[16px] font-medium text-[#1f6f4a] active:opacity-60",
  danger: "c2p-press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#9b2c2c] px-5 text-[16px] font-semibold text-white",
};

export const chipCls = (on: boolean) =>
  cx(
    "c2p-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[14px]",
    on ? "border-[#111] bg-[#111] text-white" : "border-[#e7e5e4] bg-white text-[#111] active:bg-[#f2f1ef]",
  );

/** text fields: 16px+ so ios never zooms */
export const fieldCls =
  "h-12 w-full rounded-xl border border-[#e7e5e4] bg-white px-4 text-[16px] text-[#111] placeholder:text-[#a3a3a3] transition-[border-color,box-shadow] duration-150 focus:border-[#1f6f4a] focus:shadow-[0_0_0_3px_rgba(31,111,74,0.14)] focus-visible:outline-none";

/** small muted section label above grouped lists (no uppercase: hierarchy comes from size + grey) */
export const groupLabel = "px-5 pb-2 text-[13px] text-[#6b6b6b]";
