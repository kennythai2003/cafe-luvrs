// the journal touches: ink paintings, rubber stamps, handwriting and the printed menu card.
import type { ReactNode } from "react";
import { ArtCanvas, sumiBeans, sumiCafe, sumiCup, sumiMatcha, sumiSprig, type Piece } from "../art";
import { money } from "../lib/format";
import type { Cafe } from "../types";

const PAPER = "#f3ede0"; // matches --paper

// created once: each painting caches its finished frame
export const ART = { cup: sumiCup(PAPER), beans: sumiBeans(PAPER), sprig: sumiSprig(PAPER), cafe: sumiCafe(PAPER), matcha: sumiMatcha(PAPER) };

export function Painting({ piece, className = "" }: { piece: Piece; className?: string }) {
  return (
    <div className={`lv-painting ${className}`} aria-hidden>
      <ArtCanvas piece={piece} />
    </div>
  );
}

export function Hand({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-hand text-(--muted) ${className}`}>{children}</span>;
}

/** vibe words pressed into the page; the cafe's own words in ink, reviewers' words in red */
export function Stamps({ cafe, vibes }: { cafe: Cafe; vibes: string[] }) {
  const own = cafe.atmosphere as string[];
  const words = [...own, ...vibes.filter((v) => !own.includes(v))].slice(0, 7);
  if (!words.length) return <Hand className="text-[20px]">nobody has said yet</Hand>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {words.map((v, i) => (
        <li key={v} className={i % 2 ? "rotate-1" : "-rotate-1"}>
          <span className={`inline-flex rounded-[3px] border-[1.5px] px-2 py-px font-journal text-[13px] ${i < own.length ? "border-(--ink-2)/45 text-(--ink-2)" : "border-(--seal)/70 text-(--seal)"}`}>{v}</span>
        </li>
      ))}
    </ul>
  );
}

export function MenuCard({ cafe }: { cafe: Cafe }) {
  return (
    <section aria-label={`menu at ${cafe.name}`} className="border border-(--ink-2)/60 bg-(--paper-hi) p-1.5">
      <div className="border border-(--ink-2)/30 px-4 py-7 md:px-10">
        <p className="text-center font-journal text-[13px] tracking-[0.3em] text-(--muted)">the menu</p>
        <p className="mt-1 text-center font-journal text-[27px] italic leading-tight">{cafe.name}</p>
        <div className="mt-6 grid gap-x-10 gap-y-7 md:grid-cols-2">
          {cafe.menu.map((s) => (
            <div key={s.title}>
              <h3 className="mb-2 border-b border-(--rule) pb-1 font-journal text-[15px] tracking-[0.12em] text-(--seal)">{s.title}</h3>
              <ul className="space-y-2.5">
                {s.items.map((it) => (
                  <li key={it.name}>
                    <div className="flex items-baseline font-journal text-[16px] text-(--ink-2)">
                      <span>
                        {it.name}
                        {it.signature && <span className="ml-1.5 font-hand text-[18px] text-(--seal)">house fave</span>}
                      </span>
                      <span aria-hidden className="lv-leader" />
                      <span className="tabular-nums">{money(it.price)}</span>
                    </div>
                    {it.note && <p className="text-[13px] italic text-(--faint)">{it.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
