import { X } from "lucide-react";
import { useToasts } from "../../store/Toasts";

// minimal black pills at the bottom, above the mobile tab bar
export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-[90] flex flex-col items-center gap-2 px-4 md:bottom-8"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`lv-toast pointer-events-auto flex max-w-[min(92vw,460px)] items-center gap-3 rounded-full py-2 pl-5 pr-2 text-[13px] text-(--paper-hi) shadow-[0_10px_30px_-12px_rgba(59,42,32,.45)] ${t.tone === "error" ? "bg-(--danger-2)" : "bg-(--ink)"}`}
        >
          <span className="min-w-0 flex-1 truncate">{t.message}</span>
          {t.action && (
            <button
              type="button"
              onClick={() => {
                t.action!.onClick();
                dismiss(t.id);
              }}
              className="h-7 shrink-0 rounded-full px-3 font-medium text-(--gold) transition-colors duration-150 hover:bg-white/10 active:scale-[0.98]"
              style={{ ["--ring" as string]: "var(--gold)" }}
            >
              {t.action.label}
            </button>
          )}
          <button type="button" onClick={() => dismiss(t.id)} aria-label="dismiss" className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-(--paper-hi)/60 transition-colors duration-150 hover:bg-white/10 hover:text-(--paper-hi)" style={{ ["--ring" as string]: "var(--paper-hi)" }}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
