import { Pencil, Plus, Trash } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArtCanvas, brokenCherries } from "../../../art";
import { useCollections, useSavedCafes } from "../../../hooks/useSelectors";
import { plural } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Collection } from "../../../types";
import { CollectionForm } from "../components/Collections";
import { DabRule, Dabs } from "../components/Dabs";
import { ConfirmDialog, btn } from "../components/Dialog";
import type { LightItem } from "../components/Lightbox";
import { Pile } from "../components/Pile";
import { WallTile } from "../components/Tiles";
import { to } from "../theme";

export default function Saved() {
  const saved = useSavedCafes();
  const mine = useCollections();
  const { createCollection, updateCollection, deleteCollection, restoreCollection } = useStore();
  const { toast } = useToasts();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [removing, setRemoving] = useState<Collection | null>(null);

  const items: LightItem[] = saved.map(({ cafe }) => ({ photo: cafe.photos[0], cafeId: cafe.id }));

  return (
    <div className="pt-20 md:pt-24">
      <header className="mx-auto grid max-w-[1440px] items-end gap-8 px-4 md:grid-cols-[1fr_260px] md:px-8">
        <div>
          <p className="flex items-center gap-2 font-manrope text-[12px] font-semibold tracking-[0.18em] text-(--violet)">
            <Dabs set="rose" count={3} size={26} /> your private wing
          </p>
          <h1 className="mt-2 font-paint text-[52px] leading-[0.95] font-medium italic md:text-[80px]">saved</h1>
          <p className="mt-3 max-w-md font-manrope text-[15px] text-(--ink-2)">
            {plural(saved.length, "cafe")} on your wishlist and {plural(mine.length, "collection")}. hang things here while you decide where to go.
          </p>
          <nav aria-label="on this page" className="mt-5 flex gap-2">
            <a href="#c4-wish" className={`${btn.ghost} h-9 px-4 text-[13px]`}>
              wishlist
            </a>
            <a href="#c4-cols" className={`${btn.ghost} h-9 px-4 text-[13px]`}>
              collections
            </a>
          </nav>
        </div>
        <figure className="hidden md:block">
          <div className="bg-[#2d2a45] p-2">
            <ArtCanvas piece={brokenCherries} label="a broken-colour painting of coffee cherries on the branch" />
          </div>
          <figcaption className="mt-2 font-paint text-[15px] italic text-(--ink-2)">coffee cherries, oil on linen</figcaption>
        </figure>
      </header>

      <section id="c4-wish" className="mt-14 scroll-mt-20" aria-labelledby="c4-wish-t">
        <div className="mx-auto max-w-[1440px] px-4 md:px-8">
          <h2 id="c4-wish-t" className="font-paint text-[38px] leading-none font-medium italic md:text-[48px]">
            wishlist
          </h2>
        </div>
        {saved.length === 0 ? (
          <div className="mx-auto mt-6 max-w-[1440px] px-4 md:px-8">
            <div className="border border-dashed border-(--ink)/25 px-6 py-14 text-center">
              <Dabs set="sun" count={5} size={48} className="mx-auto" />
              <p className="mt-4 font-paint text-[28px] italic">an empty wall, for now</p>
              <p className="mt-1 font-manrope text-[14px] text-(--ink-2)">tap the bookmark on any photo to hang a cafe here.</p>
              <Link to={to.home()} className={`${btn.primary} mt-6`}>
                wander the wall
              </Link>
            </div>
          </div>
        ) : (
          <div className="wall mt-6 px-2 md:px-4">
            {items.map((it, i) => (
              <WallTile key={it.cafeId} items={items} index={i} />
            ))}
          </div>
        )}
      </section>

      <section id="c4-cols" className="mx-auto mt-20 max-w-[1440px] scroll-mt-20 px-4 md:px-8" aria-labelledby="c4-cols-t">
        <DabRule set="leaf" className="mb-10" />
        <div className="flex flex-wrap items-end gap-4">
          <h2 id="c4-cols-t" className="font-paint text-[38px] leading-none font-medium italic md:text-[48px]">
            your collections
          </h2>
          <button type="button" className={`${btn.primary} ml-auto`} onClick={() => setCreating(true)}>
            <Plus size={16} aria-hidden /> new collection
          </button>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 xl:grid-cols-5">
          {mine.map((c) => (
            <li key={c.id}>
              <Pile collection={c} showOwner={false} />
              <div className="mt-2 flex justify-center gap-1">
                <button type="button" onClick={() => setEditing(c)} className="inline-flex h-8 items-center gap-1 rounded-full px-3 font-manrope text-[12px] font-semibold text-(--ink-2) hover:bg-(--linen-2) hover:text-(--ink)" aria-label={`rename ${c.name}`}>
                  <Pencil size={13} aria-hidden /> rename
                </button>
                <button type="button" onClick={() => setRemoving(c)} className="inline-flex h-8 items-center gap-1 rounded-full px-3 font-manrope text-[12px] font-semibold text-(--rose) hover:bg-(--rose)/10" aria-label={`delete ${c.name}`}>
                  <Trash size={13} aria-hidden /> delete
                </button>
              </div>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="grid aspect-[4/5] w-full place-items-center border border-dashed border-(--ink)/30 text-(--ink-2) transition-colors hover:border-(--violet) hover:bg-(--linen-2) hover:text-(--violet) active:bg-(--linen-3)"
            >
              <span className="flex flex-col items-center gap-2">
                <Plus size={26} aria-hidden />
                <span className="font-paint text-[20px] italic">start a pile</span>
              </span>
            </button>
          </li>
        </ul>
        {mine.length === 0 && <p className="mt-4 font-manrope text-[14px] text-(--ink-2)">no collections yet. start one, then add cafes from any cafe page.</p>}
      </section>

      <CollectionForm
        open={creating}
        onClose={() => setCreating(false)}
        title="a new collection"
        submitLabel="create"
        onSubmit={(v) => {
          const c = createCollection({ ...v, emoji: "☕" });
          setCreating(false);
          toast(`"${c.name}" is ready. add cafes from any cafe page`);
        }}
      />
      <CollectionForm
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="rename collection"
        submitLabel="save"
        initial={editing ?? undefined}
        onSubmit={(v) => {
          if (editing) updateCollection(editing.id, v);
          setEditing(null);
          toast("collection updated");
        }}
      />
      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={`delete "${removing?.name ?? ""}"?`}
        body="the collection goes away. the cafes in it stay saved wherever else you put them."
        confirmLabel="delete collection"
        onConfirm={() => {
          if (!removing) return;
          const gone = removing;
          deleteCollection(gone.id);
          // undo hangs it again (as a fresh copy with the same cafes)
          toast(`"${gone.name}" deleted`, { tone: "info", ms: 5000, action: { label: "undo", onClick: () => restoreCollection(gone) } });
          setRemoving(null);
        }}
      />
    </div>
  );
}
