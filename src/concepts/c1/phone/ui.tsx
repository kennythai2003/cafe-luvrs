// phone building blocks in the journal's voice: sheet headers, confirm and action sheets,
// grouped lists, section heads, the keep toggle and the paper-slip toaster.
import { useState, type ReactNode } from "react";
import { Bookmark, BookmarkCheck, ChevronRight, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Sheet, ToastAnchor } from "../../../components/app";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe } from "../../../types";

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

// ---------------------------------------------------------------- buttons
type V = "ink" | "line" | "ghost" | "seal";
/** a full-size (48px) journal button for phone screens: pressed states, no hover */
export const pbtn = (v: V = "ink", extra = "") =>
  cx(
    "inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 font-journal text-[16px] transition-[background,color,border-color,transform] duration-150 select-none active:scale-[0.97] disabled:opacity-45 disabled:active:scale-100",
    v === "ink" && "bg-(--ink-2) text-(--paper-hi) active:bg-(--ink)",
    v === "seal" && "bg-(--seal) text-(--paper-hi) active:bg-[#9e2c23]",
    v === "line" && "border border-(--ink-2)/40 text-(--ink-2) active:bg-(--paper-lo) aria-pressed:border-(--ink-2) aria-pressed:bg-(--paper-lo)",
    v === "ghost" && "text-(--muted) active:bg-(--paper-lo)",
    extra,
  );

// ---------------------------------------------------------------- sheet header
export function SheetHead({ title, note, onClose, closeLabel = "close" }: { title: string; note?: ReactNode; onClose: () => void; closeLabel?: string }) {
  return (
    <div className="flex items-start gap-2 border-b border-(--rule) px-5 pt-1 pb-3">
      <div className="min-w-0 flex-1 pt-1">
        <h2 className="font-journal text-[22px] leading-tight text-(--ink)">{title}</h2>
        {note && <p className="font-hand text-[19px] leading-tight text-(--muted)">{note}</p>}
      </div>
      <button type="button" onClick={onClose} aria-label={closeLabel} className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-(--muted) active:bg-(--paper-lo)">
        <X size={20} aria-hidden />
      </button>
    </div>
  );
}

/** a kit Sheet with the journal header */
export function PaperSheet({ open, onClose, title, note, children, footer, full }: { open: boolean; onClose: () => void; title: string; note?: ReactNode; children: ReactNode; footer?: ReactNode; full?: boolean }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} header={<SheetHead title={title} note={note} onClose={onClose} />} footer={footer} full={full}>
      {children}
    </Sheet>
  );
}

// ---------------------------------------------------------------- confirm sheet
export function ConfirmSheet({
  open,
  onClose,
  title,
  note,
  children,
  confirmLabel,
  cancelLabel = "never mind",
  onConfirm,
  tone = "seal",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  note?: ReactNode;
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  tone?: "seal" | "ink";
}) {
  return (
    <PaperSheet open={open} onClose={onClose} title={title} note={note}>
      <div className="px-5 pt-4 pb-[calc(16px+var(--app-safe-bottom))]">
        {children && <div className="font-journal text-[16px] leading-relaxed text-(--ink-2)">{children}</div>}
        <div className="mt-5 grid gap-2">
          <button type="button" className={pbtn(tone, "w-full")} onClick={onConfirm}>
            {confirmLabel}
          </button>
          <button type="button" className={pbtn("ghost", "w-full")} onClick={onClose}>
            {cancelLabel}
          </button>
        </div>
      </div>
    </PaperSheet>
  );
}

// ---------------------------------------------------------------- action sheet
export interface SheetAction {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  tone?: "seal";
}
export function ActionSheet({ open, onClose, title, note, actions }: { open: boolean; onClose: () => void; title: string; note?: ReactNode; actions: SheetAction[] }) {
  return (
    <PaperSheet open={open} onClose={onClose} title={title} note={note}>
      <ul className="px-3 pt-2 pb-[calc(12px+var(--app-safe-bottom))]">
        {actions.map((a) => (
          <li key={a.label}>
            <button
              type="button"
              onClick={a.onClick}
              className={cx("cjp-row flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 text-left font-journal text-[17px]", a.tone === "seal" ? "text-(--seal)" : "text-(--ink)")}
            >
              {a.icon && <span className={a.tone === "seal" ? "text-(--seal)" : "text-(--muted)"}>{a.icon}</span>}
              {a.label}
            </button>
          </li>
        ))}
      </ul>
    </PaperSheet>
  );
}

// ---------------------------------------------------------------- lists
/** an inset grouped list, like ios settings, printed on paper */
export function Group({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div className={cx("mx-4 overflow-hidden rounded-[14px] cj-card", className)}>
      {label && <p className="px-4 pt-3 font-journal text-[12px] tracking-[0.14em] text-(--muted)">{label}</p>}
      <ul className="divide-y divide-(--rule)">{children}</ul>
    </div>
  );
}

