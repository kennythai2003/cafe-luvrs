// one chapter: its cafes as a numbered run of pages. yours can be edited, pruned and added to.
import { useState } from "react";
import { Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArtCanvas } from "../../../art";
import { Img } from "../../../components/Img";
import { useCollection, useCollections, useSavedCafes } from "../../../hooks/useSelectors";
import { fmtDate } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import { KeepButton } from "../components/actions";
import { ChapterForm } from "../components/ChapterForm";
import { Dialog } from "../components/Dialog";
import { Avatar, Button, EmptyPage, Hand, LinkButton } from "../components/ui";
import { ART, roman, to } from "../theme";
import NotFound from "./NotFound";

export default function CollectionPage() {
  const { collectionId } = useParams();
  const { collection: c, cafes, owner } = useCollection(collectionId);
  const { meId, toggleInCollection, updateCollection, deleteCollection, restoreCollection } = useStore();
  const mineAll = useCollections();
  const saved = useSavedCafes();
  const { toast } = useToasts();
  const nav = useNavigate();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [adding, setAdding] = useState(false);

  if (!c || !owner || (!c.isPublic && c.ownerId !== meId)) return <NotFound what="this chapter" />;
  const mine = c.ownerId === meId;
  const addable = saved.filter((s) => !c.cafeIds.includes(s.cafe.id));

  const removeCafe = (id: string, name: string) => {
    toggleInCollection(c.id, id);
    toast(`${name} taken out of "${c.name}"`, { tone: "info", action: { label: "undo", onClick: () => toggleInCollection(c.id, id) } });
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-10 md:px-8 md:pt-14">
      <Link to={mine ? to.saved : to.person(owner.id)} className="font-journal text-[15px] text-(--muted) hover:text-(--ink-2)">
        ← {mine ? "bookmarks & chapters" : `${owner.name}'s author page`}
      </Link>
      <header className="mt-5 border-b border-(--ink-2)/70 pb-6 text-center">
        <p className="font-journal text-[13px] tracking-[0.3em] text-(--muted)">a chapter</p>
        <h1 className="mt-2 font-journal text-[44px] leading-[1] font-[380] italic tracking-[-0.02em] text-(--ink) md:text-[64px]">{c.name}</h1>
        {c.description && <p className="mx-auto mt-3 max-w-[48ch] font-journal text-[18px] text-(--ink-2)/85">{c.description}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[14px] text-(--muted)">
          <Link to={to.person(owner.id)} className="flex items-center gap-2 hover:text-(--seal)">
            <Avatar user={owner} size={28} />
            <span className="font-journal">{mine ? "by you" : `by ${owner.name}`}</span>
          </Link>
          <span>bound {fmtDate(c.createdAt)}</span>
          <span>
            {c.cafeIds.length} {c.cafeIds.length === 1 ? "page" : "pages"}
          </span>
          {!c.isPublic && (
            <span className="inline-flex items-center gap-1">
              <Lock size={13} aria-hidden /> private
            </span>
          )}
        </div>
        {mine && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button size="sm" variant="line" onClick={() => setAdding(true)} aria-haspopup="dialog">
              <Plus size={15} aria-hidden /> add from bookmarks
            </Button>
            <Button size="sm" variant="line" onClick={() => setEditing(true)} aria-haspopup="dialog">
              <Pencil size={14} aria-hidden /> edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDeleting(true)} aria-haspopup="dialog" className="hover:text-(--seal)">
              <Trash2 size={14} aria-hidden /> delete
            </Button>
          </div>
        )}
      </header>

      {cafes.length === 0 ? (
        <EmptyPage
          art={<ArtCanvas piece={ART.beans} />}
          title="this chapter has no pages yet."
          action={mine ? <LinkButton to={to.search()}>find cafes to file here</LinkButton> : <LinkButton to={to.search()}>browse the index</LinkButton>}
        >
          {mine ? "use \"file under…\" on any cafe page, or add from your bookmarks." : "check back when they've filed a few."}
        </EmptyPage>
      ) : (
        <ol className="mt-4">
          {cafes.map((cafe, i) => (
            <li key={cafe.id} className="grid grid-cols-[auto_1fr] gap-4 border-b border-(--rule) py-6 sm:grid-cols-[48px_200px_1fr_auto] sm:items-center sm:gap-6">
              <span className="font-journal text-[22px] italic text-(--seal) sm:text-[28px]">{roman(i + 1)}.</span>
              <Link to={to.cafe(cafe.id)} tabIndex={-1} aria-hidden className="col-start-2 row-start-1 hidden overflow-hidden sm:col-start-auto sm:block">
                <Img src={cafe.photos[0].url} w={400} h={280} alt="" className="cj-photo aspect-[10/7] w-full object-cover" />
              </Link>
              <div className="min-w-0">
                <h2 className="font-journal text-[24px] leading-tight text-(--ink)">
                  <Link to={to.cafe(cafe.id)} className="hover:text-(--seal)">
                    {cafe.name}
                  </Link>
                </h2>
                <p className="font-journal text-[15px] italic text-(--ink-2)/80">{cafe.tagline}</p>
                <Hand className="text-[19px]">
                  {cafe.neighborhood}, {cafe.city}
                </Hand>
              </div>
              <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                <KeepButton cafe={cafe} compact />
                {mine && (
                  <Button size="sm" variant="ghost" onClick={() => removeCafe(cafe.id, cafe.name)} aria-label={`remove ${cafe.name} from this chapter`}>
                    <X size={15} aria-hidden /> remove
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      {mine && (
        <>
          <ChapterForm
            open={editing}
            onClose={() => setEditing(false)}
            title="edit this chapter"
            submitLabel="save"
            initial={c}
            taken={mineAll.filter((x) => x.id !== c.id).map((x) => x.name)}
            onSubmit={(d) => {
              updateCollection(c.id, d);
              setEditing(false);
              toast("chapter updated");
            }}
          />
          <Dialog
            open={deleting}
            onClose={() => setDeleting(false)}
            title={`delete "${c.name}"?`}
            note="the cafes stay in the journal"
            footer={
              <>
                <Button size="sm" variant="ghost" onClick={() => setDeleting(false)}>
                  keep it
                </Button>
                <Button
                  size="sm"
                  variant="seal"
                  onClick={() => {
                    const snap = c;
                    deleteCollection(c.id);
                    nav(to.saved);
                    toast(`"${snap.name}" deleted`, {
                      tone: "info",
                      action: { label: "undo", onClick: () => restoreCollection(snap) },
                    });
                  }}
                >
                  delete chapter
                </Button>
              </>
            }
          >
            <p className="font-journal text-[16px] text-(--ink-2)">the chapter and its list of {c.cafeIds.length} pages will be removed from your shelf.</p>
          </Dialog>
          <Dialog open={adding} onClose={() => setAdding(false)} title="add from your bookmarks" note={`file into "${c.name}"`} footer={<Button size="sm" onClick={() => setAdding(false)}>done</Button>}>
            {addable.length === 0 ? (
              <p className="font-journal italic text-(--muted)">
                every bookmark is already here.{" "}
                <Link to={to.search()} className="text-(--seal) underline">
                  find more in the index
                </Link>
              </p>
            ) : (
              <ul className="divide-y divide-(--rule)">
                {addable.map(({ cafe }) => (
                  <li key={cafe.id} className="flex items-center gap-3 py-2.5">
                    <Img src={cafe.photos[0].url} w={96} h={96} alt="" className="cj-photo h-11 w-11 object-cover" />
                    <span className="min-w-0 flex-1 truncate font-journal text-[17px]">{cafe.name}</span>
                    <Button
                      size="sm"
                      variant="line"
                      onClick={() => {
                        toggleInCollection(c.id, cafe.id);
                        toast(`filed ${cafe.name} under "${c.name}"`);
                      }}
                    >
                      <Plus size={14} aria-hidden /> add
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Dialog>
        </>
      )}
    </div>
  );
}
