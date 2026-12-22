import { Check, Globe, Lock, Plus } from "lucide-react";
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser, useCollections } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe, Collection } from "../../../types";
import { btn, cx, to } from "../theme";
import { Avatar, Dialog } from "./ui";

const EMOJIS = ["☕", "🥐", "🍵", "💻", "🌙", "☀️", "🌿", "🍒", "🤍", "📚"];

// ---------------------------------------------------------------- add a cafe to your lists

export function AddToCollectionDialog({ open, onClose, cafe }: { open: boolean; onClose: () => void; cafe: Cafe }) {
  const mine = useCollections();
  const { toggleInCollection, createCollection } = useStore();
  const { toast } = useToasts();
  const [name, setName] = useState("");
  const nameId = useId();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`add ${cafe.name} to a list`}
      footer={
        <button type="button" onClick={onClose} className={cx(btn.base, btn.md, btn.primary)}>
          done
        </button>
      }
    >
      {mine.length > 0 ? (
        <ul className="space-y-1.5" aria-label="your lists">
          {mine.map((c) => {
            const on = c.cafeIds.includes(cafe.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    const now = toggleInCollection(c.id, cafe.id);
                    toast(now ? `added to ${c.name}` : `removed from ${c.name}`, { tone: now ? "success" : "info", action: { label: "undo", onClick: () => toggleInCollection(c.id, cafe.id) } });
                  }}
                  className={cx(
                    "flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[.99]",
                    on ? "border-(--ember) bg-[rgb(255_138_61/.08)]" : "border-(--line) hover:border-(--line-2) hover:bg-(--s2)",
                  )}
                >
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-(--s3) text-[20px]" aria-hidden>
                    {c.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-semibold">{c.name}</span>
                    <span className="flex items-center gap-1 font-mono text-[11.5px] text-(--mute)">
                      {c.isPublic ? <Globe size={11} aria-hidden /> : <Lock size={11} aria-hidden />}
                      {c.isPublic ? "public" : "private"} · {c.cafeIds.length} cafes
                    </span>
                  </span>
                  <span className={cx("grid h-7 w-7 place-items-center rounded-full border transition-colors duration-150", on ? "border-(--ember) bg-(--ember) text-(--ember-ink)" : "border-(--line-2) text-transparent")}>
                    <Check size={15} aria-hidden />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-[14px] text-(--mute)">you don't have any lists yet. start one below.</p>
      )}

      <form
        className="mt-4 border-t border-(--line) pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          const c = createCollection({ name: name.trim().toLowerCase(), description: "", emoji: "☕", isPublic: true, cafeIds: [cafe.id] });
          toast(`made "${c.name}" with ${cafe.name} in it`);
          setName("");
        }}
      >
        <label htmlFor={nameId} className="mb-1.5 block text-[13.5px] font-semibold">
          new list
        </label>
        <div className="flex gap-2">
          <input id={nameId} value={name} maxLength={48} onChange={(e) => setName(e.target.value)} placeholder="e.g. sunday slow mornings" className="c5-field" />
          <button type="submit" disabled={!name.trim()} className={cx(btn.base, btn.md, btn.soft, "shrink-0")}>
            <Plus size={16} aria-hidden /> create
          </button>
        </div>
      </form>
    </Dialog>
  );
}

// ---------------------------------------------------------------- create / edit a list

export function CollectionFormDialog({ open, onClose, existing, onSaved }: { open: boolean; onClose: () => void; existing?: Collection; onSaved?: (c: Collection) => void }) {
  const formId = useId();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={existing ? "edit list" : "new list"}
      footer={
        <>
          <button type="button" onClick={onClose} className={cx(btn.base, btn.md, btn.ghost)}>
            cancel
          </button>
          <button type="submit" form={formId} className={cx(btn.base, btn.md, btn.primary)}>
            {existing ? "save changes" : "create list"}
          </button>
        </>
      }
    >
      {/* mounted only while open, so every open starts from the current values */}
      <CollectionForm formId={formId} existing={existing} onDone={(c) => (onSaved?.(c), onClose())} />
    </Dialog>
  );
}

