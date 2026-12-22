import { ArrowLeft, Globe, Lock, Pencil, Trash, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { useCollection } from "../../../hooks/useSelectors";
import { fmtDate, plural } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import { CollectionForm } from "../components/Collections";
import { Dab, Dabs } from "../components/Dabs";
import { ConfirmDialog, btn } from "../components/Dialog";
import { useLightbox } from "../components/Lightbox";
import { PileArt } from "../components/Pile";
import { SaveButton } from "../components/Save";
import { dabFor, to } from "../theme";
import NotFound from "./NotFound";

export default function CollectionPage() {
  const { collectionId } = useParams();
  const { collection, cafes, owner } = useCollection(collectionId);
  const { meId, updateCollection, deleteCollection, toggleInCollection } = useStore();
  const { toast } = useToasts();
  const { open } = useLightbox();
  const nav = useNavigate();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);

  if (!collection || (!collection.isPublic && collection.ownerId !== meId)) return <NotFound what="collection" />;
  const isMine = collection.ownerId === meId;

  const remove = (cafeId: string, name: string) => {
    toggleInCollection(collection.id, cafeId);
    toast(`${name} taken out of ${collection.name}`, { action: { label: "undo", onClick: () => toggleInCollection(collection.id, cafeId) } });
  };

  return (
    <div className="pt-20 md:pt-24">
      <div className="mx-auto max-w-[1440px] px-4 md:px-8">
        <Link to={isMine ? to.saved() : owner ? to.person(owner.id) : to.home()} className={btn.text}>
          <ArrowLeft size={14} aria-hidden /> {isMine ? "back to saved" : owner ? `more from ${owner.name}` : "back"}
        </Link>
        <header className="mt-6 grid items-center gap-8 md:grid-cols-[240px_1fr] md:gap-14">
          <PileArt collection={collection} className="mx-auto w-48 md:w-full" />
          <div>
            <p className="flex items-center gap-2 font-manrope text-[12px] font-semibold tracking-[0.18em] text-(--violet)">
              <Dabs set="sun" count={3} size={26} /> a collection {collection.isPublic ? <Globe size={13} aria-label="public" /> : <Lock size={13} aria-label="private" />}
            </p>
            <h1 className="mt-2 font-paint text-[48px] leading-[0.95] font-medium italic md:text-[72px]">{collection.name}</h1>
            {collection.description && <p className="mt-3 max-w-xl font-paint text-[22px] italic text-(--ink-2)">{collection.description}</p>}
            <p className="mt-4 flex flex-wrap items-center gap-2 font-manrope text-[13px] text-(--ink-2)">
              {owner && (
                <Link to={isMine ? to.me() : to.person(owner.id)} className="inline-flex items-center gap-2 font-semibold text-(--ink) hover:text-(--violet)">
                  <Img src={owner.avatar} w={64} h={64} alt="" className="h-7 w-7 rounded-full object-cover" />
                  {isMine ? "yours" : owner.name}
                </Link>
              )}
              <span>· {plural(cafes.length, "cafe")}</span>
              <span>· started {fmtDate(collection.createdAt)}</span>
              {isMine && <span>· {collection.isPublic ? "shown on your profile" : "only you can see it"}</span>}
            </p>
            {isMine && (
              <div className="mt-6 flex flex-wrap gap-2">
                <button type="button" className={btn.ghost} onClick={() => setEditing(true)}>
                  <Pencil size={15} aria-hidden /> edit
                </button>
                <button type="button" className={`${btn.ghost} text-(--rose)`} onClick={() => setRemoving(true)}>
                  <Trash size={15} aria-hidden /> delete
                </button>
              </div>
            )}
          </div>
        </header>
      </div>

      <section className="mx-auto mt-14 max-w-[1440px] px-4 md:px-8" aria-label="cafes in this collection">
        {cafes.length === 0 ? (
          <div className="border border-dashed border-(--ink)/25 px-6 py-14 text-center">
            <Dabs set="leaf" count={5} size={48} className="mx-auto" />
            <p className="mt-4 font-paint text-[28px] italic">nothing hangs here yet</p>
            <p className="mt-1 font-manrope text-[14px] text-(--ink-2)">{isMine ? 'open any cafe and use "add to collection" to fill this pile.' : "the owner hasn't added any cafes yet."}</p>
            <Link to={to.search()} className={`${btn.primary} mt-6`}>
              find cafes
            </Link>
          </div>
        ) : (
          <ol className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
            {cafes.map((c, i) => (
              <li key={c.id}>
                <article className="group">
                  <div className="zoom relative overflow-hidden bg-(--linen-2)">
                    <button type="button" onClick={() => open(c.photos.map((p) => ({ photo: p, cafeId: c.id })))} className="block w-full outline-offset-[-3px]" aria-label={`view photos of ${c.name}`}>
                      <Img src={c.photos[0].url} w={720} h={540} alt="" className="aspect-[4/3] w-full object-cover" />
                    </button>
                    <span className="absolute top-2 left-2 bg-(--linen) px-2 py-0.5 font-paint text-[16px] italic" aria-hidden>
                      no. {i + 1}
                    </span>
                    <div className="absolute top-2 right-2 flex gap-2">
                      <SaveButton cafeId={c.id} />
                      {isMine && (
                        <button type="button" onClick={() => remove(c.id, c.name)} aria-label={`remove ${c.name} from this collection`} className="grid h-10 w-10 place-items-center rounded-full bg-(--linen) text-(--ink) shadow-sm hover:bg-(--rose) hover:text-white">
                          <X size={17} aria-hidden />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-start gap-2">
                    <Dab color={dabFor(c.neighborhood)} className="mt-3" />
                    <div>
                      <h2 className="font-paint text-[26px] leading-tight font-medium italic">
                        <Link to={to.cafe(c.id)} className="hover:text-(--violet)">
                          {c.name}
                        </Link>
                      </h2>
                      <p className="font-manrope text-[13px] text-(--ink-2)">
                        {c.neighborhood}, {c.city} · {c.tagline}
                      </p>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}
      </section>

      {isMine && (
        <>
          <CollectionForm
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
          <ConfirmDialog
            open={removing}
            onClose={() => setRemoving(false)}
            title={`delete "${collection.name}"?`}
            body="the collection goes away. the cafes stay on your wishlist if you saved them."
            confirmLabel="delete collection"
            onConfirm={() => {
              const gone = collection;
              setRemoving(false);
              nav(to.saved());
              deleteCollection(gone.id);
              toast(`"${gone.name}" deleted`, { tone: "info" });
            }}
          />
        </>
      )}
    </div>
  );
}
