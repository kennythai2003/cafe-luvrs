import { ArrowLeft, Globe, ListPlus, Lock, Minus, Pencil, Share2, Trash } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useCollection } from "../../../hooks/useSelectors";
import { fmtDate } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import { CafeRow } from "../components/CafeRow";
import { CollectionFormDialog, PublicToggle } from "../components/collections";
import { Avatar, ConfirmDialog, EmptyState, FollowButton, Handle, PersonLink } from "../components/ui";
import { absolute, btn, copyText, cx, goBack, to } from "../theme";

export default function CollectionPage() {
  const { collectionId } = useParams();
  const { collection, cafes, owner } = useCollection(collectionId);
  const { meId, updateCollection, deleteCollection, restoreCollection, toggleInCollection } = useStore();
  const { toast } = useToasts();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const mine = collection?.ownerId === meId;

  if (!collection || !owner || (!collection.isPublic && !mine))
    return (
      <div className="mx-auto max-w-[680px]">
        <EmptyState icon={<Lock size={22} />} title="this list isn't available" body="it may have been deleted, or its owner keeps it private." action={<Link to={to("saved?tab=lists")} className={cx(btn.base, btn.md, btn.primary)}>see your lists</Link>} />
      </div>
    );

  return (
    <div className="mx-auto w-full max-w-[720px]">
      <button type="button" onClick={() => goBack(navigate, to("saved?tab=lists"))} className="mb-3 inline-flex items-center gap-1.5 rounded-full py-1 pr-2 text-[13px] font-semibold text-(--mute) hover:text-(--ink)">
        <ArrowLeft size={15} aria-hidden /> back
      </button>

      <header className="rounded-2xl border border-(--line) bg-(--s1) p-5">
        <div className="flex items-start gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-(--s3) text-[32px]" aria-hidden>
            {collection.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-mono text-[11.5px] text-(--mute)">
              {collection.isPublic ? <Globe size={12} aria-hidden className="text-(--peri)" /> : <Lock size={12} aria-hidden />}
              {collection.isPublic ? "public list" : "private list"} · {cafes.length} cafes · {fmtDate(collection.createdAt)}
            </p>
            <h1 className="mt-0.5 text-[24px] leading-tight font-extrabold tracking-tight sm:text-[28px]">{collection.name}</h1>
            {collection.description && <p className="mt-1 text-[14.5px] text-(--mute)">{collection.description}</p>}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-(--line) pt-4">
          <PersonLink id={owner.id} className="flex items-center gap-2.5 hover:no-underline">
            <Avatar user={owner} size={34} />
            <span>
              <span className="block text-[13.5px] font-semibold">{mine ? "made by you" : owner.name}</span>
              <Handle user={owner} />
            </span>
          </PersonLink>
          {!mine && <FollowButton userId={owner.id} />}
          <button
            type="button"
            onClick={async () => {
              const ok = await copyText(absolute(`collections/${collection.id}`));
              toast(ok ? "link copied · demo share" : "couldn't reach the clipboard · demo share", { tone: ok ? "success" : "error" });
            }}
            className={cx(btn.base, btn.sm, btn.ghost, "ml-auto")}
          >
            <Share2 size={14} aria-hidden /> share · demo
          </button>
        </div>

        {mine && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="w-[150px]">
              <PublicToggle
                compact
                value={collection.isPublic}
                onChange={(v) => {
                  updateCollection(collection.id, { isPublic: v });
                  toast(v ? "your club can see this list" : "only you can see this list now", { tone: "info" });
                }}
              />
            </div>
            <button type="button" onClick={() => setEditing(true)} className={cx(btn.base, btn.sm, btn.ghost, "h-9")}>
              <Pencil size={14} aria-hidden /> edit
            </button>
            <button type="button" onClick={() => setDeleting(true)} className={cx(btn.base, btn.sm, btn.danger, "h-9")}>
              <Trash size={14} aria-hidden /> delete
            </button>
          </div>
        )}
      </header>

      <section className="mt-6" aria-label="cafes in this list">
        {cafes.length ? (
          <ul className="space-y-2.5">
            {cafes.map((c) => (
              <li key={c.id} className="flex items-center gap-2">
                <CafeRow cafe={c} className="flex-1" />
                {mine && (
                  <button
                    type="button"
                    onClick={() => {
                      toggleInCollection(collection.id, c.id);
                      toast(`removed ${c.name}`, { tone: "info", action: { label: "undo", onClick: () => toggleInCollection(collection.id, c.id) } });
                    }}
                    aria-label={`remove ${c.name} from this list`}
                    title="remove from list"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-(--line) text-(--mute) transition-[color,border-color,transform] duration-150 hover:border-(--danger) hover:text-(--danger) active:scale-90"
                  >
                    <Minus size={16} aria-hidden />
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={<ListPlus size={22} />} title="this list is empty" body={mine ? "open any cafe and tap “add to list” to drop it in here." : "nothing here yet. check back soon."} action={mine ? <Link to={to("search")} className={cx(btn.base, btn.md, btn.primary)}>find cafes</Link> : undefined} />
        )}
      </section>

      {mine && (
        <>
          <CollectionFormDialog open={editing} onClose={() => setEditing(false)} existing={collection} />
          <ConfirmDialog
            open={deleting}
            onClose={() => setDeleting(false)}
            title={`delete “${collection.name}”?`}
            body="the list goes away (you can undo for a few seconds). the cafes stay in the club."
            confirmLabel="delete list"
            onConfirm={() => {
              const removed = collection;
              deleteCollection(removed.id);
              toast(`deleted ${removed.name}`, { tone: "info", ms: 5000, action: { label: "undo", onClick: () => restoreCollection(removed) } });
              navigate(to("saved?tab=lists"), { replace: true });
            }}
          />
        </>
      )}
    </div>
  );
}
