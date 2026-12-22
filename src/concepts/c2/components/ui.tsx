import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { openState } from "../../../lib/format";
import type { Cafe, User } from "../../../types";
import { btn, label, press } from "../theme";

// ------------------------------------------------------------------ small building blocks

export function Avatar({ user, size = 32, className = "" }: { user: User; size?: number; className?: string }) {
  return (
    <Img
      src={user.avatar}
      w={size * 2}
      h={size * 2}
      alt=""
      className={`shrink-0 rounded-full object-cover ${className}`}
      style={{ width: size, height: size }}
      placeholder="#ecebe9"
    />
  );
}

// "open until 5pm" in accent green, "opens 8am tomorrow" in grey
export function OpenState({ cafe, className = "" }: { cafe: Cafe; className?: string }) {
  const s = openState(cafe);
  return (
    <span className={`inline-flex items-center gap-1.5 ${s.open ? "text-[#1f6f4a]" : "text-[#6b6b6b]"} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.open ? "bg-[#1f6f4a]" : "bg-[#c4c2bf]"}`} aria-hidden />
      {s.label}
    </span>
  );
}

export function SectionHead({ title, kicker, action, id }: { title: string; kicker?: string; action?: ReactNode; id?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-[#e7e5e4] pb-3">
      <div>
        {kicker && <p className={label}>{kicker}</p>}
        <h2 id={id} className="mt-1 font-display text-[28px] leading-none tracking-[-0.01em] md:text-[32px]">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

// segmented control with roving arrow-key focus (role=tablist so screen readers announce it)
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label: aria,
  size = "md",
  controls,
}: {
  options: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: "sm" | "md";
  controls?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + options.length) % options.length;
    onChange(options[n].value);
    refs.current[n]?.focus();
  };
  return (
    <div role="tablist" aria-label={aria} className="inline-flex max-w-full rounded-full bg-[#f0efed] p-1">
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            type="button"
            aria-selected={on}
            aria-controls={controls}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={`${size === "sm" ? "h-7 px-3 text-[12px]" : "h-8 px-4 text-[13px]"} whitespace-nowrap rounded-full font-medium ${press} ${
              on ? "bg-white text-[#111] shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-[#6b6b6b] hover:text-[#111]"
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className={`ml-1.5 tabular-nums ${on ? "text-[#6b6b6b]" : "text-[#a3a3a3]"}`}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

// underline tabs for page sub-sections (cafe detail, profile)
export function UnderlineTabs<T extends string>({
  options,
  value,
  onChange,
  label: aria,
  idBase,
}: {
  options: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
  idBase: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  return (
    <div role="tablist" aria-label={aria} className="no-scrollbar flex gap-7 overflow-x-auto border-b border-[#e7e5e4]">
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${idBase}-tab-${o.value}`}
            role="tab"
            type="button"
            aria-selected={on}
            aria-controls={`${idBase}-panel`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const n = (i + d + options.length) % options.length;
              onChange(options[n].value);
              refs.current[n]?.focus();
            }}
            className={`relative -mb-px shrink-0 border-b py-3 text-[14px] transition-colors duration-150 ${
              on ? "border-[#111] font-medium text-[#111]" : "border-transparent text-[#6b6b6b] hover:text-[#111]"
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className="ml-1.5 tabular-nums text-[#a3a3a3]">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 border-y border-[#e7e5e4] py-12 md:items-center md:text-center">
      <p className="font-display text-[30px] italic leading-none">{title}</p>
      <p className="max-w-[40ch] text-[14px] leading-relaxed text-[#6b6b6b]">{body}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

// a list row skeleton shared by search, home and collections
export function RowSkeleton({ thumb = true }: { thumb?: boolean }) {
  return (
    <div className="flex items-center gap-4 border-b border-[#e7e5e4] py-4" aria-hidden>
      {thumb && <div className="skeleton h-16 w-16 shrink-0 rounded-xl md:h-20 md:w-20" />}
      <div className="flex-1 space-y-2.5">
        <div className="skeleton h-5 w-2/5 rounded" />
        <div className="skeleton h-3 w-3/5 rounded" />
        <div className="skeleton h-3 w-1/4 rounded" />
      </div>
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link to={href} className={`${btn.quiet} -ml-3`}>
      <span aria-hidden>←</span> {children}
    </Link>
  );
}

// tiny numeric rating chip: ratings are optional and never the headline
export function RatingChip({ value }: { value: number }) {
  return (
    <span className="inline-flex h-5 items-center rounded-full border border-[#e7e5e4] px-2 text-[11px] font-medium tabular-nums text-[#6b6b6b]" aria-label={`rated ${value} out of 5`}>
      {Number.isInteger(value) ? value : value.toFixed(1)}/5
    </span>
  );
}
