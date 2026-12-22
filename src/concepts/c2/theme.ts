// concept 2 "modern specialty": tokens and shared class recipes.
// palette: near-white paper, true-black ink, two greys, one deep green accent.

export const base = "/concept/2";
export const to = (sub = "") => (sub ? `${base}/${sub.replace(/^\//, "")}` : base);
export const cafeHref = (c: { id: string } | string) => to(`cafe/${typeof c === "string" ? c : c.id}`);
export const userHref = (id: string, meId: string) => (id === meId ? to("me") : to(`people/${id}`));

export const C = {
  bg: "#fafaf9",
  ink: "#111111",
  muted: "#6b6b6b",
  faint: "#a3a3a3",
  line: "#e7e5e4",
  wash: "#f2f1ef",
  accent: "#1f6f4a",
  accentWash: "#e8f1ec",
};

// css custom properties set on the concept root (consumed by global focus ring + skeletons)
export const rootVars = {
  "--ring": C.accent,
  "--sk-a": "#efedeb",
  "--sk-b": "#f7f6f4",
} as Record<string, string>;

export const CITIES = ["new york", "los angeles", "san francisco"] as const;

// shared class recipes. transitions are 150-200ms, pressed state scales to .98.
export const press = "transition-[color,background-color,border-color,opacity,transform] duration-150 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

export const btn = {
  primary: `inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#111] px-5 text-[14px] font-medium text-white hover:bg-[#2a2a2a] ${press}`,
  accent: `inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#1f6f4a] px-5 text-[14px] font-medium text-white hover:bg-[#195c3d] ${press}`,
  ghost: `inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#e7e5e4] bg-white px-4 text-[14px] font-medium text-[#111] hover:border-[#111] ${press}`,
  quiet: `inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[#6b6b6b] hover:bg-[#f2f1ef] hover:text-[#111] ${press}`,
  icon: `inline-grid h-10 w-10 place-items-center rounded-full text-[#111] hover:bg-[#f2f1ef] ${press}`,
  danger: `inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#9b2c2c] px-5 text-[14px] font-medium text-white hover:bg-[#832424] ${press}`,
};

// labels: no uppercase allowed, so hierarchy comes from size + tracking + grey
export const label = "text-[11px] font-medium tracking-[0.14em] text-[#6b6b6b]";

// underline-on-hover link
export const link = "underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-150 hover:decoration-current";

export const serif = "font-display font-normal tracking-[-0.01em]";

export const chip = (on: boolean) =>
  `inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] ${press} ${
    on ? "border-[#111] bg-[#111] text-white" : "border-[#e7e5e4] bg-white text-[#111] hover:border-[#111]"
  }`;

export const input =
  "h-11 w-full rounded-xl border border-[#e7e5e4] bg-white px-3.5 text-[15px] text-[#111] placeholder:text-[#a3a3a3] transition-colors duration-150 hover:border-[#cfccc9] focus:border-[#1f6f4a] focus:shadow-[0_0_0_3px_rgba(31,111,74,0.14)] focus-visible:outline-none";
