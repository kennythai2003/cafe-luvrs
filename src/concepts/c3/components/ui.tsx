// concept 3 building blocks: buttons, chips, avatars, hearts, badges, skeletons, empty states.
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { openState } from "../../../lib/format";
import type { Cafe, User } from "../../../types";
import { Sticker, type StickerId } from "../stickers";
import { FLAVOUR, cx, to, type Flavour } from "../theme";

type BtnTone = "espresso" | "strawberry" | "matcha" | "caramel" | "blueberry" | "ghost" | "white";

const TONE: Record<BtnTone, string> = {
  espresso: "bg-[#2d1b12] text-[#fff6e9] hover:bg-[#46301f]",
  strawberry: "bg-[#ff6b8b] text-[#2d1b12] hover:bg-[#ff829d]",
  matcha: "bg-[#7cc36b] text-[#2d1b12] hover:bg-[#8fd07e]",
  caramel: "bg-[#f2b35a] text-[#2d1b12] hover:bg-[#f6c172]",
  blueberry: "bg-[#6f7cff] text-white hover:bg-[#818cff]",
  white: "bg-white text-[#2d1b12] hover:bg-[#fffaf2]",
  ghost: "bg-transparent text-[#2d1b12] hover:bg-[#2d1b12]/[0.06]",
};

export function btnClass(tone: BtnTone = "espresso", { size = "md", sticker = false }: { size?: "sm" | "md" | "lg"; sticker?: boolean } = {}) {
  return cx(
    "squish inline-flex select-none items-center justify-center gap-2 rounded-full font-play font-semibold tracking-[0.01em] whitespace-nowrap",
    "disabled:cursor-not-allowed disabled:opacity-45",
    size === "sm" && "h-9 px-3.5 text-[14px]",
    size === "md" && "h-11 px-5 text-[15px]",
    size === "lg" && "h-14 px-7 text-[17px]",
    sticker ? "press-shadow border-2 border-[#2d1b12] shadow-[3px_3px_0_#2d1b12]" : tone !== "ghost" && "border-2 border-transparent",
    TONE[tone],
  );
}

export function Button({ tone = "espresso", size, sticker, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: BtnTone; size?: "sm" | "md" | "lg"; sticker?: boolean }) {
  return <button type="button" className={cx(btnClass(tone, { size, sticker }), className)} {...rest} />;
}

// colourful toggle chip; aria-pressed carries the state
export function Chip({ on, flavour = "blueberry", onClick, children, className, count }: { on: boolean; flavour?: Flavour; onClick: () => void; children: ReactNode; className?: string; count?: number }) {
  const f = FLAVOUR[flavour];
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cx(
        "squish inline-flex h-10 items-center gap-1.5 rounded-full border-2 px-4 font-play text-[15px] font-medium",
        on ? "border-[#2d1b12] shadow-[2px_2px_0_#2d1b12]" : "border-[#2d1b12]/15 bg-white hover:border-[#2d1b12]/40",
        className,
      )}
      style={on ? { backgroundColor: f.ink, color: flavour === "blueberry" ? "#fff" : "#2d1b12" } : undefined}
    >
      {children}
      {count !== undefined && <span className="text-[12px] opacity-60">{count}</span>}
    </button>
  );
}

export function Tag({ flavour = "caramel", children, className }: { flavour?: Flavour; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-round text-[12.5px] font-bold text-[#2d1b12]", className)} style={{ backgroundColor: FLAVOUR[flavour].tint }}>
      {children}
    </span>
  );
}

export function Avatar({ user, size = 40, ring = "#fff", className }: { user: User; size?: number; ring?: string; className?: string }) {
  return (
    <Img
      src={user.avatar}
      w={size * 2}
      h={size * 2}
      alt=""
      className={cx("shrink-0 rounded-full object-cover", className)}
      style={{ width: size, height: size, boxShadow: `0 0 0 2px ${ring}` }}
    />
  );
}

export function UserChip({ user }: { user: User }) {
  return (
    <Link to={to(user.id === "u-me" ? "me" : `people/${user.id}`)} className="squish inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1 font-bold hover:bg-[#2d1b12]/[0.06]">
      <Avatar user={user} size={28} />
      <span>{user.name}</span>
    </Link>
  );
}

// optional rating as little hearts; always says what it is to screen readers
export function Hearts({ value, size = 14, className }: { value: number; size?: number; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-0.5", className)} role="img" aria-label={`${value} of 5 hearts`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
          <path d="M12 21 C 4 15, 1 10, 4 6 C 7 2.5, 10.5 4, 12 7 C 13.5 4, 17 2.5, 20 6 C 23 10, 20 15, 12 21 Z" fill={i <= value ? "#ff6b8b" : "#2d1b12"} fillOpacity={i <= value ? 1 : 0.12} />
        </svg>
      ))}
    </span>
  );
}

export function OpenBadge({ cafe, className }: { cafe: Cafe; className?: string }) {
  const s = openState(cafe);
  return (
    <span
      className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-round text-[12.5px] font-extrabold", s.open ? "bg-[#7cc36b] text-[#1d3a14]" : "bg-[#2d1b12]/[0.08] text-[#2d1b12]/70", className)}
    >
      <span className={cx("size-2 rounded-full", s.open ? "bg-[#1d3a14] animate-pulse" : "bg-[#2d1b12]/40")} aria-hidden />
      {s.open ? "open now" : s.label}
    </span>
  );
}

export function SectionHead({ title, kicker, sticker, action, id }: { title: string; kicker?: string; sticker?: StickerId; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        {sticker && <Sticker id={sticker} size={44} tilt={-10} />}
        <div>
          {kicker && <p className="font-round text-[13px] font-extrabold text-[#2d1b12]/55">{kicker}</p>}
          <h2 id={id} className="font-play text-[24px] leading-tight font-bold md:text-[28px]">
            {title}
          </h2>
        </div>
      </div>
      {action}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-3xl bg-white/70 p-3" aria-hidden>
      <div className="skeleton aspect-[4/3] rounded-2xl" />
      <div className="skeleton mt-3 h-5 w-2/3 rounded-full" />
      <div className="skeleton mt-2 h-4 w-1/2 rounded-full" />
      <div className="mt-3 flex gap-2">
        <div className="skeleton h-6 w-16 rounded-full" />
        <div className="skeleton h-6 w-20 rounded-full" />
      </div>
    </div>
  );
}

export function EmptyState({ sticker = "cat", title, body, children, flavour = "caramel" }: { sticker?: StickerId; title: string; body?: string; children?: ReactNode; flavour?: Flavour }) {
  return (
    <div className="rise flex flex-col items-center rounded-3xl border-2 border-dashed border-[#2d1b12]/20 px-6 py-12 text-center" style={{ backgroundColor: FLAVOUR[flavour].tint }}>
      <Sticker id={sticker} size={84} tilt={-8} className="float" />
      <h3 className="mt-4 font-play text-[22px] font-bold">{title}</h3>
      {body && <p className="mt-1 max-w-sm text-[15px] text-[#2d1b12]/70">{body}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

export function PageWrap({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-[1200px] px-4 md:px-6 lg:px-8", className)}>{children}</div>;
}
