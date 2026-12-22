// hand-made inline svg stickers. each shape is drawn twice: once as a fat white silhouette
// (the die-cut sticker border), then in colour with a chunky espresso outline on top.
import type { ReactNode } from "react";
import { cx } from "./theme";

export type StickerId = "cup" | "croissant" | "heart" | "sparkle" | "leaf" | "cat" | "sun" | "laptop";

const ESP = "#2d1b12";

// paint helper: in silhouette mode every colour becomes white and strokes get fat
interface Paint {
  f: (c: string) => string;
  sw: (w: number) => number;
}

const SHAPES: Record<StickerId, (p: Paint) => ReactNode> = {
  cup: ({ f, sw }) => (
    <>
      <path d="M24 6 q-4 4 0 8 q4 4 0 8" fill="none" stroke={f("#b58b6a")} strokeWidth={sw(2.5)} />
      <path d="M34 4 q-4 4 0 8 q4 4 0 8" fill="none" stroke={f("#b58b6a")} strokeWidth={sw(2.5)} />
      <path d="M44 31 h3 a7 7 0 0 1 0 14 h-4" fill="none" stroke={f(ESP)} strokeWidth={sw(3)} />
      <path d="M12 26 h34 v12 a17 17 0 0 1 -17 17 a17 17 0 0 1 -17 -17 z" fill={f("#f2b35a")} stroke={f(ESP)} strokeWidth={sw(2.5)} />
      <path d="M12 30 h34" stroke={f("#fff6e9")} strokeWidth={sw(3)} />
      <circle cx="23" cy="39" r="1.9" fill={f(ESP)} />
      <circle cx="35" cy="39" r="1.9" fill={f(ESP)} />
      <path d="M26 44 q3 3 6 0" fill="none" stroke={f(ESP)} strokeWidth={sw(2)} />
      <circle cx="19" cy="44" r="2.2" fill={f("#ff9db2")} />
      <circle cx="39" cy="44" r="2.2" fill={f("#ff9db2")} />
    </>
  ),
  croissant: ({ f, sw }) => (
    <>
      <path d="M6 42 C 8 20, 56 20, 58 42 C 52 37, 47 38, 45 43 C 41 32, 23 32, 19 43 C 17 38, 12 37, 6 42 Z" fill={f("#f2b35a")} stroke={f(ESP)} strokeWidth={sw(2.5)} />
      <path d="M23 29 l4 11 M32 26 v13 M41 29 l-4 11" fill="none" stroke={f(ESP)} strokeWidth={sw(2)} />
      <path d="M14 33 q3 -5 8 -7" fill="none" stroke={f("#fff3d6")} strokeWidth={sw(2.2)} />
    </>
  ),
  heart: ({ f, sw }) => (
    <>
      <path d="M32 55 C 12 41, 5 29, 13 18 C 20 9, 29 13, 32 20 C 35 13, 44 9, 51 18 C 59 29, 52 41, 32 55 Z" fill={f("#ff6b8b")} stroke={f(ESP)} strokeWidth={sw(2.5)} />
      <path d="M17 24 q2 -6 8 -7" fill="none" stroke={f("#fff")} strokeWidth={sw(3)} />
    </>
  ),
  sparkle: ({ f, sw }) => (
    <>
      <path d="M30 6 C 32 22, 37 28, 54 30 C 37 32, 32 38, 30 56 C 28 38, 23 32, 6 30 C 23 28, 28 22, 30 6 Z" fill={f("#ffd34d")} stroke={f(ESP)} strokeWidth={sw(2.5)} />
      <path d="M50 6 C 51 11, 53 13, 58 14 C 53 15, 51 17, 50 22 C 49 17, 47 15, 42 14 C 47 13, 49 11, 50 6 Z" fill={f("#6f7cff")} stroke={f(ESP)} strokeWidth={sw(2)} />
    </>
  ),
  leaf: ({ f, sw }) => (
    <>
      <path d="M10 54 C 10 27, 28 10, 56 8 C 56 35, 38 54, 10 54 Z" fill={f("#7cc36b")} stroke={f(ESP)} strokeWidth={sw(2.5)} />
      <path d="M12 52 C 24 40, 34 30, 48 16 M26 38 l-1 -9 M34 30 l7 1 M22 43 l8 1" fill="none" stroke={f(ESP)} strokeWidth={sw(2)} />
    </>
  ),
  cat: ({ f, sw }) => (
    <>
      <path d="M13 24 L16 8 L28 17 Q32 16 36 17 L48 8 L51 24 Q57 34 52 44 Q46 55 32 55 Q18 55 12 44 Q7 34 13 24 Z" fill={f("#f9e3c4")} stroke={f(ESP)} strokeWidth={sw(2.5)} />
      <path d="M18 13 l1 7 l5 -2 z M46 13 l-1 7 l-5 -2 z" fill={f("#ffb3c3")} />
      <path d="M22 34 q2 -3 4 0 M38 34 q2 -3 4 0" fill="none" stroke={f(ESP)} strokeWidth={sw(2.2)} />
      <path d="M30 40 h4 l-2 2.5 z" fill={f("#ff6b8b")} stroke={f(ESP)} strokeWidth={sw(1.2)} />
      <path d="M32 42.5 q-2 3 -5 2 M32 42.5 q2 3 5 2 M8 38 l10 1 M8 44 l10 -2 M56 38 l-10 1 M56 44 l-10 -2" fill="none" stroke={f(ESP)} strokeWidth={sw(1.6)} />
    </>
  ),
  sun: ({ f, sw }) => (
    <>
      <g stroke={f(ESP)} strokeWidth={sw(3)}>
        <path d="M32 4 v8 M32 52 v8 M4 32 h8 M52 32 h8 M12 12 l6 6 M46 46 l6 6 M52 12 l-6 6 M12 52 l6 -6" />
      </g>
      <circle cx="32" cy="32" r="15" fill={f("#ffd34d")} stroke={f(ESP)} strokeWidth={sw(2.5)} />
      <path d="M26 30 q2 -3 4 0 M34 30 q2 -3 4 0 M27 36 q5 5 10 0" fill="none" stroke={f(ESP)} strokeWidth={sw(2)} />
    </>
  ),
  laptop: ({ f, sw }) => (
    <>
      <rect x="12" y="12" width="40" height="28" rx="4" fill={f("#6f7cff")} stroke={f(ESP)} strokeWidth={sw(2.5)} />
      <rect x="17" y="17" width="30" height="18" rx="2" fill={f("#e5e7ff")} />
      <path d="M32 31 c-6 -4 -7 -7 -4.5 -9 c1.8 -1.3 3.6 -0.3 4.5 1.2 c0.9 -1.5 2.7 -2.5 4.5 -1.2 c2.5 2 1.5 5 -4.5 9 z" fill={f("#ff6b8b")} />
      <path d="M5 44 h54 l-4 8 h-46 z" fill={f("#fde9c8")} stroke={f(ESP)} strokeWidth={sw(2.5)} />
      <path d="M27 47 h10" stroke={f(ESP)} strokeWidth={sw(2)} />
    </>
  ),
};

