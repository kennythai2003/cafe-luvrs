import type { Place } from "./api";
import type { ApiCafe } from "./types";

export const CITIES = ["san francisco", "los angeles", "new york"];

export const kindOf = (c: ApiCafe) => c.kind.replaceAll("_", " ");
export const addressOf = (c: ApiCafe) => [c.address, c.city, c.region?.replace(/^US-/i, "")].filter(Boolean).join(", ");
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

export function milesBetween(a: Place, b: Place) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}
export const milesLabel = (miles: number) => (miles < 0.1 ? "right here" : `${miles < 10 ? miles.toFixed(1) : Math.round(miles)} mi`);

export function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
