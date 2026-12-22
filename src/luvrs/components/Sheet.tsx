import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { btn } from "../theme";

// A bottom sheet on phones, a centered panel from 640px up. Traps tab focus inside, closes on
// escape or backdrop click, and returns focus to whatever opened it.
export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  // latest onClose without re-running the open effect (which would steal focus)
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // focus the first field if there is one, otherwise the panel itself
    const t = setTimeout(() => {
      const el = panel.current;
      if (!el) return;
      const first = el.querySelector<HTMLElement>("[data-autofocus]") ?? el;
      first.focus();
    }, 10);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const items = Array.from(
        panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])'),
      ).filter((x) => x.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  const w = size === "sm" ? "sm:max-w-[400px]" : size === "lg" ? "sm:max-w-[640px]" : "sm:max-w-[480px]";
  return createPortal(
    <div className="lv-root fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <div className="lv-fade absolute inset-0 bg-(--ink)/30" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={`lv-sheet relative flex max-h-[88vh] w-full flex-col rounded-t-[22px] bg-(--paper) font-sans text-(--ink) shadow-[0_-1px_0_var(--rule)] outline-none sm:rounded-[20px] sm:shadow-[0_24px_80px_-24px_rgba(59,42,32,.35)] ${w}`}
      >
        <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-(--rule) sm:hidden" aria-hidden />
        <header className="flex items-start gap-4 px-6 pb-4 pt-4 sm:pt-6">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-journal text-[24px] leading-[1.05] tracking-[-0.01em]">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1.5 text-[13px] text-(--muted)">
                {description}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} className={`${btn.icon} -mr-2 -mt-1`} aria-label="close">
            <X size={18} strokeWidth={1.75} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
        {footer && <footer className="flex items-center justify-end gap-2 border-t border-(--rule) px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

// small confirm dialog built on the sheet
export function Confirm({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel = "delete",
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body: string;
  confirmLabel?: string;
}) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" className={btn.ghost} onClick={onClose} data-autofocus>
            cancel
          </button>
          <button
            type="button"
            className={btn.danger}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-[15px] leading-relaxed text-(--muted)">{body}</p>
    </Sheet>
  );
}
