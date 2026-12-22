// toasts as small paper slips tucked into the page, each with an ink seal.
import { X } from "lucide-react";
import { useToasts } from "../../../store/Toasts";

export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="cj-slip pointer-events-auto flex w-full max-w-sm items-center gap-3 border border-(--rule) bg-(--paper-hi) py-2.5 pr-2 pl-3 shadow-[0_14px_30px_-16px_rgba(43,29,22,.6)]"
        >
          <span
            aria-hidden
            className={`grid h-8 w-8 shrink-0 -rotate-6 place-items-center rounded-[4px] font-hand text-[18px] leading-none text-(--paper-hi) ${t.tone === "error" ? "bg-(--ink-2)" : "bg-(--seal)"}`}
          >
            {t.tone === "error" ? "!" : t.tone === "info" ? "i" : "✓"}
          </span>
          <p className="min-w-0 flex-1 font-journal text-[14.5px] leading-snug text-(--ink-2)">{t.message}</p>
          {t.action && (
            <button
              type="button"
              onClick={() => {
                t.action!.onClick();
                dismiss(t.id);
              }}
              className="shrink-0 rounded-full px-3 py-1 font-hand text-[20px] leading-none text-(--seal) underline decoration-(--seal)/40 underline-offset-4 hover:bg-(--paper-lo) hover:decoration-(--seal)"
            >
              {t.action.label}
            </button>
          )}
          <button type="button" onClick={() => dismiss(t.id)} aria-label="dismiss note" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-(--faint) hover:bg-(--paper-lo) hover:text-(--ink-2)">
            <X size={15} aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