// mood words that go with each sticker when it is slapped on a cafe
export const STICKERS: Array<{ id: StickerId; label: string }> = [
  { id: "heart", label: "luv it" },
  { id: "cup", label: "cozy cup" },
  { id: "croissant", label: "pastry heaven" },
  { id: "leaf", label: "matcha moment" },
  { id: "sparkle", label: "pure magic" },
  { id: "cat", label: "cat-nap calm" },
  { id: "sun", label: "sunny spot" },
  { id: "laptop", label: "laptop day" },
];
export const stickerLabel = (id: StickerId) => STICKERS.find((s) => s.id === id)?.label ?? id;

interface StickerProps {
  id: StickerId;
  size?: number;
  tilt?: number;
  className?: string;
  /** decorative by default; pass a label when the sticker carries meaning on its own */
  label?: string;
}

export function Sticker({ id, size = 48, tilt = 0, className, label }: StickerProps) {
  const draw = SHAPES[id];
  const white: Paint = { f: () => "#fff", sw: (w) => w + 7 };
  const colour: Paint = { f: (c) => c, sw: (w) => w };
  return (
    <svg
      viewBox="-4 -4 72 72"
      width={size}
      height={size}
      className={cx("wiggle shrink-0 overflow-visible drop-shadow-[2px_3px_0_rgba(45,27,18,0.22)]", className)}
      style={{ ["--tilt" as string]: `${tilt}deg` }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g>{draw(white)}</g>
      <g>{draw(colour)}</g>
    </svg>
  );
}

// deterministic little tilt so stickers look hand-placed but never jump between renders
export const tiltFor = (seed: string, range = 16) => {
  const n = [...seed].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7);
  return (n % (range * 2 + 1)) - range;
};
