// heart-save with a bouncy pop and a css-only sparkle burst. toasts offer an undo.
import { useState, type MouseEvent } from "react";
import { Heart } from "lucide-react";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe } from "../../../types";
import { cx } from "../theme";

const BURST = ["#ff6b8b", "#f2b35a", "#7cc36b", "#6f7cff", "#ff6b8b", "#f2b35a", "#7cc36b", "#6f7cff"];

export function useSaveToggle() {
  const { toggleSave } = useStore();
  const { toast } = useToasts();
  return (cafe: Cafe) => {
    const now = toggleSave(cafe.id);
    toast(now ? `${cafe.name} is in your stash` : `${cafe.name} left your stash`, {
      tone: now ? "success" : "info",
      action: { label: "undo", onClick: () => toggleSave(cafe.id) },
    });
    return now;
  };
}

export function SaveHeart({ cafe, variant = "round", className }: { cafe: Cafe; variant?: "round" | "pill"; className?: string }) {
  const { isSaved } = useStore();
  const save = useSaveToggle();
  const saved = isSaved(cafe.id);
  const [burst, setBurst] = useState(0); // bump to replay the animation

  const onClick = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const now = save(cafe);
    if (now) setBurst((b) => b + 1);
  };

  const icon = (
    <span className="relative grid place-items-center">
      <Heart key={`h${burst}`} size={variant === "pill" ? 20 : 19} strokeWidth={2.4} className={cx(burst > 0 && saved && "pop")} fill={saved ? "#ff6b8b" : "transparent"} color={saved ? "#2d1b12" : "currentColor"} aria-hidden />
      {burst > 0 && saved && (
        <span key={`b${burst}`} className="burst pointer-events-none absolute inset-0" aria-hidden>
          {BURST.map((c, i) => (
            <i key={i} style={{ ["--a" as string]: `${i * 45}deg`, backgroundColor: c, animationDelay: `${(i % 2) * 40}ms` }} />
          ))}
        </span>
      )}
    </span>
  );

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cx(
          "squish press-shadow inline-flex h-12 items-center gap-2 rounded-full border-2 border-[#2d1b12] px-5 font-play text-[16px] font-semibold shadow-[3px_3px_0_#2d1b12]",
          saved ? "bg-[#ffb3c3]" : "bg-white hover:bg-[#ffe3e9]",
          className,
        )}
      >
        {icon}
        {saved ? "saved with luv" : "save it"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `remove ${cafe.name} from your stash` : `save ${cafe.name} to your stash`}
      className={cx("squish grid size-11 place-items-center rounded-full border-2 border-[#2d1b12] shadow-[2px_2px_0_#2d1b12]", saved ? "bg-[#ffb3c3]" : "bg-white hover:bg-[#ffe3e9]", className)}
    >
      {icon}
    </button>
  );
}
