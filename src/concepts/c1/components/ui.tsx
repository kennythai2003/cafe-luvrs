// small building blocks in the journal's voice: buttons, ink dots, stamps, headings, avatars.
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { Img } from "../../../components/Img";
import type { User } from "../../../types";
import { roman } from "../theme";

type Variant = "ink" | "line" | "ghost" | "seal";
type Size = "sm" | "md";

export const btn = (variant: Variant = "ink", size: Size = "md") =>
  [
    "inline-flex items-center justify-center gap-2 rounded-full font-journal transition-[background,color,border-color,transform] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 select-none",
    size === "sm" ? "h-9 px-3.5 text-[14px]" : "h-11 px-5 text-[15px]",
    variant === "ink" && "bg-(--ink-2) text-(--paper-hi) hover:bg-(--ink) aria-pressed:bg-(--muted)",
    variant === "seal" && "bg-(--seal) text-(--paper-hi) hover:bg-[#9e2c23]",
    variant === "line" && "border border-(--ink-2)/40 text-(--ink-2) hover:border-(--ink-2) hover:bg-(--paper-lo) aria-pressed:border-(--ink-2) aria-pressed:bg-(--paper-lo)",
    variant === "ghost" && "text-(--muted) hover:bg-(--paper-lo) hover:text-(--ink-2)",
  ]
    .filter(Boolean)
    .join(" ");

export function Button({ variant, size, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={`${btn(variant, size)} ${className}`} {...rest} />;
}

export function LinkButton({ variant, size, className = "", ...rest }: LinkProps & { variant?: Variant; size?: Size }) {
  return <Link className={`${btn(variant, size)} ${className}`} {...rest} />;
}

// optional rating as five small ink dots; never the headline
export function InkDots({ value, className = "", label = true }: { value: number; className?: string; label?: boolean }) {
  const full = Math.round(value);
  return (
    <span className={`inline-flex items-center gap-[3px] ${className}`} role={label ? "img" : undefined} aria-label={label ? `${value.toFixed(value % 1 ? 1 : 0)} of 5 ink dots` : undefined}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} aria-hidden className={`block h-[7px] w-[7px] rounded-full ${i <= full ? "bg-(--ink-2)" : "border border-(--ink-2)/35"}`} style={{ borderRadius: i % 2 ? "50% 45% 55% 50%" : "48% 55% 45% 52%" }} />
      ))}
    </span>
  );
}

// a vibe word pressed into the page like a rubber stamp
export function Stamp({ children, tone = "seal", className = "" }: { children: ReactNode; tone?: "seal" | "ink"; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-[3px] border-[1.5px] px-2 py-[1px] font-journal text-[12.5px] tracking-wide ${tone === "seal" ? "border-(--seal)/70 text-(--seal)" : "border-(--ink-2)/45 text-(--ink-2)/80"} ${className}`}
    >
      {children}
    </span>
  );
}

export function Hand({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-hand text-(--muted) ${className}`}>{children}</span>;
}

// a chapter heading: roman numeral, title, an optional handwritten aside, and a rule
export function ChapterHead({ no, title, aside, action, id }: { no?: number; title: ReactNode; aside?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <header className="mb-6 flex flex-wrap items-end gap-x-4 gap-y-1 border-b border-(--rule) pb-3">
      {no != null && <span className="font-journal text-[15px] italic text-(--seal)">{roman(no)}.</span>}
      <h2 id={id} className="font-journal text-[28px] leading-none font-[450] tracking-[-0.01em] text-(--ink) md:text-[34px]">
        {title}
      </h2>
      {aside && <Hand className="text-[21px] leading-none">{aside}</Hand>}
      {action && <div className="ml-auto">{action}</div>}
    </header>
  );
}

export function Avatar({ user, size = 40, className = "" }: { user: User; size?: number; className?: string }) {
  return (
    <Img
      src={user.avatar}
      w={size * 2}
      h={size * 2}
      alt=""
      className={`shrink-0 rounded-full object-cover ring-2 ring-(--paper-hi) cj-photo ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton rounded-[4px] ${className}`} />;
}

// a quiet empty page with a painting and one next step
export function EmptyPage({ art, title, children, action }: { art?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-10 text-center">
      {art && <div className="mb-4 w-48 opacity-90">{art}</div>}
      <p className="font-journal text-[22px] italic text-(--ink)">{title}</p>
      {children && <div className="mt-2 text-[15px] leading-relaxed text-(--muted)">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
