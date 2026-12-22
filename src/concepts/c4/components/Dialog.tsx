import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

// Accessible modal: focus moves in, tab is trapped, escape closes, focus returns to the opener,
// the page behind stops scrolling. Rendered into a portal inside the .c4 root so it keeps the theme.

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function useFocusTrap(open: boolean, ref: React.RefObject<HTMLElement | null>, onClose: () => void, initial?: React.RefObject<HTMLElement | null>) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const first = initial?.current ?? node?.querySelector<HTMLElement>("[data-autofocus]") ?? node?.querySelector<HTMLElement>(FOCUSABLE);
    requestAnimationFrame(() => (first ?? node)?.focus());
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !node) return;
      const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) return;
      const a = items[0], z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      if (opener && document.contains(opener)) opener.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

export function portalRoot() {
  return document.getElementById("c4-portal") ?? document.body;
}

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  /** small line under the title, gallery-label style */
  kicker?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** "center" on every size; "sheet" becomes a bottom sheet on mobile; "drawer" slides in from the right */
  variant?: "center" | "sheet" | "drawer";
  size?: "sm" | "md" | "lg";
}

export function Dialog({ open, onClose, title, kicker, children, footer, variant = "sheet", size = "md" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useFocusTrap(open, ref, onClose);
  if (!open) return null;
  const width = size === "sm" ? "sm:max-w-sm" : size === "lg" ? "sm:max-w-3xl" : "sm:max-w-lg";
  const pos =
    variant === "drawer"
      ? "fixed inset-y-0 right-0 w-full max-w-md c4-drawer"
      : variant === "sheet"
        ? `fixed inset-x-0 bottom-0 max-h-[88vh] rounded-t-2xl c4-sheet sm:relative sm:inset-auto sm:max-h-[86vh] sm:w-full ${width} sm:rounded-xl`
        : `relative w-[calc(100%-2rem)] ${width} max-h-[86vh] rounded-xl c4-rise`;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-0 sm:p-6" style={{ ["--ring" as string]: "#4b4a8c" }}>
      <div className="c4-fade absolute inset-0 bg-(--ink)/55" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        tabIndex={-1}
        className={`${pos} z-10 flex flex-col overflow-hidden bg-(--linen) text-(--ink) shadow-[0_24px_60px_-20px_rgba(36,33,58,.55)] outline-none`}
      >
        <header className="flex items-start gap-3 border-b border-(--ink)/10 px-5 pt-5 pb-4">
          <div className="min-w-0 flex-1">
            {kicker && <p className="font-manrope text-[11px] font-semibold tracking-[0.14em] text-(--violet)">{kicker}</p>}
            <h2 id={`${id}-t`} className="font-paint text-[28px] leading-tight font-medium italic">
              {title}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="close" className="-mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-(--ink-2) hover:bg-(--linen-2) hover:text-(--ink) active:bg-(--linen-3)">
            <X size={20} aria-hidden />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-(--ink)/10 bg-(--linen-2)/60 px-5 py-4">{footer}</footer>}
      </div>
    </div>,
    portalRoot(),
  );
}

// buttons shared across dialogs and pages
export const btn = {
  primary:
    "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-(--ink) px-5 font-manrope text-[14px] font-semibold text-(--linen) transition-colors hover:bg-(--violet) active:bg-(--ink) disabled:cursor-not-allowed disabled:opacity-40",
  ghost:
    "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-(--ink)/20 bg-(--linen) px-5 font-manrope text-[14px] font-semibold text-(--ink) transition-colors hover:border-(--ink)/50 hover:bg-(--linen-2) active:bg-(--linen-3) disabled:cursor-not-allowed disabled:opacity-40",
  danger:
    "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-(--rose) px-5 font-manrope text-[14px] font-semibold text-white transition-colors hover:bg-[#a83c3c] active:bg-[#8f3232] disabled:cursor-not-allowed disabled:opacity-40",
  text: "inline-flex items-center gap-1.5 rounded font-manrope text-[13px] font-semibold text-(--violet) underline-offset-4 hover:underline active:text-(--ink) disabled:opacity-40",
};

export function ConfirmDialog({ open, onClose, onConfirm, title, body, confirmLabel }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: string; confirmLabel: string }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      variant="center"
      size="sm"
      footer={
        <>
          <button type="button" className={btn.ghost} onClick={onClose} data-autofocus>
            keep it
          </button>
          <button type="button" className={btn.danger} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="font-manrope text-[15px] leading-relaxed text-(--ink-2)">{body}</p>
    </Dialog>
  );
}
