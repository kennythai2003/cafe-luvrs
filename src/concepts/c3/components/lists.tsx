// lists ("folders" in your stash): the create/edit dialog, the add-to-a-list popover, and folder art.
import { useState, type FormEvent } from "react";
import { Check, FolderPlus, Lock, Globe, Plus } from "lucide-react";
import { useCollections } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe, Collection } from "../../../types";
import { useListColours } from "../localState";
import { FLAVOUR, FLAVOURS, cx, flavourOf, type Flavour } from "../theme";
import { Dialog, Popover } from "./overlay";
import { Button, btnClass } from "./ui";

export function useListFlavour() {
  const { all } = useListColours();
  return (c: Collection): Flavour => all[c.id] ?? flavourOf(c.id);
}

const EMOJIS = ["☕", "🍵", "🥐", "💻", "🌿", "☀️", "🌙", "🍓", "🤍", "📚", "🐈", "✨"];

interface ListDialogProps {
  open: boolean;
  onClose: () => void;
  existing?: Collection;
  /** called with the new list after create */
  onCreated?: (c: Collection) => void;
}

export function ListDialog({ open, onClose, existing, onCreated }: ListDialogProps) {
  // remount the form each time it opens so it starts from fresh values
  return open ? <ListDialogInner onClose={onClose} existing={existing} onCreated={onCreated} /> : null;
}

