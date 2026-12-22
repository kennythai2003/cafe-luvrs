// one collection: a pile of prints as its cover, then its cafes as numbered prints. if it's yours,
// a "…" sheet edits or deletes it and each print can be taken out (with undo).
import { Globe, Lock, MoreHorizontal, Pencil, Trash, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppBar, BarButton, BottomSpacer, Screen, useHideTabBar } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { useCollection } from "../../../../hooks/useSelectors";
import { fmtDate, plural } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import { Dab, Dabs } from "../../components/Dabs";
import { PileArt } from "../../components/Pile";
import { dabFor, to } from "../../theme";
import { ActionSheet, CollectionFormSheet } from "../CollectionSheets";
import { useViewer } from "../Viewer";
import { Avatar, ConfirmSheet, EmptyFrame, PhotoSave, pb } from "../ui";
import NotFoundScreen from "./NotFound";

export default function CollectionScreen() {
  const { collectionId } = useParams();
  const { collection, cafes, owner } = useCollection(collectionId);
  const { meId, updateCollection, deleteCollection, toggleInCollection, restoreCollection } = useStore();
  const { toast } = useToasts();
  const { open } = useViewer();
  const nav = useNavigate();
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  useHideTabBar();

  if (!collection || (!collection.isPublic && collection.ownerId !== meId)) return <NotFoundScreen what="collection" />;
  const isMine = collection.ownerId === meId;

  const takeOut = (cafeId: string, name: string) => {
    toggleInCollection(collection.id, cafeId);
    toast(`${name} taken out of ${collection.name}`, { action: { label: "undo", onClick: () => toggleInCollection(collection.id, cafeId) } });
  };

  return (
    <Screen>
      <AppBar
        title={collection.name}
        back={isMine ? `${to.saved()}?tab=collections` : owner ? to.person(owner.id) : to.home()}
        actions={
          isMine ? (
            <BarButton label="collection options" onClick={() => setMenu(true)}>
              <MoreHorizontal size={22} aria-hidden />
            </BarButton>
          ) : undefined
        }
      />

      <header className="px-5 pt-3 text-center">
        <PileArt collection={collection} className="mx-auto w-40" />
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-[0.16em] text-(--violet)">
          <Dabs set="sun" count={3} size={22} /> a collection {collection.isPublic ? <Globe size={12} aria-label="public" /> : <Lock size={12} aria-label="private" />}
        </p>
        <h1 className="mt-1.5 font-paint text-[40px] leading-[0.95] font-medium italic">{collection.name}</h1>
        {collection.description && <p className="mx-auto mt-2 max-w-[32ch] font-paint text-[19px] leading-snug italic text-(--ink-2)">{collection.description}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 text-[12.5px] text-(--ink-2)">
          {owner && (
            <Link to={isMine ? to.me() : to.person(owner.id)} className="p-press inline-flex min-h-11 items-center gap-2 font-semibold text-(--ink)">
              <Avatar src={owner.avatar} size={26} />
              {isMine ? "yours" : owner.name}
            </Link>
          )}
          <span>· {plural(cafes.length, "cafe")}</span>
          <span>· started {fmtDate(collection.createdAt)}</span>
        </div>
      </header>

      <section className="mt-6" aria-label="cafes in this collection">
        {cafes.length === 0 ? (
          <EmptyFrame title="nothing hangs here yet" body={isMine ? 'open any cafe and use "collect" to fill this pile.' : "the owner hasn't added any cafes yet."} set="leaf">
            <Link to={to.search()} className={pb.primary}>
              find cafes
            </Link>
          </EmptyFrame>
        ) : (
          <ol className="space-y-7 px-4">
            {cafes.map((c, i) => (
              <li key={c.id} className="p-hang" style={{ animationDelay: `${Math.min(i, 5) * 70}ms` }}>
                <article>
                  <div className="relative overflow-hidden rounded-[4px] bg-(--linen-2)">
                    <button type="button" onClick={() => open(c.photos.map((p) => ({ photo: p, cafeId: c.id })))} className="p-photo block w-full" aria-label={`view photos of ${c.name}`}>
                      <Img src={c.photos[0].url} w={760} h={570} alt="" className="aspect-[4/3] w-full object-cover" />
                    </button>
                    <span className="pointer-events-none absolute top-2.5 left-2.5 bg-(--linen) px-2 py-0.5 font-paint text-[16px] font-semibold italic" aria-hidden>
                      no. {i + 1}
                    </span>
                    <div className="absolute top-0.5 right-0.5 flex">
                      {isMine && (
                        <button type="button" onClick={() => takeOut(c.id, c.name)} aria-label={`take ${c.name} out of this collection`} className="p-press grid h-11 w-11 place-items-center">
                          <span className="grid h-[34px] w-[34px] place-items-center rounded-full bg-(--linen)/95 text-(--ink) shadow-[0_2px_8px_rgba(36,33,58,.25)]">
                            <X size={16} aria-hidden />
                          </span>
                        </button>
                      )}
                      <PhotoSave cafeId={c.id} />
                    </div>
                  </div>
                  <Link to={to.cafe(c.id)} className="flex min-h-11 items-start gap-2 pt-2.5 active:opacity-70">
                    <Dab color={dabFor(c.neighborhood)} className="mt-2.5" />
                    <span className="min-w-0">
                      <span className="block font-paint text-[25px] leading-tight font-semibold italic">{c.name}</span>
                      <span className="block text-[12.5px] text-(--ink-2)">
                        {c.neighborhood}, {c.city} · {c.tagline}
                      </span>
                    </span>
                  </Link>
                </article>
              </li>
            ))}
          </ol>
        )}
      </section>
      <BottomSpacer />

      {isMine && (
        <>
          <ActionSheet
            open={menu}
            onClose={() => setMenu(false)}
            title={collection.name}
            kicker="collection"
            actions={[
              { label: "edit name and note", icon: <Pencil size={18} aria-hidden />, onSelect: () => setEditing(true) },
              { label: "delete collection", icon: <Trash size={18} aria-hidden />, danger: true, onSelect: () => setRemoving(true) },
            ]}
          />
          <CollectionFormSheet
            open={editing}
            onClose={() => setEditing(false)}
            title="edit collection"
            submitLabel="save"
            initial={collection}
            onSubmit={(v) => {
              updateCollection(collection.id, v);
              setEditing(false);
              toast("collection updated");
            }}
          />
          <ConfirmSheet
            open={removing}
            onClose={() => setRemoving(false)}
            title={`delete "${collection.name}"?`}
            body="the collection goes away. the cafes stay on your wishlist if you saved them."
            confirmLabel="delete collection"
            onConfirm={() => {
              const gone = collection;
              setRemoving(false);
              nav(`${to.saved()}?tab=collections`, { replace: true });
              deleteCollection(gone.id);
              toast(`"${gone.name}" deleted`, { tone: "info", ms: 5000, action: { label: "undo", onClick: () => restoreCollection(gone) } });
            }}
          />
        </>
      )}
    </Screen>
  );
}
