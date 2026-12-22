// dialogs, sheets and popovers: escape closes, tab stays inside, focus returns to the trigger.
// they portal into a node inside the .c3 root so concept styles and the focus ring still apply.
import { createContext, useContext, useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Sticker, type StickerId } from "../stickers";
import { cx } from "../theme";
import { Button } from "./ui";

export const PortalCtx = createContext<HTMLElement | null>(null);

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function useFocusTrap(open: boolean, ref: RefObject<HTMLElement | null>, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const first = node?.querySelector<HTMLElement>("[data-autofocus]") ?? node?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? node)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
      }
      if (e.key === "Tab" && node) {
        const els = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (!els.length) return;
        const a = els[0];
        const b = els[els.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          b.focus();
        } else if (!e.shiftKey && document.activeElement === b) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      // give focus back to whatever opened us
      if (prev && document.contains(prev)) prev.focus();
    };
  }, [open, ref]);
}

function Portal({ children }: { children: ReactNode }) {
  const host = useContext(PortalCtx);
  return host ? createPortal(children, host) : <>{children}</>;
}

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  sticker?: StickerId;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  tint?: string;
}

// bottom sheet on phones, a centred card from tablet up
export function Dialog({ open, onClose, title, sticker, children, footer, wide, tint = "#fffdf8" }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(open, ref, onClose);
  useEffect(() => {
    if (!open) return;
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = o;
    };
  }, [open]);
  if (!open) return null;
  return (
    <Portal>
      <div className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-6">
        <div className="fade absolute inset-0 bg-[#2d1b12]/45" onClick={onClose} aria-hidden />
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={cx(
            "sheet-in relative flex max-h-[88vh] w-full flex-col rounded-t-[28px] border-2 border-[#2d1b12] outline-none md:rounded-[28px] md:shadow-[6px_6px_0_#2d1b12]",
            wide ? "md:max-w-2xl" : "md:max-w-md",
          )}
          style={{ backgroundColor: tint }}
        >
          <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-[#2d1b12]/15 md:hidden" aria-hidden />
          <div className="flex items-center gap-3 px-5 pt-4 pb-2 md:px-6 md:pt-6">
            {sticker && <Sticker id={sticker} size={40} tilt={-10} />}
            <h2 id={titleId} className="flex-1 font-play text-[22px] font-bold">
              {title}
            </h2>
            <button type="button" onClick={onClose} aria-label="close" className="squish grid size-10 place-items-center rounded-full bg-[#2d1b12]/[0.06] hover:bg-[#2d1b12]/[0.12]">
              <X size={18} aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 md:px-6">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t-2 border-[#2d1b12]/10 px-5 py-4 md:px-6">{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, body, confirmLabel = "yes, do it", sticker = "cat" }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: string; confirmLabel?: string; sticker?: StickerId }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      sticker={sticker}
      tint="#ffe3e9"
      footer={
        <>
          <Button tone="white" onClick={onClose} data-autofocus>
            never mind
          </Button>
          <Button
            tone="strawberry"
            sticker
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-[15px] text-[#2d1b12]/75">{body}</p>
    </Dialog>
  );
}

// anchored dropdown from tablet up; becomes a floating bottom card on phones
export function Popover({ open, onClose, label, children, align = "left" }: { open: boolean; onClose: () => void; label: string; children: ReactNode; align?: "left" | "right" }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(open, ref, onClose);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as HTMLElement).closest("[data-popover-trigger]")) onClose();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className="fade fixed inset-0 z-[70] bg-[#2d1b12]/30 md:hidden" aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-label={label}
        tabIndex={-1}
        className={cx(
          "sheet-in fixed inset-x-3 bottom-3 z-[75] rounded-3xl border-2 border-[#2d1b12] bg-[#fffdf8] p-4 shadow-[4px_4px_0_#2d1b12] outline-none",
          "md:absolute md:inset-x-auto md:top-full md:bottom-auto md:mt-3 md:w-[340px]",
          align === "right" ? "md:right-0" : "md:left-0",
        )}
      >
        {children}
      </div>
    </>
  );
}
