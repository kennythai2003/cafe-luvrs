// tab bar glyphs: outline when inactive, filled when active (like sf symbols' .fill variants).
// drawn here rather than with lucide so the filled states are real shapes, not stroked outlines.
const svg = { width: 25, height: 25, viewBox: "0 0 24 24", "aria-hidden": true } as const;
const line = { stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function HomeGlyph({ on }: { on: boolean }) {
  return (
    <svg {...svg}>
      <path d="M3.8 10.4 12 3.8l8.2 6.6V19.6a1.2 1.2 0 0 1-1.2 1.2h-4.3v-6.1H9.3v6.1H5a1.2 1.2 0 0 1-1.2-1.2z" fill={on ? "currentColor" : "none"} {...line} />
    </svg>
  );
}

export function SearchGlyph({ on }: { on: boolean }) {
  return (
    <svg {...svg}>
      <circle cx="10.8" cy="10.8" r="6.6" fill="none" {...line} strokeWidth={on ? 2.6 : 1.7} />
      <path d="m15.8 15.8 4.6 4.6" fill="none" {...line} strokeWidth={on ? 2.6 : 1.7} />
    </svg>
  );
}

export function ListsGlyph({ on }: { on: boolean }) {
  return (
    <svg {...svg}>
      <path d="M6.2 3.8h11.6a.9.9 0 0 1 .9.9v15.9l-6.7-4.4-6.7 4.4V4.7a.9.9 0 0 1 .9-.9z" fill={on ? "currentColor" : "none"} {...line} />
    </svg>
  );
}

export function ProfileGlyph({ on }: { on: boolean }) {
  return (
    <svg {...svg}>
      <circle cx="12" cy="8.2" r="4.1" fill={on ? "currentColor" : "none"} {...line} />
      <path d="M4.2 20.4c.5-4 3.8-6.4 7.8-6.4s7.3 2.4 7.8 6.4z" fill={on ? "currentColor" : "none"} {...line} />
    </svg>
  );
}
