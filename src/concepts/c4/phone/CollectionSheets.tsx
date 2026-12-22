// Bottom sheets for collections: add a cafe to your piles (photo-cover tiles + start a new one),
// create / rename a collection, and an ios-style action sheet.
import { Check, Plus } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Sheet } from "../../../components/app";
import { Img } from "../../../components/Img";
import { getCafe, useCollections } from "../../../hooks/useSelectors";
import { plural } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Collection } from "../../../types";
import { Dabs } from "../components/Dabs";
import { SheetTitle, cx, pb } from "./ui";

export const field =
  "h-12 w-full rounded-xl border border-(--ink)/15 bg-white/70 px-3.5 text-[16px] text-(--ink) placeholder:text-(--ink-2)/60 focus:border-(--violet) focus:outline-none";

export function AddToCollectionSheet({ cafeId, open, onClose }: { cafeId: string; open: boolean; onClose: () => void }) {
  const mine = useCollections();
  const { toggleInCollection, createCollection } = useStore();
  const { toast } = useToasts();
  const [name, setName] = useState("");
  const cafe = getCafe(cafeId);
  const id = useId();
  useEffect(() => {
    if (!open) setName("");
  }, [open]);

  const toggle = (c: Collection) => {
    const now = toggleInCollection(c.id, cafeId);
    toast(now ? `hung in ${c.name}` : `taken out of ${c.name}`, { action: { label: "undo", onClick: () => toggleInCollection(c.id, cafeId) } });
  };
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim().toLowerCase();
    if (!n) return;
    const c = createCollection({ name: n, description: "", emoji: "☕", isPublic: true, cafeIds: [cafeId] });
    toast(`"${c.name}" started with ${cafe?.name ?? "this cafe"}`, { action: { label: "undo", onClick: () => toggleInCollection(c.id, cafeId) } });
    setName("");
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="add to collection"
      header={<SheetTitle title="add to a collection" kicker={cafe?.name} />}
      footer={
        <button type="button" className={`${pb.primary} w-full`} onClick={onClose}>
          done
        </button>
      }
    >
      {mine.length === 0 ? (
        <p className="px-5 pb-2 text-[14px] text-(--ink-2)">you have no collections yet. start one below.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 px-4">
          {mine.map((c) => {
            const inIt = c.cafeIds.includes(cafeId);
            const coverId = c.cafeIds.find((x) => x !== cafeId) ?? c.cafeIds[0];
            const cover = (coverId && getCafe(coverId)?.photos[0]) || undefined;
            return (
              <li key={c.id}>
                <button type="button" aria-pressed={inIt} onClick={() => toggle(c)} className={cx("p-press block w-full overflow-hidden rounded-xl border-2 text-left transition-colors duration-300", inIt ? "border-(--violet)" : "border-transparent")}>
                  <span className="relative block aspect-[4/3] bg-(--linen-2)">
                    {cover ? (
                      <Img src={cover.url} w={320} h={240} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="grid h-full place-items-center">
                        <Dabs set="sun" count={4} size={40} />
                      </span>
                    )}
                    <span className={cx("absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full transition-colors duration-300", inIt ? "bg-(--violet) text-white" : "bg-(--linen)/95 text-(--ink)")} aria-hidden>
                      {inIt ? <Check size={16} /> : <Plus size={16} />}
                    </span>
                  </span>
                  <span className="block bg-(--linen-2)/70 px-2.5 py-2">
                    <span className="block truncate font-paint text-[18px] leading-tight font-semibold italic">{c.name}</span>
                    <span className="block text-[11px] text-(--ink-2)">{inIt ? "in this collection" : plural(c.cafeIds.length, "cafe")}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form onSubmit={create} className="mx-4 mt-5 mb-4 border-t border-(--ink)/10 pt-4">
        <label htmlFor={id} className="text-[12px] font-bold tracking-[0.12em] text-(--ink-2)">
          start a new collection
        </label>
        <div className="mt-2 flex gap-2">
          <input id={id} value={name} onChange={(e) => setName(e.target.value)} maxLength={48} enterKeyHint="done" placeholder="e.g. sunday slow mornings" className={field} />
          <button type="submit" disabled={!name.trim()} className={`${pb.ghost} shrink-0 px-4`}>
            <Plus size={16} aria-hidden /> create
          </button>
        </div>
      </form>
    </Sheet>
  );
}

export function CollectionFormSheet({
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
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setPublic] = useState(true);
  const [tried, setTried] = useState(false);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setDescription(initial?.description ?? "");
    setPublic(initial?.isPublic ?? true);
    setTried(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const err = tried && !name.trim() ? "give it a name" : "";
  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setTried(true);
    if (!name.trim()) return;
    onSubmit({ name: name.trim().toLowerCase(), description: description.trim().toLowerCase(), isPublic });
  };
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      header={<SheetTitle title={title} kicker="collection" />}
      footer={
        <button type="submit" form={`${id}-f`} className={`${pb.primary} w-full`}>
          {submitLabel}
        </button>
      }
    >
      <form id={`${id}-f`} onSubmit={submit} noValidate className="space-y-5 px-5 pb-4">
        <div>
          <label htmlFor={`${id}-n`} className="text-[12px] font-bold tracking-[0.12em] text-(--ink-2)">
            name
          </label>
          <input id={`${id}-n`} value={name} onChange={(e) => setName(e.target.value)} maxLength={48} enterKeyHint="done" className={`${field} mt-1.5`} aria-invalid={Boolean(err)} aria-describedby={err ? `${id}-e` : undefined} data-autofocus />
          {err && (
            <p id={`${id}-e`} className="mt-1 text-[12px] text-(--rose)">
              {err}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${id}-d`} className="text-[12px] font-bold tracking-[0.12em] text-(--ink-2)">
            a line about it <span className="font-normal tracking-normal">(optional)</span>
          </label>
          <textarea id={`${id}-d`} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={140} rows={2} className={`${field} mt-1.5 h-auto py-3`} />
        </div>
        <label className="flex min-h-12 items-center justify-between gap-3 rounded-xl bg-(--linen-2)/80 px-4 text-[15px]">
          visible on your profile
          <input type="checkbox" checked={isPublic} onChange={(e) => setPublic(e.target.checked)} className="h-6 w-6 accent-(--violet)" />
        </label>
      </form>
    </Sheet>
  );
}

export interface SheetAction {
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  danger?: boolean;
}

/** an ios-style action sheet: a list of big rows and a cancel */
export function ActionSheet({ open, onClose, title, kicker, actions }: { open: boolean; onClose: () => void; title: string; kicker?: string; actions: SheetAction[] }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} header={<SheetTitle title={title} kicker={kicker} />}>
      <div className="px-4 pb-[calc(14px+var(--app-safe-bottom))]">
        <ul className="divide-y divide-(--ink)/10 overflow-hidden rounded-2xl bg-(--linen-2)/80">
          {actions.map((a) => (
            <li key={a.label}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  a.onSelect();
                }}
                className={cx("app-pressable flex min-h-[54px] w-full items-center gap-3 px-4 text-left text-[16px] font-semibold", a.danger ? "text-(--rose)" : "text-(--ink)")}
              >
                {a.icon}
                {a.label}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={onClose} className={`${pb.ghost} mt-3 w-full`}>
          cancel
        </button>
      </div>
    </Sheet>
  );
}
