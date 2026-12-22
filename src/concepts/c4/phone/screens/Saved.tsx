// saved: a segmented wishlist / collections. the wishlist is a two-column wall; collections are
// piles of prints, each with a "…" action sheet for rename / delete, and a new-collection sheet.
import { Eye, EyeOff, Lock, MoreHorizontal, Pencil, Plus, Trash } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AppBar, BarButton, BottomSpacer, Screen, Segmented } from "../../../../components/app";
import { ArtCanvas, brokenLatte } from "../../../../art";
import { useCollections, useSavedCafes } from "../../../../hooks/useSelectors";
import { plural } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import type { Collection } from "../../../../types";
import type { LightItem } from "../../components/Lightbox";
import { PileArt } from "../../components/Pile";
import { to } from "../../theme";
import { ActionSheet, CollectionFormSheet } from "../CollectionSheets";
import { Masonry } from "../Masonry";
import { ConfirmSheet, EmptyFrame, pb } from "../ui";

type Tab = "wishlist" | "collections";

function PileCard({ c, onMore }: { c: Collection; onMore: () => void }) {
  return (
    <li className="relative">
      <Link to={to.collection(c.id)} className="p-press block rounded-xl pb-1">
        <PileArt collection={c} className="mx-auto w-[88%]" />
        <span className="mt-1 block px-1 text-center">
          <span className="block truncate font-paint text-[20px] leading-tight font-semibold italic">
            {c.name}
            {!c.isPublic && <Lock size={12} className="ml-1 inline -translate-y-0.5 text-(--ink-2)" aria-label="private" />}
          </span>
          <span className="block text-[11.5px] text-(--ink-2)">{plural(c.cafeIds.length, "cafe")}</span>
        </span>
      </Link>
      <button type="button" onClick={onMore} aria-label={`more for ${c.name}`} className="p-press absolute top-0 right-0 grid h-11 w-11 place-items-center">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-(--linen) text-(--ink) shadow-[0_2px_8px_rgba(36,33,58,.25)]">
          <MoreHorizontal size={17} aria-hidden />
        </span>
      </button>
    </li>
  );
}

export default function SavedScreen() {
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get("tab") === "collections" ? "collections" : "wishlist";
  const setTab = (t: Tab) => setParams(t === "collections" ? { tab: t } : {}, { replace: true });
  const saved = useSavedCafes();
  const mine = useCollections();
  const { createCollection, updateCollection, deleteCollection, restoreCollection } = useStore();
  const { toast } = useToasts();
  const [creating, setCreating] = useState(false);
  const [menuFor, setMenuFor] = useState<Collection | null>(null);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [removing, setRemoving] = useState<Collection | null>(null);

  const items: LightItem[] = saved.map(({ cafe }) => ({ photo: cafe.photos[0], cafeId: cafe.id }));

  return (
    <Screen>
      <AppBar
        title="saved"
        large
        actions={
          <BarButton label="new collection" onClick={() => setCreating(true)}>
            <Plus size={23} aria-hidden />
          </BarButton>
        }
      />
      <div className="p-sticky px-4 pt-1 pb-3">
        <Segmented
          label="saved"
          value={tab}
          onChange={setTab}
          options={[
            { value: "wishlist", label: `wishlist · ${saved.length}` },
            { value: "collections", label: `collections · ${mine.length}` },
          ]}
        />
      </div>

      {tab === "wishlist" ? (
        saved.length === 0 ? (
          <EmptyFrame
            title="an empty wall, for now"
            body="tap the bookmark on any photo to hang a cafe here."
            art={
              <div className="w-40 rounded-[4px] bg-[#2d2a45] p-2">
                <ArtCanvas piece={brokenLatte} label="a broken-colour painting of a latte from above" />
              </div>
            }
          >
            <Link to={to.home()} className={pb.primary}>
              wander the wall
            </Link>
          </EmptyFrame>
        ) : (
          <div className="pt-1">
            <p className="px-5 pb-3 text-[12px] text-(--ink-2)">the rooms you want to sit in next, newest first.</p>
            <Masonry items={items} label="your wishlist" />
          </div>
        )
      ) : (
        <div className="pt-2">
          <ul className="grid grid-cols-2 gap-x-3 gap-y-6 px-4">
            {mine.map((c) => (
              <PileCard key={c.id} c={c} onMore={() => setMenuFor(c)} />
            ))}
            <li>
              <button type="button" onClick={() => setCreating(true)} className="p-press grid aspect-[4/5] w-full place-items-center rounded-xl border border-dashed border-(--ink)/30 text-(--ink-2) active:bg-(--linen-2)">
                <span className="flex flex-col items-center gap-2">
                  <Plus size={26} aria-hidden />
                  <span className="font-paint text-[20px] italic">start a pile</span>
                </span>
              </button>
            </li>
          </ul>
          {mine.length === 0 && <p className="px-6 pt-5 text-center text-[14px] text-(--ink-2)">no collections yet. start one, then add cafes from any cafe page.</p>}
        </div>
      )}
      <BottomSpacer />

      <ActionSheet
        open={Boolean(menuFor)}
        onClose={() => setMenuFor(null)}
        title={menuFor?.name ?? "collection"}
        kicker={menuFor ? plural(menuFor.cafeIds.length, "cafe") : undefined}
        actions={
          menuFor
            ? [
                { label: "rename", icon: <Pencil size={18} aria-hidden />, onSelect: () => setEditing(menuFor) },
                {
                  label: menuFor.isPublic ? "make it private" : "show it on your profile",
                  icon: menuFor.isPublic ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />,
                  onSelect: () => {
                    const c = menuFor;
                    updateCollection(c.id, { isPublic: !c.isPublic });
                    toast(c.isPublic ? `"${c.name}" is private now` : `"${c.name}" hangs on your profile`, { action: { label: "undo", onClick: () => updateCollection(c.id, { isPublic: c.isPublic }) } });
                  },
                },
                { label: "delete", icon: <Trash size={18} aria-hidden />, danger: true, onSelect: () => setRemoving(menuFor) },
              ]
            : []
        }
      />
      <CollectionFormSheet
        open={creating}
        onClose={() => setCreating(false)}
        title="a new collection"
        submitLabel="create"
        onSubmit={(v) => {
          const c = createCollection({ ...v, emoji: "☕" });
          setCreating(false);
          setTab("collections");
          toast(`"${c.name}" is ready. add cafes from any cafe page`);
        }}
      />
      <CollectionFormSheet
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
      <ConfirmSheet
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title={`delete "${removing?.name ?? ""}"?`}
        body="the collection goes away. the cafes in it stay saved wherever else you put them."
        confirmLabel="delete collection"
        onConfirm={() => {
          if (!removing) return;
          const gone = removing;
          deleteCollection(gone.id);
          setRemoving(null);
          toast(`"${gone.name}" deleted`, { tone: "info", ms: 5000, action: { label: "undo", onClick: () => restoreCollection(gone) } });
        }}
      />
    </Screen>
  );
}
