// "slap a sticker": a mood reaction you stick on a cafe. demo only, kept in this browser.
import { useState } from "react";
import { Sticker as StickerIcon } from "lucide-react";
import { useToasts } from "../../../store/Toasts";
import type { Cafe } from "../../../types";
import { useSlappedStickers } from "../localState";
import { STICKERS, Sticker, tiltFor } from "../stickers";
import { cx } from "../theme";
import { Popover } from "./overlay";
import { Button, btnClass } from "./ui";

export function SlapStickerButton({ cafe, align = "left" }: { cafe: Cafe; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const { forCafe, toggle, max } = useSlappedStickers();
  const { toast } = useToasts();
  const mine = forCafe(cafe.id);

  const slap = (id: (typeof STICKERS)[number]["id"], label: string) => {
    const now = toggle(cafe.id, id);
    toast(now ? `slapped “${label}” on ${cafe.name}` : `peeled off “${label}”`, { tone: now ? "success" : "info", action: { label: "undo", onClick: () => toggle(cafe.id, id) } });
  };

  return (
    <div className="relative">
      <button
        type="button"
        data-popover-trigger
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className={cx(btnClass("caramel", { sticker: true }), "wiggle-parent h-12")}
      >
        <StickerIcon size={18} className="wiggle" aria-hidden />
        {mine.length ? `${mine.length} ${mine.length === 1 ? "sticker" : "stickers"}` : "slap a sticker"}
      </button>
      <Popover open={open} onClose={() => setOpen(false)} label="slap a sticker" align={align}>
        <p className="font-play text-[18px] font-bold">how does it make you feel?</p>
        <p className="text-[13px] text-[#2d1b12]/60">
          pick up to {max}. they show up on {cafe.name}'s cards. <span className="font-bold">demo: saved in this browser only.</span>
        </p>
        <ul className="mt-3 grid grid-cols-4 gap-2">
          {STICKERS.map((s) => {
            const on = mine.includes(s.id);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => slap(s.id, s.label)}
                  className={cx("wiggle-parent squish flex w-full flex-col items-center gap-1 rounded-2xl p-2 text-center", on ? "bg-[#fdecd0] shadow-[0_0_0_2px_#2d1b12]" : "hover:bg-[#2d1b12]/[0.05]")}
                >
                  <Sticker id={s.id} size={44} tilt={on ? tiltFor(cafe.id + s.id, 14) : 0} />
                  <span className="font-round text-[11.5px] leading-tight font-bold">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex justify-end">
          <Button tone="espresso" size="sm" onClick={() => setOpen(false)}>
            done
          </Button>
        </div>
      </Popover>
    </div>
  );
}
