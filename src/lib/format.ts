import type { Cafe, Hours, Price } from "../types";

export const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
export const DAY_SHORT = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

// "07:30" -> "7:30am"
export const fmtTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const ap = h >= 12 ? "pm" : "am";
  const hh = h % 12 || 12;
  return m ? `${hh}:${String(m).padStart(2, "0")}${ap}` : `${hh}${ap}`;
};

export const fmtHours = (h: Hours[number] | undefined) => (h === undefined ? "not listed" : h ? `${fmtTime(h.open)} – ${fmtTime(h.close)}` : "closed");

export interface OpenState {
  open: boolean;
  label: string; // "open until 5pm" / "opens 8am tomorrow" / "closed today"
}

export const openState = (cafe: Cafe, now = new Date()): OpenState => {
  if (!cafe.hours.length) return { open: false, label: "hours not listed" };
  const d = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const today = cafe.hours[d];
  if (today && mins >= toMin(today.open) && mins < toMin(today.close)) {
    return { open: true, label: `open until ${fmtTime(today.close)}` };
  }
  if (today && mins < toMin(today.open)) return { open: false, label: `opens ${fmtTime(today.open)}` };
  for (let i = 1; i <= 7; i++) {
    const nd = (d + i) % 7;
    const h = cafe.hours[nd];
    if (h) return { open: false, label: `opens ${fmtTime(h.open)} ${i === 1 ? "tomorrow" : DAY_SHORT[nd]}` };
  }
  return { open: false, label: "closed" };
};

export const priceLabel = (p: Price | null) => "$".repeat(p ?? 0);

export const money = (n: number) => `$${n % 1 === 0 ? n : n.toFixed(2)}`;

// relative time, lowercase: "just now", "5m", "3h", "2d", "sep 12"
export const timeAgo = (iso: string, now = new Date()) => {
  const s = Math.max(0, (now.getTime() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString("en-us", { month: "short", day: "numeric" }).toLowerCase();
};

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-us", { month: "long", day: "numeric", year: "numeric" }).toLowerCase();

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
