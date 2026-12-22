import { X } from "lucide-react";
import { ToastAnchor } from "../../../components/app";
import { useToasts } from "../../../store/Toasts";
import { Dabs } from "../components/Dabs";

// a gallery wall label rising above the tab bar (or action bar): dab marker, italic line, undo
export function PhoneToaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <ToastAnchor>
      <div role="status" aria-live="polite" className="flex w-full flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="p-toast flex w-full max-w-md items-center gap-3 rounded-[4px] border border-(--ink)/15 bg-(--linen) py-2 pr-1.5 pl-3.5 shadow-[0_14px_34px_-14px_rgba(36,33,58,.55)]">
            <Dabs set={t.tone === "error" ? "rose" : t.tone === "info" ? "sun" : "dusk"} count={3} size={28} className="shrink-0" />
            <p className="min-w-0 flex-1 py-1 font-paint text-[17px] leading-snug font-medium italic">{t.message}</p>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action!.onClick();
                  dismiss(t.id);
                }}
                className="p-press h-11 shrink-0 rounded-full px-3 text-[13px] font-bold tracking-wide text-(--violet) active:bg-(--linen-2)"
              >
                {t.action.label}
              </button>
            )}
            <button type="button" onClick={() => dismiss(t.id)} aria-label="dismiss" className="grid h-11 w-9 shrink-0 place-items-center rounded-full text-(--ink-2) active:bg-(--linen-2)">
              <X size={16} aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </ToastAnchor>
  );
}
