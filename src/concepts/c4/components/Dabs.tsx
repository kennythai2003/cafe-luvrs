import type { ButtonHTMLAttributes, ReactNode } from "react";
import { DAB_SETS, dabFor, type DabSet } from "../theme";

// The concept's signature mark: a little cluster of short, rounded brush dabs in unmixed,
// complementary colours, the way a broken-colour painter lays orange next to violet.
// Used as dividers, list markers, chip dots, ratings and toast markers.

const STROKES: Array<[number, number, number, number, number]> = [
  // x1, y1, x2, y2, width (in a 48 x 16 box)
  [4, 10, 11, 6, 4.2],
  [14, 11, 21, 8, 3.6],
  [22, 5, 29, 4, 3.8],
  [31, 11, 38, 7, 3.4],
  [39, 6, 45, 9, 3.2],
];

export function Dabs({ set = "dusk", count = 4, className = "", size = 48 }: { set?: DabSet; count?: 3 | 4 | 5; className?: string; size?: number }) {
  const colors = DAB_SETS[set];
  const w = count === 3 ? 32 : count === 4 ? 40 : 48;
  return (
    <svg viewBox={`0 0 ${w} 16`} width={(size * w) / 48} height={(size * 16) / 48} className={className} aria-hidden focusable="false">
      {STROKES.slice(0, count).map(([x1, y1, x2, y2, sw], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={colors[i % colors.length]} strokeWidth={sw} strokeLinecap="round" />
      ))}
    </svg>
  );
}

// a single dab, for chip dots and list markers
export function Dab({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 14 8" width={14} height={8} className={`shrink-0 ${className}`} aria-hidden focusable="false">
      <line x1={2.5} y1={5.5} x2={11.5} y2={2.5} stroke={color} strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
}

// a centred divider with a dab cluster between two hairlines
export function DabRule({ set = "dusk", className = "" }: { set?: DabSet; className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden>
      <span className="h-px flex-1 bg-(--ink)/15" />
      <Dabs set={set} count={5} size={44} />
      <span className="h-px flex-1 bg-(--ink)/15" />
    </div>
  );
}

// a toggle chip with its own stable dab colour. pressed chips fill with ink, keeping the dab.
interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  pressed?: boolean;
  dab?: string;
  children?: ReactNode;
  size?: "sm" | "md";
}
export function DabChip({ label, pressed, dab, children, size = "md", className = "", ...rest }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border font-manrope transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
        size === "sm" ? "h-8 px-3 text-[12px]" : "h-9 px-3.5 text-[13px]"
      } ${
        pressed
          ? "border-(--ink) bg-(--ink) text-(--linen) hover:bg-(--violet) hover:border-(--violet)"
          : "border-(--ink)/20 bg-(--linen) text-(--ink) hover:border-(--ink)/50 hover:bg-(--linen-2) active:bg-(--linen-3)"
      } ${className}`}
      {...rest}
    >
      <Dab color={dab ?? dabFor(label)} />
      <span>{label}</span>
      {children}
    </button>
  );
}

// a static tag: same dab language, no interaction
export function DabTag({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-(--linen-2) px-2.5 py-1 font-manrope text-[12px] text-(--ink-2) ${className}`}>
      <Dab color={dabFor(label)} />
      {label}
    </span>
  );
}

// optional rating as a row of dabs: filled dabs in colour, the rest as faint marks. never a headline.
export function DabRating({ value, className = "" }: { value?: number; className?: string }) {
  if (!value) return null;
  const colors = ["#e98a4f", "#4b4a8c", "#f2c46d", "#c64b4b", "#a99bd8"];
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={`rated ${value} of 5`}>
      {colors.map((c, i) => (
        <Dab key={i} color={i < value ? c : "rgba(36,33,58,.14)"} />
      ))}
    </span>
  );
}
