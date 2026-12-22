// bubbly coloured toasts with a little sticker and an optional undo
import { X } from "lucide-react";
import { useToasts } from "../../../store/Toasts";
import { Sticker, type StickerId } from "../stickers";

const TONES: Record<"info" | "success" | "error", { bg: string; sticker: StickerId }> = {
  success: { bg: "#b9e2ab", sticker: "heart" },
  info: { bg: "#b7bdff", sticker: "sparkle" },
  error: { bg: "#ffb3c3", sticker: "cat" },
};

export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-28 z-[90] flex flex-col items-center gap-2 px-4 md:bottom-8">
      {toasts.map((t) => {
        const tone = TONES[t.tone];
        return (
          <div key={t.id} className="toast-in pointer-events-auto flex max-w-md items-center gap-3 rounded-full border-2 border-[#2d1b12] py-2 pr-2 pl-2 shadow-[3px_3px_0_#2d1b12]" style={{ backgroundColor: tone.bg }}>
            <Sticker id={tone.sticker} size={34} tilt={-12} />
            <p className="font-play text-[15px] font-semibold">{t.message}</p>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action!.onClick();
                  dismiss(t.id);
                }}
                className="squish rounded-full bg-[#2d1b12] px-3.5 py-1.5 font-play text-[14px] font-semibold text-[#fff6e9] hover:bg-[#46301f]"
              >
                {t.action.label}
              </button>
            )}
            <button type="button" onClick={() => dismiss(t.id)} aria-label="dismiss" className="squish grid size-8 place-items-center rounded-full hover:bg-[#2d1b12]/10">
              <X size={15} aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
