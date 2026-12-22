import { Bookmark, ListPlus, Pencil, Plus, Trash } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCollections, useCommunityCollections, useSavedCafes } from "../../../hooks/useSelectors";
import { timeAgo } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Collection } from "../../../types";
import { CafeRow } from "../components/CafeRow";
import { CollectionFormDialog, CollectionTile, PublicToggle } from "../components/collections";
import { Tabs } from "../components/Tabs";
import { ConfirmDialog, EmptyState, SectionHead } from "../components/ui";
import { btn, cx, to } from "../theme";

type Tab = "wishlist" | "lists";

export default function Saved() {
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get("tab") === "lists" ? "lists" : "wishlist";
  const saved = useSavedCafes();
  const mine = useCollections();
  const community = useCommunityCollections();
  const [creating, setCreating] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[720px]">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11.5px] text-(--peri)">saved</p>
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight md:text-[30px]">your stash</h1>
        </div>
        <button type="button" onClick={() => setCreating(true)} className={cx(btn.base, btn.md, btn.primary)}>
          <Plus size={16} aria-hidden /> new list
        </button>
      </div>

      <Tabs
        label="saved sections"
        value={tab}
        onChange={(v) => setParams(v === "lists" ? { tab: "lists" } : {}, { replace: true })}
        tabs={[
          { value: "wishlist", label: "wishlist", count: saved.length },
          { value: "lists", label: "your lists", count: mine.length },
        ]}
      >
        {tab === "wishlist" ? (
          saved.length ? (
            <ul className="space-y-2.5">
              {saved.map(({ cafe, savedAt }) => (
                <li key={cafe.id}>
                  <CafeRow cafe={cafe} extra={<p className="mt-1 font-mono text-[11px] text-(--mute)">saved {timeAgo(savedAt)}</p>} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={<Bookmark size={22} />} title="nothing saved yet" body="tap the bookmark on any post or cafe and it lands here, ready for your next coffee run." action={<Link to={to("discover")} className={cx(btn.base, btn.md, btn.primary)}>see what your club loves</Link>} />
          )
        ) : (
          <div className="space-y-10">
            {mine.length ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {mine.map((c) => (
                  <li key={c.id}>
                    <MyList collection={c} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={<ListPlus size={22} />} title="no lists yet" body="group cafes into lists like “laptop days” or “worth the bakery line”, then share them with your club." action={<button type="button" onClick={() => setCreating(true)} className={cx(btn.base, btn.md, btn.primary)}>make your first list</button>} />
            )}
            {community.length > 0 && (
              <section aria-labelledby="c5-club-lists">
                <SectionHead id="c5-club-lists" title="lists from your club" />
                <ul className="grid gap-4 sm:grid-cols-2">
                  {community.slice(0, 4).map((c) => (
                    <li key={c.id}>
                      <CollectionTile collection={c} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </Tabs>

      <CollectionFormDialog
        open={creating}
        onClose={() => setCreating(false)}
        onSaved={() => {
          if (tab !== "lists") setParams({ tab: "lists" }, { replace: true });
        }}
      />
    </div>
  );
}

/** your own list: the tile, plus quick controls underneath */
function MyList({ collection }: { collection: Collection }) {
  const { updateCollection, deleteCollection, restoreCollection } = useStore();
  const { toast } = useToasts();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  return (
    <div className="space-y-2">
      <CollectionTile collection={collection} />
      <div className="flex items-center gap-1.5">
        <div className="flex-1">
          <PublicToggle
            compact
            value={collection.isPublic}
            onChange={(v) => {
              updateCollection(collection.id, { isPublic: v });
              toast(v ? `${collection.name} is public now` : `${collection.name} is private now`, { tone: "info", action: { label: "undo", onClick: () => updateCollection(collection.id, { isPublic: !v }) } });
            }}
          />
        </div>
        <button type="button" onClick={() => setEditing(true)} aria-label={`rename ${collection.name}`} title="rename" className={cx(btn.base, "h-9 w-9", btn.ghost)}>
          <Pencil size={15} aria-hidden />
        </button>
        <button type="button" onClick={() => setDeleting(true)} aria-label={`delete ${collection.name}`} title="delete" className={cx(btn.base, "h-9 w-9", btn.ghost, "hover:border-(--danger) hover:text-(--danger)")}>
          <Trash size={15} aria-hidden />
        </button>
      </div>
      <CollectionFormDialog open={editing} onClose={() => setEditing(false)} existing={collection} />
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title={`delete “${collection.name}”?`}
        body="the list goes away; the cafes in it stay in the club and in your wishlist if you saved them."
        confirmLabel="delete list"
        onConfirm={() => {
          deleteCollection(collection.id);
          toast(`deleted ${collection.name}`, { tone: "info", ms: 5000, action: { label: "undo", onClick: () => restoreCollection(collection) } });
        }}
      />
    </div>
  );
}
