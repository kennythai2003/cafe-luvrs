// small phone building blocks in the concept's language: pills, the wordmark, a save button sized
// for a thumb, section heads, empty frames, confirm sheets and grouped lists.
import { Bookmark, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Sheet } from "../../../components/app";
import { Img } from "../../../components/Img";
import { getCafe } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { Dabs } from "../components/Dabs";
import { useSaveToggle } from "../components/Save";
import type { DabSet } from "../theme";

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

// buttons: all at least 44px tall, pressed states instead of hovers
export const pb = {
  primary:
    "p-press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-(--ink) px-5 text-[15px] font-semibold text-(--linen) active:bg-(--violet) disabled:opacity-40",
  ghost:
    "p-press inline-flex h-12 items-center justify-center gap-2 rounded-full border border-(--ink)/20 bg-(--linen) px-5 text-[15px] font-semibold text-(--ink) active:bg-(--linen-2) disabled:opacity-40",
  danger: "p-press inline-flex h-12 items-center justify-center gap-2 rounded-full bg-(--rose) px-5 text-[15px] font-semibold text-white active:bg-[#a83c3c] disabled:opacity-40",
  bar: "app-bar-btn px-3 text-[16px] font-semibold",
};

export function Wordmark() {
  return (
    <Link to="/concept/4" className="p-press flex h-11 items-center gap-2 pl-2.5" aria-label="cafe luvrs, discover">
      <Dabs set="dusk" count={3} size={26} />
      <span className="font-paint text-[25px] leading-none font-semibold italic text-(--ink)">cafe luvrs</span>
    </Link>
  );
}

/** the round save button in the corner of a print: a 44px target around a 34px disc */
export function PhotoSave({ cafeId, className = "" }: { cafeId: string; className?: string }) {
  const { isSaved } = useStore();
  const toggle = useSaveToggle();
  const on = isSaved(cafeId);
  const name = getCafe(cafeId)?.name ?? "cafe";
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `remove ${name} from wishlist` : `save ${name} to wishlist`}
      onClick={(e) => {
        e.stopPropagation();
        toggle(cafeId);
      }}
      className={cx("p-press grid h-11 w-11 place-items-center", className)}
    >
      <span className={cx("grid h-[34px] w-[34px] place-items-center rounded-full shadow-[0_2px_8px_rgba(36,33,58,.25)] transition-colors duration-300", on ? "bg-(--gold) text-(--ink)" : "bg-(--linen)/95 text-(--ink)")}>
        <Bookmark size={16} aria-hidden fill={on ? "currentColor" : "none"} />
      </span>
    </button>
  );
}

/** a labelled save pill for bars and the viewer */
export function SavePill({ cafeId, className = "", tone = "ink" }: { cafeId: string; className?: string; tone?: "ink" | "linen" }) {
  const { isSaved } = useStore();
  const toggle = useSaveToggle();
  const on = isSaved(cafeId);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggle(cafeId)}
      className={cx(
        "p-press inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors duration-300",
        on ? "bg-(--gold) text-(--ink)" : tone === "ink" ? "bg-(--ink) text-(--linen)" : "border border-(--ink)/20 bg-(--linen) text-(--ink)",
        className,
      )}
    >
      <Bookmark size={17} aria-hidden fill={on ? "currentColor" : "none"} />
      {on ? "saved" : "save"}
    </button>
  );
}

export function SectionHead({ title, kicker, action, set = "dusk", id }: { title: string; kicker?: string; action?: ReactNode; set?: DabSet; id?: string }) {
  return (
    <div className="flex items-end gap-3 px-5">
      <div className="min-w-0 flex-1">
        {kicker && (
          <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.16em] text-(--violet)">
            <Dabs set={set} count={3} size={20} /> {kicker}
          </p>
        )}
        <h2 id={id} className="mt-1 font-paint text-[28px] leading-none font-medium italic">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

/** an empty picture frame with a few dabs: the concept's empty-state voice */
export function EmptyFrame({ title, body, set = "rose", children, art }: { title: string; body: string; set?: DabSet; children?: ReactNode; art?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-10 text-center">
      {art ?? (
        <div className="grid aspect-[4/3] w-44 place-items-center bg-[#2d2a45] p-2.5">
          <div className="grid h-full w-full place-items-center border border-dashed border-(--linen)/30 bg-(--linen-2)">
            <Dabs set={set} count={5} size={56} />
          </div>
        </div>
      )}
      <p className="mt-5 font-paint text-[28px] leading-tight font-medium italic">{title}</p>
      <p className="mt-1.5 max-w-[30ch] text-[14px] leading-relaxed text-(--ink-2)">{body}</p>
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

/** a confirmation as a bottom sheet (never a centred modal on phones) */
export function ConfirmSheet({ open, onClose, onConfirm, title, body, confirmLabel, keepLabel = "keep it" }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: string; confirmLabel: string; keepLabel?: string }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} header={<SheetTitle title={title} />}>
      <p className="px-5 text-[15px] leading-relaxed text-(--ink-2)">{body}</p>
      <div className="grid gap-2 px-5 pt-5 pb-[calc(16px+var(--app-safe-bottom))]">
        <button type="button" className={pb.danger} onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button type="button" className={pb.ghost} onClick={onClose} data-autofocus>
          {keepLabel}
        </button>
      </div>
    </Sheet>
  );
}

/** the sheet header in serif italic, with an optional kicker line */
export function SheetTitle({ title, kicker, trailing }: { title: string; kicker?: string; trailing?: ReactNode }) {
  return (
    <div className="flex items-end gap-3 px-5 pt-1 pb-3">
      <div className="min-w-0 flex-1">
        {kicker && <p className="truncate text-[11px] font-bold tracking-[0.16em] text-(--violet)">{kicker}</p>}
        <h2 className="font-paint text-[28px] leading-tight font-medium italic">{title}</h2>
      </div>
      {trailing}
    </div>
  );
}

export function Avatar({ src, size = 36, className = "" }: { src: string; size?: number; className?: string }) {
  return <Img src={src} w={size * 2} h={size * 2} alt="" className={cx("shrink-0 rounded-full object-cover", className)} style={{ width: size, height: size }} />;
}

/** an inset grouped list, like ios settings, in linen */
export function Group({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="px-4">
      {label && <p className="px-2 pb-1.5 text-[11px] font-bold tracking-[0.16em] text-(--ink-2)">{label}</p>}
      <div className="divide-y divide-(--ink)/10 overflow-hidden rounded-2xl bg-(--linen-2)/80">{children}</div>
    </div>
  );
}

export function RowLink({ to, icon, children, detail }: { to: string; icon?: ReactNode; children: ReactNode; detail?: ReactNode }) {
  return (
    <Link to={to} className="app-pressable flex min-h-[52px] items-center gap-3 px-4 py-2.5">
      {icon && <span className="text-(--violet)">{icon}</span>}
      <span className="min-w-0 flex-1 text-[15px]">{children}</span>
      {detail && <span className="text-[13px] text-(--ink-2)">{detail}</span>}
      <ChevronRight size={18} className="text-(--ink-2)/60" aria-hidden />
    </Link>
  );
}
