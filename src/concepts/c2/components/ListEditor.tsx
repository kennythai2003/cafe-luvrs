import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Collection } from "../../../types";
import { btn, input, press, to } from "../theme";
import { Confirm, Sheet } from "./Sheet";

// create a list, or rename / describe / make private / delete an existing one
export function ListEditor({ open, onClose, collection, afterCreate = "open" }: { open: boolean; onClose: () => void; collection?: Collection | null; afterCreate?: "open" | "stay" }) {
  const { createCollection, updateCollection, deleteCollection } = useStore();
  const { toast } = useToasts();
  const nav = useNavigate();
  const [name, setName] = useState(collection?.name ?? "");
  const [desc, setDesc] = useState(collection?.description ?? "");
  const [isPublic, setPublic] = useState(collection?.isPublic ?? true);
  const [confirm, setConfirm] = useState(false);
  const [touched, setTouched] = useState(false);
  const editing = Boolean(collection);
  const err = touched && !name.trim() ? "give your list a name" : "";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const n = name.trim().toLowerCase();
    if (!n) return;
    if (collection) {
      updateCollection(collection.id, { name: n, description: desc.trim().toLowerCase(), isPublic });
      toast("list updated");
      onClose();
    } else {
      const c = createCollection({ name: n, description: desc.trim().toLowerCase(), emoji: "", isPublic });
      toast(`created ${n}`);
      onClose();
      if (afterCreate === "open") nav(to(`collections/${c.id}`));
    }
  };

  return (
    <>
      <Sheet
        open={open && !confirm}
        onClose={onClose}
        title={editing ? "edit list" : "new list"}
        description={editing ? undefined : "a place for cafes that belong together"}
        footer={
          <>
            {editing && (
              <button type="button" className={`${btn.quiet} mr-auto text-[#9b2c2c]! hover:bg-[#f7eaea]! hover:text-[#9b2c2c]!`} onClick={() => setConfirm(true)}>
                delete list
              </button>
            )}
            <button type="button" className={btn.ghost} onClick={onClose}>
              cancel
            </button>
            <button type="submit" form="c2-list-form" className={btn.primary}>
              {editing ? "save" : "create"}
            </button>
          </>
        }
      >
        <form id="c2-list-form" onSubmit={submit} className="space-y-6" noValidate>
          <div>
            <label htmlFor="c2-list-name" className="text-[14px] font-medium">
              name
            </label>
            <input
              id="c2-list-name"
              data-autofocus
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. sunday mornings"
              className={`${input} mt-2 font-display text-[20px]`}
              aria-invalid={Boolean(err)}
              aria-describedby={err ? "c2-list-err" : undefined}
            />
            {err && (
              <p id="c2-list-err" role="alert" className="mt-2 text-[13px] text-[#9b2c2c]">
                {err}
              </p>
            )}
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="c2-list-desc" className="text-[14px] font-medium">
                description <span className="font-normal text-[#a3a3a3]">optional</span>
              </label>
              <span className="text-[12px] tabular-nums text-[#a3a3a3]">{desc.length}/120</span>
            </div>
            <input id="c2-list-desc" value={desc} maxLength={120} onChange={(e) => setDesc(e.target.value)} placeholder="what ties these cafes together?" className={`${input} mt-2`} />
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-[#e7e5e4] pt-5">
            <div>
              <p id="c2-list-public" className="text-[14px] font-medium">
                public
              </p>
              <p className="text-[13px] text-[#6b6b6b]">{isPublic ? "anyone can see it on your profile" : "only you can see it"}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isPublic}
              aria-labelledby="c2-list-public"
              onClick={() => setPublic((v) => !v)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${press} ${isPublic ? "bg-[#1f6f4a]" : "bg-[#d6d3d1]"}`}
            >
              <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${isPublic ? "translate-x-5" : ""}`} />
            </button>
          </div>
        </form>
      </Sheet>
      {collection && (
        <Confirm
          open={confirm}
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            deleteCollection(collection.id);
            toast(`deleted ${collection.name}`);
            onClose();
            nav(to("saved"));
          }}
          title={`delete ${collection.name}?`}
          body="the list goes away; the cafes stay on cafe luvrs and in your wishlist."
        />
      )}
    </>
  );
}
