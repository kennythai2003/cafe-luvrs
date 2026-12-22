import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../theme";

// an underline tab strip with real tab semantics (arrow keys move between tabs)
export function Tabs<T extends string>({ value, onChange, tabs, label, children }: { value: T; onChange: (v: T) => void; tabs: Array<{ value: T; label: string; count?: number }>; label: string; children: ReactNode }) {
  const base = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const n = (i + dir + tabs.length) % tabs.length;
    onChange(tabs[n].value);
    refs.current[n]?.focus();
  };
  return (
    <div>
      <div role="tablist" aria-label={label} className="no-scrollbar flex gap-1 overflow-x-auto border-b border-(--line)">
        {tabs.map((t, i) => {
          const on = t.value === value;
          return (
            <button
              key={t.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              id={`${base}-t-${t.value}`}
              aria-selected={on}
              aria-controls={`${base}-p`}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(t.value)}
              onKeyDown={(e) => onKey(e, i)}
              className={cx(
                "relative -mb-px flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-3 text-[14.5px] font-semibold transition-colors duration-150",
                on ? "border-(--ember) text-(--ink)" : "border-transparent text-(--mute) hover:text-(--ink)",
              )}
            >
              {t.label}
              {t.count !== undefined && <span className="font-mono text-[11.5px] text-(--mute)">{t.count}</span>}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${base}-p`} aria-labelledby={`${base}-t-${value}`} className="pt-5">
        {children}
      </div>
    </div>
  );
}
