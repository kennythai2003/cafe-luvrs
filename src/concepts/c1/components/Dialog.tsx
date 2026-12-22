// an accessible paper dialog: focus moves in, tab is trapped, escape closes, focus returns.
import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),textarea,select,[tabindex]:not([tabindex="-1"])';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  /** a handwritten line under the title */
  note?: ReactNode;
  children: ReactNode;
  /** "sheet" drops from the top (mobile contents); "card" is a centred slip of paper */
  variant?: "card" | "sheet";
  footer?: ReactNode;
}

export function Dialog({ open, onClose, title, note, children, variant = "card", footer }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = panel.current!;
    const first = el.querySelector<HTMLElement>("[data-autofocus]") ?? el.querySelectorAll<HTMLElement>(FOCUSABLE)[1] ?? el;
    first.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close.current();
      }
      if (e.key !== "Tab") return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const a = items[0], z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  const sheet = variant === "sheet";
  return (
    <div className={`fixed inset-0 z-[80] flex ${sheet ? "items-start" : "items-end sm:items-center"} justify-center`}>
      <div className="cj-fade absolute inset-0 bg-[#2b1d16]/35" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`cj-drop relative flex max-h-[88vh] w-full flex-col bg-(--paper-hi) text-(--ink-2) shadow-[0_24px_60px_-20px_rgba(43,29,22,.55)] outline-none ${
          sheet ? "rounded-b-[18px] pt-2" : "max-w-lg rounded-t-[18px] sm:mx-4 sm:rounded-[14px]"
        }`}
      >
        <div className="flex items-start gap-3 border-b border-(--rule) px-5 pt-4 pb-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-journal text-[22px] leading-tight text-(--ink)">
              {title}
            </h2>
            {note && <p className="font-hand text-[19px] leading-tight text-(--muted)">{note}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-(--muted) hover:bg-(--paper-lo) hover:text-(--ink-2)">
            <X size={18} aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-(--rule) px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}