/** a tappable row with a chevron (link), or a plain row */
export function Row({ to, onClick, children, chevron = true, className = "" }: { to?: string; onClick?: () => void; children: ReactNode; chevron?: boolean; className?: string }) {
  const inner = (
    <>
      <span className="flex min-w-0 flex-1 items-center gap-3">{children}</span>
      {chevron && (to || onClick) && <ChevronRight size={18} aria-hidden className="shrink-0 text-(--faint)" />}
    </>
  );
  const cls = cx("cjp-row flex min-h-[52px] w-full items-center gap-3 px-4 py-2.5 text-left", className);
  if (to)
    return (
      <li>
        <Link to={to} className={cls}>
          {inner}
        </Link>
      </li>
    );
  if (onClick)
    return (
      <li>
        <button type="button" onClick={onClick} className={cls}>
          {inner}
        </button>
      </li>
    );
  return <li className={cls}>{inner}</li>;
}

/** a section heading sized for one thumb: serif title, handwritten aside, optional trailing link */
export function SectionHead({ title, aside, action, id }: { title: string; aside?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="flex items-end gap-3 px-5 pb-3">
      <div className="min-w-0 flex-1">
        <h2 id={id} className="font-journal text-[23px] leading-tight font-[450] tracking-[-0.01em] text-(--ink)">
          {title}
        </h2>
        {aside && <p className="font-hand text-[19px] leading-none text-(--muted)">{aside}</p>}
      </div>
      {action}
    </div>
  );
}

/** a trailing "see all" style link, still 44px tall */
export function MoreLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="-mr-2 inline-flex h-11 items-center gap-0.5 rounded-full px-2 font-journal text-[15px] text-(--seal) active:bg-(--paper-lo)">
      {children} <ChevronRight size={16} aria-hidden />
    </Link>
  );
}

// ---------------------------------------------------------------- keep (save)
/** save / unsave a cafe with a stamp press and an undo slip */
export function useKeep(cafe: Cafe) {
  const { isSaved, toggleSave } = useStore();
  const { toast } = useToasts();
  const [press, setPress] = useState(0);
  const kept = isSaved(cafe.id);
  const toggle = () => {
    const now = toggleSave(cafe.id);
    setPress((n) => n + 1);
    try {
      navigator.vibrate?.(8);
    } catch {
      /* no haptics in this browser */
    }
    toast(now ? `kept ${cafe.name} on your shelf` : `${cafe.name} taken off your shelf`, {
      tone: now ? "success" : "info",
      action: { label: "undo", onClick: () => toggleSave(cafe.id) },
    });
  };
  return { kept, press, toggle };
}

/** a round 44px keep toggle for list rows and cards */
export function KeepDot({ cafe, className = "" }: { cafe: Cafe; className?: string }) {
  const { kept, press, toggle } = useKeep(cafe);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      aria-pressed={kept}
      aria-label={kept ? `kept: ${cafe.name}. take it off your shelf` : `keep ${cafe.name}`}
      className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors active:scale-90", kept ? "text-(--seal)" : "text-(--ink-2)/70", className)}
    >
      <span key={press} className={press ? "cj-stamp-press" : ""}>
        {kept ? <BookmarkCheck size={21} aria-hidden fill="currentColor" fillOpacity={0.14} /> : <Bookmark size={21} aria-hidden />}
      </span>
    </button>
  );
}

// ---------------------------------------------------------------- toaster
/** toasts as paper slips with an ink seal, held above the tab bar / action bar */
export function SlipToaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <ToastAnchor>
      <div role="status" aria-live="polite" className="flex w-full flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="cj-slip cjp-slip flex items-center gap-3 py-2.5 pr-1.5 pl-3">
            <span
              aria-hidden
              className={cx("grid h-8 w-8 shrink-0 -rotate-6 place-items-center rounded-[4px] font-hand text-[18px] leading-none text-(--paper-hi)", t.tone === "error" ? "bg-(--ink-2)" : t.tone === "info" ? "bg-(--muted)" : "bg-(--seal)")}
            >
              {t.tone === "error" ? "!" : t.tone === "info" ? "i" : "✓"}
            </span>
            <p className="min-w-0 flex-1 font-journal text-[15px] leading-snug text-(--ink-2)">{t.message}</p>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action!.onClick();
                  dismiss(t.id);
                }}
                className="h-11 shrink-0 rounded-full px-3 font-hand text-[22px] leading-none text-(--seal) active:bg-(--paper-lo)"
              >
                {t.action.label}
              </button>
            )}
            <button type="button" onClick={() => dismiss(t.id)} aria-label="dismiss note" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-(--faint) active:bg-(--paper-lo)">
              <X size={16} aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </ToastAnchor>
  );
}

// ---------------------------------------------------------------- empty state
export function Blank({ art, title, children, action }: { art?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-8 text-center">
      {art && <div className="mb-3 w-44 opacity-90">{art}</div>}
      <p className="font-journal text-[21px] italic leading-snug text-(--ink)">{title}</p>
      {children && <div className="mt-2 text-[15px] leading-relaxed text-(--muted)">{children}</div>}
      {action && <div className="mt-5 flex w-full flex-col items-center gap-2">{action}</div>}
    </div>
  );
}

// ---------------------------------------------------------------- clipboard
export const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};
