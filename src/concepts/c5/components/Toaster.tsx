import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { useToasts } from "../../../store/Toasts";
import { cx } from "../theme";

// dark pills: under the top bar on phones (clear of the post button), bottom-center on larger screens, accent icon per tone, optional undo
export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-16 z-[80] flex flex-col items-center gap-2 px-4 md:top-auto md:bottom-6">
      {toasts.map((t) => {
        const Icon = t.tone === "error" ? CircleAlert : t.tone === "info" ? Info : CircleCheck;
        return (
          <div key={t.id} className="c5-in pointer-events-auto flex max-w-[min(440px,100%)] items-center gap-3 rounded-full border border-(--line-2) bg-[#232833] py-2 pr-2 pl-4 text-[14px] shadow-[0_18px_40px_-12px_rgb(0_0_0/.7)]">
            <Icon size={18} aria-hidden className={cx("shrink-0", t.tone === "error" ? "text-(--danger)" : t.tone === "info" ? "text-(--peri)" : "text-(--mint)")} />
            <span className="min-w-0 flex-1 truncate">{t.message}</span>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action!.onClick();
                  dismiss(t.id);
                }}
                className="rounded-full px-3 py-1 text-[13px] font-bold text-(--ember) transition-colors duration-150 hover:bg-(--s3) active:scale-95"
              >
                {t.action.label}
              </button>
            )}
            <button type="button" onClick={() => dismiss(t.id)} aria-label="dismiss" className="grid h-7 w-7 place-items-center rounded-full text-(--mute) hover:bg-(--s3) hover:text-(--ink)">
              <X size={14} aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
