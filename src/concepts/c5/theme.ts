import type { NavigateFunction } from "react-router-dom";

// concept 5 · social coffee club: shared constants and tiny helpers.

export const BASE = "/concept/5";

/** build an in-concept href: to("cafe/c-fern") -> "/concept/5/cafe/c-fern" */
export const to = (sub = "") => (sub ? `${BASE}/${sub.replace(/^\//, "")}` : BASE);

/** join class names, skipping falsy bits */
export const cx = (...xs: Array<string | false | null | undefined>) => xs.filter(Boolean).join(" ");

/** stable small hash so demo numbers look alive but never jump */
export const hash = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

export const CITIES = ["new york", "los angeles", "san francisco"] as const;

/** "maya", "maya and june", "maya, june and 2 more" */
export const nameList = (names: string[]) => {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  if (names.length === 3) return `${names[0]}, ${names[1]} and ${names[2]}`;
  return `${names[0]}, ${names[1]} and ${names.length - 2} more`;
};

export const firstName = (name: string) => name.split(" ")[0];

/** demo share: copies an absolute link to an in-concept path */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
export const absolute = (sub: string) => `${window.location.origin}${to(sub)}`;

// shared tailwind recipes (kept as strings so the class names stay greppable)
export const btn = {
  base: "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[transform,background-color,color,border-color] duration-150 active:scale-[.96] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100",
  primary: "bg-(--ember) text-(--ember-ink) hover:bg-[#ff9c5a]",
  peri: "bg-(--peri) text-[#0b1020] hover:bg-[#93b4ff]",
  ghost: "border border-(--line) bg-transparent text-(--ink) hover:border-(--line-2) hover:bg-(--s2)",
  soft: "bg-(--s2) text-(--ink) hover:bg-(--s3)",
  danger: "border border-[#5a2a30] bg-[#2a1619] text-(--danger) hover:bg-[#3a1c21]",
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-[14px]",
  lg: "h-12 px-5 text-[15px]",
};

/** go back inside the app when there is history, otherwise to a sensible in-concept page */
export const goBack = (navigate: NavigateFunction, fallback: string) => {
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
  if (idx > 0) navigate(-1);
  else navigate(fallback);
};
