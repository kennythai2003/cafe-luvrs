import { Check, Plus } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Img } from "../../../components/Img";
import { getCafe, useCollections } from "../../../hooks/useSelectors";
import { plural } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Collection } from "../../../types";
import { Dabs } from "./Dabs";
import { Dialog, btn } from "./Dialog";

const input =
  "h-11 w-full rounded-md border border-(--ink)/20 bg-white/70 px-3.5 font-manrope text-[15px] text-(--ink) placeholder:text-(--ink-2)/60 hover:border-(--ink)/40 focus:border-(--violet) focus:outline-none focus-visible:outline-2 focus-visible:outline-(--violet)";
export const fieldCls = input;

// "add to collection": your collections as photo-cover tiles you toggle, plus a create-new row
export function AddToCollection({ cafeId, open, onClose }: { cafeId: string; open: boolean; onClose: () => void }) {
  const mine = useCollections();
  const { toggleInCollection, createCollection } = useStore();
  const { toast } = useToasts();
  const [name, setName] = useState("");
  const cafe = getCafe(cafeId);
  const nameId = useId();

  useEffect(() => {
    if (!open) setName("");
  }, [open]);

  const toggle = (c: Collection) => {
    const now = toggleInCollection(c.id, cafeId);
    toast(now ? `added to ${c.name}` : `removed from ${c.name}`, { action: { label: "undo", onClick: () => toggleInCollection(c.id, cafeId) } });
  };
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim().toLowerCase();
    if (!n) return;
    createCollection({ name: n, description: "", emoji: "☕", isPublic: true, cafeIds: [cafeId] });
    toast(`new collection "${n}" started with ${cafe?.name ?? "this cafe"}`);
    setName("");
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      kicker={cafe?.name}
      title="hang it in a collection"
      footer={
        <button type="button" className={btn.primary} onClick={onClose}>
          done
        </button>
      }
    >
      {mine.length === 0 ? (
        <p className="mb-4 font-manrope text-[14px] text-(--ink-2)">you have no collections yet. start one below.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {mine.map((c) => {
            const inIt = c.cafeIds.includes(cafeId);
            const coverPhoto = getCafe(c.cafeIds.find((x) => x !== cafeId) ?? c.cafeIds[0] ?? "")?.photos[0] ?? cafe?.photos[0];
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={inIt}
                  onClick={() => toggle(c)}
                  className={`group block w-full overflow-hidden rounded-md border-2 text-left transition-colors ${inIt ? "border-(--violet)" : "border-transparent hover:border-(--ink)/25"}`}
                >
                  <div className="relative aspect-[4/3] bg-(--linen-2)">
                    {coverPhoto && c.cafeIds.length > 0 ? (
                      <Img src={coverPhoto.url} w={300} h={225} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center">
                        <Dabs set="sun" count={4} size={40} />
                      </div>
                    )}
                    <span
                      className={`absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full transition-colors ${inIt ? "bg-(--violet) text-white" : "bg-(--linen)/95 text-(--ink-2) group-hover:text-(--ink)"}`}
                      aria-hidden
                    >
                      {inIt ? <Check size={15} /> : <Plus size={15} />}
                    </span>
                  </div>
                  <div className="bg-(--linen-2)/70 px-2.5 py-2">
                    <p className="truncate font-paint text-[17px] leading-tight font-medium italic">{c.name}</p>
                    <p className="font-manrope text-[11px] text-(--ink-2)">{inIt ? "in this collection" : plural(c.cafeIds.length, "cafe")}</p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form onSubmit={create} className="mt-5 border-t border-(--ink)/10 pt-4">
        <label htmlFor={nameId} className="font-manrope text-[12px] font-semibold tracking-wide text-(--ink-2)">
          start a new collection
        </label>
        <div className="mt-1.5 flex gap-2">
          <input id={nameId} value={name} onChange={(e) => setName(e.target.value)} maxLength={48} placeholder="e.g. sunday slow mornings" className={input} />
          <button type="submit" disabled={!name.trim()} className={`${btn.ghost} shrink-0`}>
            <Plus size={16} aria-hidden /> create
          </button>
        </div>
      </form>
    </Dialog>
  );
}

// create or edit a collection's name, note and visibility
export function CollectionForm({
  open,
  onClose,
  initial,
  onSubmit,
  title,
  submitLabel,
}: {
  open: boolean;
  onClose: () => void;
  initial?: Pick<Collection, "name" | "description" | "isPublic">;
  onSubmit: (v: { name: string; description: string; isPublic: boolean }) => void;
  title: string;
  submitLabel: string;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [isPublic, setPublic] = useState(initial?.isPublic ?? true);
  const [tried, setTried] = useState(false);
  const id = useId();
  useEffect(() => {
    if (open) {
      setName(initial?.name ?? "");
      setDescription(initial?.description ?? "");
      setPublic(initial?.isPublic ?? true);
      setTried(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const err = tried && !name.trim() ? "give it a name" : "";
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!name.trim()) return;
    onSubmit({ name: name.trim().toLowerCase(), description: description.trim().toLowerCase(), isPublic });
  };
  return (
    <Dialog open={open} onClose={onClose} title={title} kicker="collection" size="sm">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label htmlFor={`${id}-n`} className="font-manrope text-[12px] font-semibold tracking-wide text-(--ink-2)">
            name
          </label>
          <input id={`${id}-n`} value={name} onChange={(e) => setName(e.target.value)} maxLength={48} className={`${input} mt-1.5`} aria-invalid={Boolean(err)} aria-describedby={err ? `${id}-e` : undefined} data-autofocus />
          {err && (
            <p id={`${id}-e`} className="mt-1 font-manrope text-[12px] text-(--rose)">
              {err}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-d`} className="font-manrope text-[12px] font-semibold tracking-wide text-(--ink-2)">
            a line about it <span className="font-normal">(optional)</span>
          </label>
          <textarea id={`${id}-d`} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={140} rows={2} className={`${input} mt-1.5 h-auto py-2.5`} />
        </div>
        <label className="flex cursor-pointer items-center gap-3 font-manrope text-[14px]">
          <input type="checkbox" checked={isPublic} onChange={(e) => setPublic(e.target.checked)} className="h-5 w-5 accent-(--violet)" />
          visible on your profile
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btn.ghost} onClick={onClose}>
            cancel
          </button>
          <button type="submit" className={btn.primary}>
            {submitLabel}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
