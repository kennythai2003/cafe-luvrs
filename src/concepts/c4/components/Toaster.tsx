import { X } from "lucide-react";
import { useToasts } from "../../../store/Toasts";
import { Dabs } from "./Dabs";

// A small gallery wall label: linen card, hairline frame, a dab marker, an optional undo.
// Sits above the mobile bottom bar, bottom-left on desktop.
export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[90] flex flex-col items-center gap-2 px-4 md:bottom-6 md:items-start md:px-6">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="c4-toast pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-[3px] border border-(--ink)/15 bg-(--linen) py-2.5 pr-2 pl-3.5 shadow-[0_10px_30px_-12px_rgba(36,33,58,.45)]"
        >
          <Dabs set={t.tone === "error" ? "rose" : t.tone === "info" ? "sun" : "dusk"} count={3} size={30} className="shrink-0" />
          <p className="min-w-0 flex-1 font-paint text-[17px] leading-snug italic">{t.message}</p>
          {t.action && (
            <button
              type="button"
              onClick={() => {
                t.action!.onClick();
                dismiss(t.id);
              }}
              className="rounded-full px-3 py-1.5 font-manrope text-[12px] font-bold tracking-wide text-(--violet) hover:bg-(--linen-2) active:bg-(--linen-3)"
            >
              {t.action.label}
            </button>
          )}
          <button type="button" onClick={() => dismiss(t.id)} aria-label="dismiss" className="grid h-8 w-8 place-items-center rounded-full text-(--ink-2) hover:bg-(--linen-2)">
            <X size={15} aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
