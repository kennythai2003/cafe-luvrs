import { Bookmark, BookmarkCheck, UserCheck, UserPlus, X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { ID, User } from "../../../types";
import { btn, cx, firstName, to } from "../theme";

// ---------------------------------------------------------------- people

export function Avatar({ user, size = 40, ring, className }: { user: User; size?: number; ring?: boolean; className?: string }) {
  return (
    <Img
      src={user.avatar}
      w={size * 2 > 160 ? 160 : Math.max(64, size * 2)}
      h={size * 2 > 160 ? 160 : Math.max(64, size * 2)}
      alt=""
      placeholder="#262b36"
      className={cx("shrink-0 rounded-full object-cover", ring && "ring-2 ring-(--bg)", className)}
      style={{ width: size, height: size }}
    />
  );
}

/** overlapping faces, with a "+n" chip when there are more */
export function AvatarStack({ users, size = 28, max = 4, label }: { users: User[]; size?: number; max?: number; label?: string }) {
  const shown = users.slice(0, max);
  const extra = users.length - shown.length;
  return (
    <span className="inline-flex items-center" role="img" aria-label={label ?? users.map((u) => u.name).join(", ")}>
      {shown.map((u, i) => (
        <span key={u.id} style={{ marginLeft: i ? -size * 0.32 : 0, zIndex: max - i }} className="relative">
          <Avatar user={u} size={size} ring />
        </span>
      ))}
      {extra > 0 && (
        <span
          className="relative grid place-items-center rounded-full bg-(--s3) font-mono text-[11px] text-(--ink) ring-2 ring-(--bg)"
          style={{ width: size, height: size, marginLeft: -size * 0.32 }}
        >
          +{extra}
        </span>
      )}
    </span>
  );
}

export function Handle({ user, className }: { user: User; className?: string }) {
  return <span className={cx("font-mono text-[12px] text-(--mute)", className)}>@{user.handle}</span>;
}

export function PersonLink({ id, className, children }: { id: ID; className?: string; children: ReactNode }) {
  const { meId } = useStore();
  return (
    <Link to={id === meId ? to("me") : to(`people/${id}`)} className={cx("rounded-md hover:underline decoration-(--peri) underline-offset-4", className)}>
      {children}
    </Link>
  );
}

export function FollowButton({ userId, size = "sm", className, compact }: { userId: ID; size?: "sm" | "md"; className?: string; compact?: boolean }) {
  const { isFollowing, toggleFollow, meId } = useStore();
  const { toast } = useToasts();
  if (userId === meId) return null;
  const on = isFollowing(userId);
  const name = firstName(getUser(userId)?.name ?? "them");
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={compact ? `${on ? "following" : "follow"} ${name}` : undefined}
      title={compact ? (on ? `following ${name}` : `follow ${name}`) : undefined}
      onClick={() => {
        const now = toggleFollow(userId);
        toast(now ? `you're following ${name} now` : `unfollowed ${name}`, {
          tone: now ? "success" : "info",
          action: { label: "undo", onClick: () => toggleFollow(userId) },
        });
      }}
      className={cx(
        btn.base,
        size === "sm" ? (compact ? "h-8 px-2.5 text-[13px] xl:px-3" : "h-8 px-3 text-[13px]") : btn.md,
        on ? "border border-(--line) text-(--mute) hover:border-(--danger) hover:text-(--danger)" : "bg-(--peri) text-[#0b1020] hover:bg-[#93b4ff]",
        className,
      )}
    >
      {on ? <UserCheck size={15} aria-hidden /> : <UserPlus size={15} aria-hidden />}
      {/* in narrow rails the label only appears once there is room for it */}
      <span className={compact ? "hidden xl:inline" : undefined}>{on ? "following" : "follow"}</span>
      <span className="sr-only"> {name}</span>
    </button>
  );
}

// ---------------------------------------------------------------- saving

export function useSaveWithUndo() {
  const { toggleSave } = useStore();
  const { toast } = useToasts();
  return (cafeId: ID) => {
    const now = toggleSave(cafeId);
    const name = getCafe(cafeId)?.name ?? "cafe";
    toast(now ? `saved ${name} to your wishlist` : `removed ${name} from your wishlist`, {
      tone: now ? "success" : "info",
      action: { label: "undo", onClick: () => toggleSave(cafeId) },
    });
    return now;
  };
}

/** icon-only save toggle (feed cards, rows) or a labelled pill */
export function SaveButton({ cafeId, variant = "icon", className }: { cafeId: ID; variant?: "icon" | "pill"; className?: string }) {
  const { isSaved } = useStore();
  const save = useSaveWithUndo();
  const on = isSaved(cafeId);
  const name = getCafe(cafeId)?.name ?? "cafe";
  const Icon = on ? BookmarkCheck : Bookmark;
  if (variant === "pill")
    return (
      <button type="button" aria-pressed={on} onClick={() => save(cafeId)} className={cx(btn.base, btn.md, on ? cx(btn.soft, "text-(--ember)") : btn.ghost, className)}>
        <Icon size={17} aria-hidden />
        {on ? "saved" : "save"}
      </button>
    );
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `unsave ${name}` : `save ${name}`}
      title={on ? "saved" : "save"}
      onClick={() => save(cafeId)}
      className={cx(
        "grid h-9 w-9 place-items-center rounded-full transition-[transform,background-color,color] duration-150 hover:bg-(--s3) active:scale-90",
        on ? "text-(--ember)" : "text-(--mute) hover:text-(--ink)",
        className,
      )}
    >
      <Icon size={18} aria-hidden fill={on ? "currentColor" : "none"} />
    </button>
  );
}

