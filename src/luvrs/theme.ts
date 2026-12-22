// the app's links, tokens and shared class recipes. colours are defined in app.css.

export const base = "/";
export const to = (sub = "") => `/${sub.replace(/^\//, "")}`;
export const cafeHref = (c: { id: string } | string) => to(`cafe/${typeof c === "string" ? c : c.id}`);
export const userHref = (id: string, meId: string) => (id === meId ? to("me") : to(`people/${id}`));

export const C = {
  bg: "var(--paper)",
  ink: "var(--ink)",
  muted: "var(--muted)",
  faint: "var(--faint)",
  line: "var(--rule)",
  wash: "var(--paper-lo)",
  accent: "var(--seal)",
  accentWash: "var(--paper-lo)",
};

export const CITIES = ["new york", "los angeles", "san francisco"] as const;

// shared class recipes. transitions are 150-200ms, pressed state scales to .98.
export const press = "transition-[color,background-color,border-color,opacity,transform] duration-150 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

export const btn = {
  primary: `inline-flex h-10 items-center justify-center gap-2 rounded-full bg-(--ink) px-5 text-[14px] font-medium text-(--paper-hi) hover:bg-(--ink-2) ${press}`,
  accent: `inline-flex h-10 items-center justify-center gap-2 rounded-full bg-(--ink-2) px-5 text-[14px] font-medium text-(--paper-hi) hover:bg-(--ink) ${press}`,
  ghost: `inline-flex h-10 items-center justify-center gap-2 rounded-full border border-(--rule) bg-(--paper-hi) px-4 text-[14px] font-medium text-(--ink) hover:border-(--ink) ${press}`,
  quiet: `inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-(--muted) hover:bg-(--paper-lo) hover:text-(--ink) ${press}`,
  icon: `inline-grid h-10 w-10 place-items-center rounded-full text-(--ink) hover:bg-(--paper-lo) ${press}`,
  danger: `inline-flex h-10 items-center justify-center gap-2 rounded-full bg-(--danger) px-5 text-[14px] font-medium text-(--paper-hi) hover:bg-(--danger-2) ${press}`,
};

// small section labels are handwritten notes in red ink
export const label = "font-hand text-[20px] leading-tight text-(--seal)";

// underline-on-hover link
export const link = "underline decoration-transparent decoration-1 underline-offset-4 transition-[text-decoration-color] duration-150 hover:decoration-current";

export const serif = "font-journal font-normal tracking-[-0.01em]";

export const chip = (on: boolean) =>
  `inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] ${press} ${
    on ? "border-(--ink) bg-(--ink) text-(--paper-hi)" : "border-(--rule) bg-(--paper-hi) text-(--ink) hover:border-(--ink)"
  }`;

export const input =
  "h-11 w-full rounded-xl border border-(--rule) bg-(--paper-hi) px-3.5 text-[15px] text-(--ink) placeholder:text-(--faint) transition-colors duration-150 hover:border-(--rule-2) focus:border-(--seal) focus:shadow-[0_0_0_3px_rgba(184,53,43,0.14)] focus-visible:outline-none";