function CollectionForm({ formId, existing, onDone }: { formId: string; existing?: Collection; onDone: (c: Collection) => void }) {
  const { createCollection, updateCollection } = useStore();
  const { toast } = useToasts();
  const [name, setName] = useState(existing?.name ?? "");
  const [desc, setDesc] = useState(existing?.description ?? "");
  const [emoji, setEmoji] = useState(existing?.emoji ?? EMOJIS[0]);
  const [isPublic, setPublic] = useState(existing?.isPublic ?? true);
  const [tried, setTried] = useState(false);
  const ids = { name: useId(), desc: useId() };

  const submit = () => {
    setTried(true);
    if (!name.trim()) return;
    const patch = { name: name.trim().toLowerCase(), description: desc.trim().toLowerCase(), emoji, isPublic };
    if (existing) {
      updateCollection(existing.id, patch);
      toast("list updated");
      onDone({ ...existing, ...patch });
    } else {
      const c = createCollection(patch);
      toast(`made "${c.name}"`);
      onDone(c);
    }
  };

  return (
      <form
        id={formId}
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div>
          <label htmlFor={ids.name} className="mb-1.5 block text-[13.5px] font-semibold">
            name
          </label>
          <input id={ids.name} value={name} maxLength={48} onChange={(e) => setName(e.target.value)} aria-invalid={tried && !name.trim()} placeholder="e.g. worth the bakery line" className="c5-field" />
          {tried && !name.trim() && <p className="mt-1.5 text-[12.5px] text-(--danger)">give your list a name</p>}
        </div>
        <div>
          <label htmlFor={ids.desc} className="mb-1.5 block text-[13.5px] font-semibold">
            description <span className="font-normal text-(--mute)">· optional</span>
          </label>
          <input id={ids.desc} value={desc} maxLength={120} onChange={(e) => setDesc(e.target.value)} placeholder="what ties these cafes together?" className="c5-field" />
        </div>
        <fieldset>
          <legend className="mb-1.5 text-[13.5px] font-semibold">icon</legend>
          <div className="flex flex-wrap gap-1.5">
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                aria-pressed={emoji === e}
                aria-label={`icon ${e}`}
                onClick={() => setEmoji(e)}
                className={cx("grid h-10 w-10 place-items-center rounded-xl border text-[19px] transition-[transform,border-color] duration-150 active:scale-90", emoji === e ? "border-(--ember) bg-[rgb(255_138_61/.1)]" : "border-(--line) hover:border-(--line-2)")}
              >
                {e}
              </button>
            ))}
          </div>
        </fieldset>
        <PublicToggle value={isPublic} onChange={setPublic} />
      </form>
  );
}

export function PublicToggle({ value, onChange, compact }: { value: boolean; onChange: (v: boolean) => void; compact?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={compact ? "visible to your club" : undefined}
      onClick={() => onChange(!value)}
      className={cx("flex w-full items-center text-left transition-colors duration-150 hover:border-(--line-2)", compact ? "h-9 gap-2 rounded-full border border-(--line) px-3" : "gap-3 rounded-xl border border-(--line) p-3")}
    >
      {value ? <Globe size={18} aria-hidden className="text-(--peri)" /> : <Lock size={18} aria-hidden className="text-(--mute)" />}
      <span className="flex-1">
        <span className={cx("block font-semibold", compact ? "text-[13px]" : "text-[14px]")}>{value ? "public" : "private"}</span>
        {!compact && <span className="block text-[12.5px] text-(--mute)">{value ? "your club can see it on your profile" : "only you can see it"}</span>}
      </span>
      <span aria-hidden className={cx("relative shrink-0 rounded-full transition-colors duration-150", compact ? "h-5 w-9" : "h-6 w-11", value ? "bg-(--peri)" : "bg-(--s3)")}>
        <span className={cx("absolute top-0.5 rounded-full bg-(--ink) transition-[left] duration-150", compact ? "h-4 w-4" : "h-5 w-5", value ? (compact ? "left-[18px]" : "left-[22px]") : "left-0.5")} />
      </span>
    </button>
  );
}

// ---------------------------------------------------------------- a list as a tile

export function CollectionTile({ collection }: { collection: Collection }) {
  const owner = getUser(collection.ownerId);
  const cafes = collection.cafeIds.map((id) => getCafe(id)).filter((c): c is Cafe => Boolean(c));
  const { meId } = useStore();
  return (
    <Link to={to(`collections/${collection.id}`)} className="group block overflow-hidden rounded-2xl border border-(--line) bg-(--s1) transition-[border-color,transform] duration-150 hover:border-(--line-2) active:scale-[.99]">
      <div className="grid aspect-[2/1] grid-cols-3 gap-px bg-(--line)">
        {[0, 1, 2].map((i) =>
          cafes[i] ? (
            <Img key={i} src={cafes[i].photos[0].url} w={260} h={260} alt="" placeholder="#1e222b" className="h-full w-full object-cover" />
          ) : (
            <span key={i} className="grid h-full w-full place-items-center bg-(--s2) text-[22px]" aria-hidden>
              {i === 0 ? collection.emoji : ""}
            </span>
          ),
        )}
      </div>
      <div className="flex items-center gap-3 p-3">
        {owner && <Avatar user={owner} size={30} />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-bold group-hover:text-(--ember)">
            <span aria-hidden>{collection.emoji} </span>
            {collection.name}
          </p>
          <p className="flex items-center gap-1 truncate font-mono text-[11.5px] text-(--mute)">
            {owner && (owner.id === meId ? "by you" : `@${owner.handle}`)} · {cafes.length} cafes ·{" "}
            {collection.isPublic ? <Globe size={11} aria-label="public" /> : <Lock size={11} aria-label="private" />}
          </p>
        </div>
      </div>
    </Link>
  );
}