// ---------------------------------------------------------------- bits

export function Chip({
  children,
  pressed,
  onClick,
  tone = "default",
  className,
}: {
  children: ReactNode;
  pressed?: boolean;
  onClick?: () => void;
  tone?: "default" | "peri" | "mint" | "ember";
  className?: string;
}) {
  const toneOn = { default: "border-(--ink) bg-(--ink) text-(--bg)", peri: "border-(--peri) bg-(--peri) text-[#0b1020]", mint: "border-(--mint) bg-(--mint) text-[#06231a]", ember: "border-(--ember) bg-(--ember) text-(--ember-ink)" }[tone];
  const cls = cx(
    "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-[transform,background-color,color,border-color] duration-150",
    pressed ? toneOn : "border-(--line) bg-(--s1) text-(--ink)",
    onClick && "hover:border-(--line-2) active:scale-[.95]",
    onClick && !pressed && "hover:bg-(--s2)",
    className,
  );
  if (!onClick) return <span className={cls}>{children}</span>;
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

/** a "#vibe" tag in periwinkle: how the club labels moods */
export function Vibe({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md bg-[rgb(122_162_255/.12)] px-2 py-0.5 text-[12.5px] font-medium text-(--peri)">
      <span aria-hidden className="mr-0.5 opacity-70">
        #
      </span>
      {children}
    </span>
  );
}

export function SectionHead({ title, action, id }: { title: string; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 id={id} className="text-[15px] font-bold tracking-tight text-(--ink)">
        {title}
      </h2>
      {action}
    </div>
  );
}

export function Card({ children, className, as: As = "section", ...rest }: { children: ReactNode; className?: string; as?: "section" | "article" | "div" | "aside"; "aria-labelledby"?: string }) {
  return (
    <As className={cx("rounded-2xl border border-(--line) bg-(--s1)", className)} {...rest}>
      {children}
    </As>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-(--line-2) px-6 py-12 text-center">
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-(--s2) text-(--ember)">{icon}</div>
      <p className="text-[16px] font-bold">{title}</p>
      <p className="mt-1 max-w-sm text-[14px] text-(--mute)">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** a segmented tab strip; tabs are buttons with aria-pressed (they filter in place, no panels) */
export function Segmented<T extends string>({ value, onChange, options, label, className }: { value: T; onChange: (v: T) => void; options: Array<{ value: T; label: string; count?: number }>; label: string; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cx("no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-(--line) bg-(--s1) p-1", className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cx(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[.96]",
              on ? "bg-(--ink) text-(--bg)" : "text-(--mute) hover:bg-(--s2) hover:text-(--ink)",
            )}
          >
            {o.label}
            {o.count !== undefined && <span className={cx("font-mono text-[11px]", on ? "text-[#4a4e57]" : "text-(--mute)")}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- dialogs
// native <dialog> + showModal(): focus is trapped, escape closes, and we hand focus back ourselves.

export function Dialog({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const isOpen = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      d.showModal();
      isOpen.current = true;
    } else if (!open && d.open) {
      d.close();
      isOpen.current = false;
      returnTo.current?.focus?.();
    }
  }, [open]);

  // if the dialog unmounts while open, still give focus back (if that element still exists)
  useEffect(
    () => () => {
      if (isOpen.current && returnTo.current?.isConnected) returnTo.current.focus();
    },
    [],
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="c5-dialog"
      style={wide ? { width: "min(680px, calc(100vw - 32px))" } : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // backdrop click
      }}
    >
      {open && (
        <>
          <header className="flex items-center justify-between gap-3 border-b border-(--line) px-5 py-4">
            <h2 id={titleId} className="text-[17px] font-bold tracking-tight">
              {title}
            </h2>
            <button type="button" onClick={onClose} aria-label="close" className="grid h-9 w-9 place-items-center rounded-full text-(--mute) transition-colors duration-150 hover:bg-(--s2) hover:text-(--ink) active:scale-90">
              <X size={18} aria-hidden />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-(--line) px-5 py-3">{footer}</footer>}
        </>
      )}
    </dialog>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, body, confirmLabel, danger = true }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: string; confirmLabel: string; danger?: boolean }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button type="button" onClick={onClose} className={cx(btn.base, btn.md, btn.ghost)}>
            cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={cx(btn.base, btn.md, danger ? btn.danger : btn.primary)}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-[14.5px] leading-relaxed text-(--mute)">{body}</p>
    </Dialog>
  );
}

export function Field({ label, hint, error, children, htmlFor, counter }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor: string; counter?: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[13.5px] font-semibold">
          {label}
        </label>
        {counter && <span className="font-mono text-[11px] text-(--mute)">{counter}</span>}
      </div>
      {children}
      {error ? (
        <p id={`${htmlFor}-err`} className="mt-1.5 text-[12.5px] text-(--danger)">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="mt-1.5 text-[12.5px] text-(--mute)">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