function ListDialogInner({ onClose, existing, onCreated }: Omit<ListDialogProps, "open">) {
  const { createCollection, updateCollection } = useStore();
  const { set: setColour } = useListColours();
  const flavourFor = useListFlavour();
  const { toast } = useToasts();
  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [emoji, setEmoji] = useState(existing?.emoji ?? "☕");
  const [isPublic, setPublic] = useState(existing?.isPublic ?? true);
  const [flavour, setFlavour] = useState<Flavour>(existing ? flavourFor(existing) : "strawberry");
  const [tried, setTried] = useState(false);
  const nameOk = name.trim().length > 0 && name.trim().length <= 40;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!nameOk) return;
    const patch = { name: name.trim().toLowerCase(), description: description.trim().toLowerCase(), emoji, isPublic };
    if (existing) {
      updateCollection(existing.id, patch);
      setColour(existing.id, flavour);
      toast(`“${patch.name}” is all spruced up`);
    } else {
      const c = createCollection(patch);
      setColour(c.id, flavour);
      toast(`new list “${patch.name}” made`);
      onCreated?.(c);
    }
    onClose();
  };

  return (
    <Dialog open onClose={onClose} title={existing ? "edit list" : "make a new list"} sticker="sparkle" tint={FLAVOUR[flavour].tint}>
      <form id="c3-list-form" onSubmit={submit} className="space-y-5 pt-2" noValidate>
        <div>
          <label htmlFor="c3-list-name" className="font-play text-[15px] font-semibold">
            name it
          </label>
          <input
            id="c3-list-name"
            data-autofocus
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="sunday slow mornings"
            aria-invalid={tried && !nameOk}
            aria-describedby={tried && !nameOk ? "c3-list-name-err" : undefined}
            className="mt-1.5 h-12 w-full rounded-2xl border-2 border-[#2d1b12] bg-white px-4 text-[16px] outline-none placeholder:text-[#2d1b12]/35 focus-visible:shadow-[3px_3px_0_#6f7cff]"
          />
          {tried && !nameOk && (
            <p id="c3-list-name-err" className="mt-1 text-[13px] font-bold text-[#c2264a]">
              every list needs a name
            </p>
          )}
        </div>
        <div>
          <label htmlFor="c3-list-desc" className="font-play text-[15px] font-semibold">
            what's it for? <span className="font-round text-[13px] font-normal opacity-60">(optional)</span>
          </label>
          <input
            id="c3-list-desc"
            value={description}
            maxLength={90}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="cafes that feel like a hug"
            className="mt-1.5 h-12 w-full rounded-2xl border-2 border-[#2d1b12]/25 bg-white px-4 text-[16px] outline-none placeholder:text-[#2d1b12]/35 focus-visible:border-[#2d1b12]"
          />
        </div>
        <fieldset>
          <legend className="font-play text-[15px] font-semibold">pick a colour</legend>
          <div className="mt-2 flex gap-2">
            {FLAVOURS.map((fl) => (
              <button
                key={fl}
                type="button"
                aria-pressed={flavour === fl}
                aria-label={FLAVOUR[fl].label}
                onClick={() => setFlavour(fl)}
                className={cx("squish grid size-11 place-items-center rounded-full border-2", flavour === fl ? "border-[#2d1b12] shadow-[2px_2px_0_#2d1b12]" : "border-white")}
                style={{ backgroundColor: FLAVOUR[fl].ink }}
              >
                {flavour === fl && <Check size={18} strokeWidth={3} aria-hidden />}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-play text-[15px] font-semibold">and an emoji</legend>
          <div className="mt-2 grid grid-cols-6 gap-1.5">
            {EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                aria-pressed={emoji === em}
                aria-label={`emoji ${em}`}
                onClick={() => setEmoji(em)}
                className={cx("squish grid h-11 place-items-center rounded-2xl text-[22px]", emoji === em ? "bg-white shadow-[0_0_0_2px_#2d1b12]" : "hover:bg-white/60")}
              >
                {em}
              </button>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          role="switch"
          aria-checked={isPublic}
          onClick={() => setPublic((p) => !p)}
          className="squish flex w-full items-center gap-3 rounded-2xl bg-white/70 p-3 text-left hover:bg-white"
        >
          <span className={cx("relative h-7 w-12 shrink-0 rounded-full border-2 border-[#2d1b12] transition-colors", isPublic ? "bg-[#7cc36b]" : "bg-[#2d1b12]/10")}>
            <span className={cx("absolute top-0.5 size-5 rounded-full border-2 border-[#2d1b12] bg-white transition-[left] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]", isPublic ? "left-[22px]" : "left-0.5")} />
          </span>
          <span className="flex-1">
            <span className="flex items-center gap-1.5 font-play text-[15px] font-semibold">
              {isPublic ? <Globe size={15} aria-hidden /> : <Lock size={15} aria-hidden />}
              {isPublic ? "anyone can see it" : "just for you"}
            </span>
            <span className="text-[13px] opacity-65">public lists show up on your profile</span>
          </span>
        </button>
        <div className="flex justify-end gap-2 pt-1">
          <Button tone="white" onClick={onClose}>
            cancel
          </Button>
          <button type="submit" className={btnClass("espresso", { sticker: true })}>
            {existing ? "save changes" : "make list"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

// "add to a list": colourful list chips that toggle membership + create new
export function AddToListButton({ cafe, align = "left" }: { cafe: Cafe; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const lists = useCollections();
  const flavourFor = useListFlavour();
  const { toggleInCollection } = useStore();
  const { toast } = useToasts();
  const inCount = lists.filter((l) => l.cafeIds.includes(cafe.id)).length;

  const toggle = (l: Collection) => {
    const now = toggleInCollection(l.id, cafe.id);
    toast(now ? `added to ${l.emoji} ${l.name}` : `removed from ${l.name}`, { tone: now ? "success" : "info", action: { label: "undo", onClick: () => toggleInCollection(l.id, cafe.id) } });
  };

  return (
    <div className="relative">
      <button
        type="button"
        data-popover-trigger
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className={cx(btnClass("white", { sticker: true }), "h-12", open && "bg-[#e5e7ff]")}
      >
        <FolderPlus size={18} aria-hidden />
        {inCount ? `in ${inCount} ${inCount === 1 ? "list" : "lists"}` : "add to a list"}
      </button>
      <Popover open={open && !creating} onClose={() => setOpen(false)} label="add to a list" align={align}>
        <p className="font-play text-[18px] font-bold">pop it in a list</p>
        <p className="text-[13px] text-[#2d1b12]/60">tap a list to add or remove {cafe.name}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {lists.map((l) => {
            const on = l.cafeIds.includes(cafe.id);
            const f = FLAVOUR[flavourFor(l)];
            return (
              <li key={l.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(l)}
                  className={cx("squish inline-flex h-10 items-center gap-1.5 rounded-full border-2 px-3.5 font-play text-[14.5px] font-medium", on ? "border-[#2d1b12] shadow-[2px_2px_0_#2d1b12]" : "border-transparent")}
                  style={{ backgroundColor: on ? f.ink : f.tint }}
                >
                  <span aria-hidden>{l.emoji}</span>
                  {l.name}
                  {on && <Check size={15} strokeWidth={3} aria-hidden />}
                </button>
              </li>
            );
          })}
          <li>
            <button type="button" onClick={() => setCreating(true)} className="squish inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-dashed border-[#2d1b12]/40 px-3.5 font-play text-[14.5px] font-medium hover:border-[#2d1b12] hover:bg-white">
              <Plus size={15} aria-hidden /> new list
            </button>
          </li>
        </ul>
        <div className="mt-4 flex justify-end">
          <Button tone="espresso" size="sm" onClick={() => setOpen(false)}>
            done
          </Button>
        </div>
      </Popover>
      <ListDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(c) => {
          toggleInCollection(c.id, cafe.id);
        }}
      />
    </div>
  );
}
