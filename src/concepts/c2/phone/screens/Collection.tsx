import { Globe, Lock, MinusCircle, MoreHorizontal, Pencil, Plus, Share, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppBar, BarButton, BottomSpacer, Screen, useBack } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { useCollection } from "../../../../hooks/useSelectors";
import { fmtDate, plural } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import { Avatar } from "../../components/ui";
import { to, userHref } from "../../theme";
import { CafeListRow } from "../rows";
import { ListNameSheet } from "../sheets";
import { barTitle, cx, pbtn } from "../theme";
import { ActionSheet, ConfirmSheet, Empty, copyText } from "../ui";
import { NotFoundScreen } from "./NotFound";

export function CollectionScreen() {
  const { collectionId } = useParams();
  const { collection, cafes, owner } = useCollection(collectionId);
  const { meId, toggleInCollection, updateCollection, deleteCollection, restoreCollection } = useStore();
  const { toast } = useToasts();
  const nav = useNavigate();
  const goBack = useBack(to("saved"));
  const [menu, setMenu] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  // after a delete, stay blank while the stack pops (instead of flashing "not found")
  const [gone, setGone] = useState(false);

  if (gone) return <Screen>{null}</Screen>;
  if (!collection || !owner) return <NotFoundScreen what="list" />;
  const mine = collection.ownerId === meId;
  if (!mine && !collection.isPublic) return <NotFoundScreen what="list" />;

  const remove = (cafeId: string, name: string) => {
    toggleInCollection(collection.id, cafeId);
    toast(`removed ${name}`, { action: { label: "undo", onClick: () => toggleInCollection(collection.id, cafeId) } });
  };
  const togglePrivacy = () => {
    const next = !collection.isPublic;
    updateCollection(collection.id, { isPublic: next });
    toast(next ? "list is public" : "list is private", { action: { label: "undo", onClick: () => updateCollection(collection.id, { isPublic: !next }) } });
  };
  const destroy = () => {
    const snapshot = collection;
    setGone(true);
    deleteCollection(collection.id);
    toast(`deleted ${snapshot.name}`, { ms: 5000, action: { label: "undo", onClick: () => restoreCollection(snapshot) } });
    goBack();
  };
  const share = async () => toast((await copyText(window.location.href)) ? "link copied (demo share)" : "couldn’t reach the clipboard", { tone: "info" });

  return (
    <Screen>
      <AppBar
        back={mine ? to("saved") : userHref(owner.id, meId)}
        title={collection.name}
        titleClassName={barTitle}
        actions={
          mine ? (
            editing ? (
              <button type="button" onClick={() => setEditing(false)} className={cx(pbtn.text, "px-3 font-semibold")}>
                done
              </button>
            ) : (
              <BarButton label="list options" onClick={() => setMenu(true)}>
                <MoreHorizontal size={22} strokeWidth={2} aria-hidden />
              </BarButton>
            )
          ) : (
            <BarButton label="share, demo: copies a link" onClick={share}>
              <Share size={19} strokeWidth={1.9} aria-hidden />
            </BarButton>
          )
        }
      />

      <header className="px-5 pt-3">
        {/* a quiet cover: the list's first photos, side by side */}
        {cafes.length > 0 && (
          <div className="mb-5 grid h-[132px] grid-cols-3 gap-[2px] overflow-hidden rounded-2xl bg-[#ecebe9]">
            {cafes.slice(0, 3).map((c, i, arr) => (
              <Img key={c.id} src={c.photos[0].url} w={240} h={264} alt="" className={cx("h-full w-full object-cover", arr.length === 1 && "col-span-3", arr.length === 2 && i === 0 && "col-span-2")} placeholder="#ecebe9" />
            ))}
          </div>
        )}
        <p className="flex items-center gap-1.5 text-[13px] text-[#6b6b6b]">
          {collection.isPublic ? <Globe size={13} strokeWidth={1.9} aria-hidden /> : <Lock size={13} strokeWidth={1.9} aria-hidden />}
          {collection.isPublic ? "public list" : "private list"}
        </p>
        <h1 className="mt-1 font-display text-[40px] leading-[0.98] tracking-[-0.02em]">{collection.name}</h1>
        {collection.description && <p className="mt-2 font-display text-[19px] italic leading-snug text-[#6b6b6b]">{collection.description}</p>}
        <Link to={userHref(owner.id, meId)} className="c2p-press mt-3 inline-flex min-h-11 items-center gap-2.5 text-[14px] text-[#6b6b6b]">
          <Avatar user={owner} size={26} />
          <span>
            by <span className="font-semibold text-[#111]">{mine ? "you" : owner.name}</span> · {plural(cafes.length, "cafe")} · since {fmtDate(collection.createdAt)}
          </span>
        </Link>
      </header>

      <section aria-label="cafes in this list" className="mt-3 border-t border-[#e7e5e4]">
        {cafes.length ? (
          <ol className="c2p-list">
            {cafes.map((c, i) => (
              <CafeListRow
                key={c.id}
                cafe={c}
                rank={i + 1}
                why={c.tagline}
                trailing={
                  editing ? (
                    <button type="button" onClick={() => remove(c.id, c.name)} aria-label={`remove ${c.name} from ${collection.name}`} className="c2p-press c2p-in grid h-11 w-11 place-items-center rounded-full text-[#c0392b]">
                      <MinusCircle size={22} strokeWidth={1.9} aria-hidden />
                    </button>
                  ) : undefined
                }
              />
            ))}
          </ol>
        ) : (
          <Empty
            title="an empty list"
            body={mine ? "open any cafe and tap “add to list” to start filling it." : `${owner.name} hasn’t added any cafes yet.`}
            action={
              mine ? (
                <button type="button" onClick={() => nav(to("search"))} className={pbtn.dark}>
                  find cafes
                </button>
              ) : undefined
            }
          />
        )}
        {mine && cafes.length > 0 && !editing && (
          <div className="px-5 pt-3">
            <Link to={to("search")} className="c2p-press inline-flex h-11 items-center gap-1.5 text-[15px] font-medium text-[#1f6f4a]">
              <Plus size={18} strokeWidth={2} aria-hidden /> add cafes
            </Link>
          </div>
        )}
      </section>
      <BottomSpacer />

      {mine && (
        <>
          <ActionSheet
            open={menu}
            onClose={() => setMenu(false)}
            title={collection.name}
            actions={[
              { label: "rename", icon: <Pencil size={18} strokeWidth={1.8} />, onClick: () => setRenaming(true) },
              collection.isPublic
                ? { label: "make private", sub: "only you will see it", icon: <Lock size={18} strokeWidth={1.8} />, onClick: togglePrivacy }
                : { label: "make public", sub: "shows on your profile", icon: <Globe size={18} strokeWidth={1.8} />, onClick: togglePrivacy },
              ...(cafes.length ? [{ label: "remove cafes", icon: <X size={18} strokeWidth={1.8} />, onClick: () => setEditing(true) }] : []),
              { label: "delete list", icon: <Trash2 size={18} strokeWidth={1.8} className="text-[#9b2c2c]" />, tone: "danger" as const, onClick: () => setConfirmDelete(true) },
            ]}
          />
          {renaming && <ListNameSheet open collection={collection} onClose={() => setRenaming(false)} />}
          <ConfirmSheet open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={destroy} title={`delete ${collection.name}?`} body="the list goes away; the cafes stay on cafe luvrs and in your wishlist. you can undo for a few seconds." confirmLabel="delete list" />
        </>
      )}
    </Screen>
  );
}
