import { Bookmark } from "lucide-react";
import { useCallback } from "react";
import { getCafe } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";

// save / unsave with a gallery-label toast and an undo
export function useSaveToggle() {
  const { toggleSave } = useStore();
  const { toast } = useToasts();
  return useCallback(
    (cafeId: string) => {
      const name = getCafe(cafeId)?.name ?? "cafe";
      const now = toggleSave(cafeId);
      toast(now ? `${name} hung on your wishlist` : `${name} taken off your wishlist`, {
        action: { label: "undo", onClick: () => toggleSave(cafeId) },
      });
    },
    [toggleSave, toast],
  );
}

// round save button for photos ("over"), or a labelled pill for pages ("pill")
export function SaveButton({ cafeId, variant = "over", className = "" }: { cafeId: string; variant?: "over" | "pill" | "dark"; className?: string }) {
  const { isSaved } = useStore();
  const toggle = useSaveToggle();
  const saved = isSaved(cafeId);
  const name = getCafe(cafeId)?.name ?? "cafe";
  if (variant === "pill" || variant === "dark") {
    const dark = variant === "dark";
    return (
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => toggle(cafeId)}
        className={`inline-flex h-11 items-center gap-2 rounded-full px-5 font-manrope text-[14px] font-semibold transition-colors ${
          saved
            ? "bg-(--gold) text-(--ink) hover:bg-[#e9b54f] active:bg-[#dca540]"
            : dark
              ? "bg-(--linen) text-(--ink) hover:bg-white active:bg-(--linen-2)"
              : "bg-(--ink) text-(--linen) hover:bg-(--violet) active:bg-(--ink)"
        } ${className}`}
      >
        <Bookmark size={17} aria-hidden fill={saved ? "currentColor" : "none"} />
        {saved ? "saved" : "save"}
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `remove ${name} from wishlist` : `save ${name} to wishlist`}
      onClick={(e) => {
        e.stopPropagation();
        toggle(cafeId);
      }}
      className={`tile-act grid h-10 w-10 place-items-center rounded-full shadow-sm transition-colors ${
        saved ? "bg-(--gold) text-(--ink) hover:bg-[#e9b54f]" : "bg-(--linen) text-(--ink) hover:bg-white active:bg-(--linen-2)"
      } ${className}`}
    >
      <Bookmark size={17} aria-hidden fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
