// phone building blocks: inset grouped lists, rows, sheet headers, confirm / action sheets,
// empty states, skeletons and the toaster. all quiet, hairline-led, 44px+ targets.
import { Check, ChevronRight, X } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Sheet, ToastAnchor } from "../../components/app";
import { useToasts } from "../../store/Toasts";
import { ART, Painting } from "../journal";
import { cx, pbtn } from "./theme";

// ---------------------------------------------------------------- grouped list
/** an ios inset grouped list: optional muted header, white rounded card, hairlines inset to the text */
export function Group({ title, footer, children, inset = 16, className }: { title?: ReactNode; footer?: ReactNode; children: ReactNode; inset?: number; className?: string }) {
  return (
    <section className={cx("px-4", className)}>
      {title && <h3 className="px-1 pb-1 font-hand text-[21px] leading-tight text-(--seal)">{title}</h3>}
      <div className="lvp-group overflow-hidden rounded-[14px] border border-(--rule) bg-(--paper-hi)" style={{ "--lvp-inset": `${inset}px` } as CSSProperties}>
        {children}
      </div>
      {footer && <p className="px-1 pt-2 text-[12px] leading-relaxed text-(--muted)">{footer}</p>}
    </section>
  );
}

interface RowProps {
  icon?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
  to?: string;
  onClick?: () => void;
  tone?: "default" | "danger" | "accent";
  className?: string;
  ariaLabel?: string;
}

/** a row inside a <Group>: a link, a button, or static content */
export function Row({ icon, title, sub, trailing, chevron, to, onClick, tone = "default", className, ariaLabel }: RowProps) {
  const color = tone === "danger" ? "text-(--danger)" : tone === "accent" ? "text-(--seal)" : "text-(--ink)";
  const body = (
    <>
      {icon && <span className="grid w-6 shrink-0 place-items-center text-(--muted)">{icon}</span>}
      <span className="min-w-0 flex-1 py-3">
        <span className={cx("block text-[16px] leading-snug", color)}>{title}</span>
        {sub && <span className="mt-0.5 block text-[13px] leading-snug text-(--muted)">{sub}</span>}
      </span>
      {trailing}
      {chevron && <ChevronRight size={18} strokeWidth={2} className="shrink-0 text-(--rule-2)" aria-hidden />}
    </>
  );
  const cls = cx("flex min-h-[48px] w-full items-center gap-3 px-4 text-left", (to || onClick) && "app-pressable", className);
  if (to)
    return (
      <Link to={to} className={cls} aria-label={ariaLabel}>
        {body}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls} aria-label={ariaLabel}>
        {body}
      </button>
    );
  return <div className={cls}>{body}</div>;
}

/** an ios switch */
export function Switch({ on, onChange, labelledBy, label }: { on: boolean; onChange: (v: boolean) => void; labelledBy?: string; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={labelledBy}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cx("relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200", on ? "bg-(--ink-2)" : "bg-(--rule-2)")}
    >
      <span className={cx("absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-(--paper-hi) shadow-[0_2px_6px_rgba(59,42,32,0.18)] transition-transform duration-200", on && "translate-x-5")} />
    </button>
  );
}

/** a round check used by multi-select rows */
export function CheckDot({ on }: { on: boolean }) {
  return (
    <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors duration-150", on ? "border-(--seal) bg-(--ink-2) text-(--paper-hi)" : "border-(--rule-2) text-transparent")} aria-hidden>
      <Check size={14} strokeWidth={2.75} className={on ? "lvp-pop" : ""} />
    </span>
  );
}

// ---------------------------------------------------------------- section header
export function SectionHeader({ title, action, id }: { title: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="flex min-h-11 items-end justify-between gap-3 px-5 pb-2">
      <h2 id={id} className="font-journal text-[22px] leading-none tracking-[-0.01em]">
        {title}
      </h2>
      {action}
    </div>
  );
}

/** a quiet trailing link for section headers ("see all") */
export function HeaderLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="lvp-press -mr-2 inline-flex h-11 items-center px-2 text-[15px] text-(--seal) active:opacity-60">
      {children}
    </Link>
  );
}

// ---------------------------------------------------------------- empty + loading
export function Empty({ title, body, action, className }: { title: string; body: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cx("lvp-in flex flex-col items-center px-8 py-14 text-center", className)}>
      <Painting piece={ART.beans} className="mb-4 w-40 opacity-90" />
      <p className="font-journal text-[25px] italic leading-none">{title}</p>
      <p className="mt-3 max-w-[30ch] text-[15px] leading-relaxed text-(--muted)">{body}</p>
      {action && <div className="mt-6 flex flex-col items-center gap-2">{action}</div>}
    </div>
  );
}

