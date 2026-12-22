import { Bookmark, Check, Lock, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useCollections } from "../../../hooks/useSelectors";
import { plural } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe } from "../../../types";
import { btn, input, label, press } from "../theme";
import { Sheet } from "./Sheet";
import { useSaveToggle } from "./useSaveToggle";

// the bookmark toggle. "icon" for rows, "full" for the cafe detail header.
export function SaveButton({ cafe, variant = "icon", className = "" }: { cafe: Cafe; variant?: "icon" | "full"; className?: string }) {
  const { isSaved } = useStore();
  const toggle = useSaveToggle();
  const on = isSaved(cafe.id);
  const icon = <Bookmark key={String(on)} size={variant === "full" ? 17 : 18} strokeWidth={1.75} className={on ? "c2-pop fill-current" : ""} aria-hidden />;
  if (variant === "full") {
    return (
      <button
        type="button"
        aria-pressed={on}
        onClick={() => toggle(cafe)}
        className={`${on ? btn.primary : btn.ghost} ${className}`}
      >
        {icon}
        {on ? "saved" : "save"}
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `remove ${cafe.name} from wishlist` : `save ${cafe.name} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(cafe);
      }}
      className={`${btn.icon} ${on ? "text-[#111]" : "text-[#a3a3a3]! hover:text-[#111]!"} ${className}`}
    >
      {icon}
    </button>
  );
}

function ListRow({ on, title, meta, onClick, priv }: { on: boolean; title: string; meta: string; onClick: () => void; priv?: boolean }) {
  return (
    <li>
      <button type="button" aria-pressed={on} onClick={onClick} className={`flex w-[calc(100%+1rem)] items-center gap-4 py-3.5 text-left hover:bg-[#f2f1ef]/60 ${press} -mx-2 rounded-xl px-2`}>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 font-display text-[21px] leading-tight">
            {title}
            {priv && <Lock size={12} strokeWidth={2} className="text-[#a3a3a3]" aria-label="private" />}
          </span>
          <span className="block text-[12px] text-[#6b6b6b]">{meta}</span>
        </span>
        <span className={`grid h-6 w-6 place-items-center rounded-full border transition-colors duration-150 ${on ? "border-[#1f6f4a] bg-[#1f6f4a] text-white" : "border-[#d6d3d1] text-transparent"}`} aria-hidden>
          <Check size={14} strokeWidth={2.5} />
        </span>
      </button>
    </li>
  );
}

// "add to list": wishlist + your collections with checkmarks, and an inline "new list"
export function AddToListSheet({ cafe, open, onClose }: { cafe: Cafe; open: boolean; onClose: () => void }) {
  const { isSaved, toggleInCollection, createCollection } = useStore();
  const toggleSave = useSaveToggle();
  const { toast } = useToasts();
  const lists = useCollections();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const create = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim().toLowerCase();
    if (!n) return;
    createCollection({ name: n, description: "", emoji: "", isPublic: true, cafeIds: [cafe.id] });
    toast(`created ${n} with ${cafe.name}`);
    setName("");
    setCreating(false);
  };

  return (
    <Sheet open={open} onClose={onClose} title="add to list" description={cafe.name} footer={<button type="button" className={btn.primary} onClick={onClose}>done</button>}>
      <ul aria-label="your lists" className="divide-y divide-[#e7e5e4] border-y border-[#e7e5e4]">
        <ListRow on={isSaved(cafe.id)} title="wishlist" meta="cafes you want to try" onClick={() => toggleSave(cafe)} />
        {lists.map((c) => {
          const on = c.cafeIds.includes(cafe.id);
          return (
            <ListRow
              key={c.id}
              on={on}
              priv={!c.isPublic}
              title={c.name}
              meta={plural(c.cafeIds.length, "cafe")}
              onClick={() => {
                const now = toggleInCollection(c.id, cafe.id);
                toast(now ? `added to ${c.name}` : `removed from ${c.name}`, { action: { label: "undo", onClick: () => toggleInCollection(c.id, cafe.id) } });
              }}
            />
          );
        })}
      </ul>
      {creating ? (
        <form onSubmit={create} className="mt-4 flex gap-2">
          <label className="sr-only" htmlFor="c2-new-list">
            new list name
          </label>
          <input id="c2-new-list" autoFocus value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g. sunday mornings" className={input} />
          <button type="submit" className={btn.accent} disabled={!name.trim()}>
            create
          </button>
        </form>
      ) : (
        <button type="button" onClick={() => setCreating(true)} className={`${btn.quiet} mt-3 -ml-3 text-[#111]!`}>
          <Plus size={16} strokeWidth={1.75} /> new list
        </button>
      )}
      <p className={`${label} mt-5`}>new lists are public; make one private from saved</p>
    </Sheet>
  );
}