export function RowSkeleton({ thumb = true }: { thumb?: boolean }) {
  return (
    <div className="flex items-center gap-3.5 pl-5" aria-hidden>
      {thumb && <div className="skeleton h-16 w-16 shrink-0 rounded-xl" />}
      <div className="flex-1 space-y-2 border-b border-(--rule) py-4 pr-5">
        <div className="skeleton h-5 w-1/2 rounded" />
        <div className="skeleton h-3 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- sheets
/** a sheet header: centred semibold title, optional leading / trailing text buttons */
export function SheetHead({ title, sub, leading, trailing, onClose }: { title: string; sub?: string; leading?: ReactNode; trailing?: ReactNode; onClose?: () => void }) {
  return (
    <div className="grid min-h-12 grid-cols-[88px_1fr_88px] items-center px-2 pb-1">
      <div className="flex justify-start">{leading}</div>
      <div className="min-w-0 text-center">
        <h2 className="truncate text-[16px] font-semibold">{title}</h2>
        {sub && <p className="truncate text-[12px] text-(--muted)">{sub}</p>}
      </div>
      <div className="flex justify-end">
        {trailing ??
          (onClose && (
            <button type="button" onClick={onClose} aria-label="close" className="lvp-press grid h-11 w-11 place-items-center rounded-full">
              <span className="grid h-[30px] w-[30px] place-items-center rounded-full bg-(--paper-lo) text-(--muted)">
                <X size={16} strokeWidth={2.5} aria-hidden />
              </span>
            </button>
          ))}
      </div>
    </div>
  );
}

/** a destructive confirmation as a bottom sheet, ios action-sheet style */
export function ConfirmSheet({ open, onClose, onConfirm, title, body, confirmLabel = "delete", tone = "danger" }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: string; confirmLabel?: string; tone?: "danger" | "dark" }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} header={<span />}>
      <div className="px-6 pb-[calc(16px+var(--app-safe-bottom))] pt-2 text-center">
        <h2 className="font-journal text-[24px] leading-[1.05]">{title}</h2>
        <p className="mx-auto mt-2 max-w-[34ch] text-[15px] leading-relaxed text-(--muted)">{body}</p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            className={cx(tone === "danger" ? pbtn.danger : pbtn.dark, "w-full")}
            onClick={() => {
              onClose();
              onConfirm();
            }}
          >
            {confirmLabel}
          </button>
          <button type="button" className={cx(pbtn.ghost, "w-full")} onClick={onClose} data-autofocus>
            cancel
          </button>
        </div>
      </div>
    </Sheet>
  );
}

export interface SheetAction {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  tone?: "default" | "danger";
  sub?: string;
}

/** a list of actions in a sheet (the "…" menu) */
export function ActionSheet({ open, onClose, title, actions }: { open: boolean; onClose: () => void; title: string; actions: SheetAction[] }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} header={<SheetHead title={title} onClose={onClose} />}>
      <div className="pb-[calc(16px+var(--app-safe-bottom))] pt-1">
        <Group>
          {actions.map((a) => (
            <Row
              key={a.label}
              icon={a.icon}
              title={a.label}
              sub={a.sub}
              tone={a.tone}
              onClick={() => {
                onClose();
                a.onClick();
              }}
            />
          ))}
        </Group>
      </div>
    </Sheet>
  );
}

// ---------------------------------------------------------------- toaster
/** minimal black pills, kept above the tab / action bar by the kit's anchor */
export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <ToastAnchor>
      <div role="status" aria-live="polite" className="flex max-w-full flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={cx("lvp-toast flex min-h-11 max-w-full items-center gap-1 rounded-full py-1 pl-4 pr-1 text-[14px] text-(--paper-hi) shadow-[0_12px_30px_-12px_rgba(59,42,32,0.5)]", t.tone === "error" ? "bg-(--danger-2)" : "bg-(--ink)")}>
            <span className="min-w-0 flex-1 truncate py-2">{t.message}</span>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action!.onClick();
                  dismiss(t.id);
                }}
                className="lvp-press h-9 shrink-0 rounded-full px-3 text-[14px] font-semibold text-(--gold) active:bg-white/10"
                style={{ ["--ring" as string]: "var(--gold)" }}
              >
                {t.action.label}
              </button>
            )}
            <button type="button" onClick={() => dismiss(t.id)} aria-label="dismiss" className="lvp-press grid h-9 w-9 shrink-0 place-items-center rounded-full text-(--paper-hi)/60 active:bg-white/10" style={{ ["--ring" as string]: "var(--paper-hi)" }}>
              <X size={15} aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </ToastAnchor>
  );
}

// ---------------------------------------------------------------- clipboard (address copy, demo share)
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
