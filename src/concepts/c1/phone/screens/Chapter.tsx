// one chapter (collection): a title page, then its cafes as a numbered run of pages.
// yours gets a "…" menu (add from bookmarks, edit, delete) and a remove button per page.
import { useState } from "react";
import { Lock, MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArtCanvas } from "../../../../art";
import { AppBar, BarButton, BottomSpacer, useHideTabBar } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { useCollection, useCollections, useSavedCafes } from "../../../../hooks/useSelectors";
import { fmtDate } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import { Avatar } from "../../components/ui";
import { ART, roman, to } from "../../theme";
import { ChapterSheet } from "../sheets";
import { ActionSheet, Blank, ConfirmSheet, KeepDot, PaperSheet, pbtn } from "../ui";
import Lost from "./Lost";

export default function ChapterScreen() {
  const { collectionId } = useParams();
  const { collection: c, cafes, owner } = useCollection(collectionId);
  const { meId, toggleInCollection, updateCollection, deleteCollection, restoreCollection } = useStore();
  const mineAll = useCollections();
  const saved = useSavedCafes();
  const { toast } = useToasts();
  const nav = useNavigate();
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [adding, setAdding] = useState(false);
  useHideTabBar();

  if (!c || !owner || (!c.isPublic && c.ownerId !== meId)) return <Lost what="this chapter" />;
  const mine = c.ownerId === meId;
  const addable = saved.filter((s) => !c.cafeIds.includes(s.cafe.id));
  const backTo = mine ? `${to.saved}?v=chapters` : to.person(owner.id);

  const removeCafe = (id: string, name: string) => {
    toggleInCollection(c.id, id);
    toast(`${name} taken out of "${c.name}"`, { tone: "info", action: { label: "undo", onClick: () => toggleInCollection(c.id, id) } });
  };

  return (
    <>
      <AppBar
        back={backTo}
        title={c.name}
        actions={
          mine ? (
            <BarButton label="chapter options" onClick={() => setMenu(true)}>
              <MoreHorizontal size={22} aria-hidden />
            </BarButton>
          ) : undefined
        }
      />

      {/* the title page */}
      <header className="border-b border-(--ink-2)/60 px-6 pt-4 pb-6 text-center">
        <p className="font-journal text-[12px] tracking-[0.3em] text-(--muted)">a chapter</p>
        <h1 className="mt-2 font-journal text-[38px] leading-[1.02] font-[380] italic tracking-[-0.02em] text-(--ink)">{c.name}</h1>
        {c.description && <p className="mx-auto mt-2 max-w-[34ch] font-journal text-[16.5px] text-(--ink-2)/85">{c.description}</p>}
        <Link to={to.person(owner.id)} className="mx-auto mt-4 inline-flex min-h-11 items-center gap-2 rounded-full px-3 active:bg-(--paper-lo)">
          <Avatar user={owner} size={28} />
          <span className="font-journal text-[15px] text-(--ink-2)">{mine ? "by you" : `by ${owner.name}`}</span>
        </Link>
        <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 text-[13.5px] text-(--muted)">
          <span>bound {fmtDate(c.createdAt)}</span>
          <span>
            {c.cafeIds.length} {c.cafeIds.length === 1 ? "page" : "pages"}
          </span>
          {!c.isPublic && (
            <span className="inline-flex items-center gap-1">
              <Lock size={12} aria-hidden /> private
            </span>
          )}
        </p>
        {mine && (
          <button type="button" className={pbtn("line", "mt-4 h-11 px-4 text-[15px]")} onClick={() => setAdding(true)} aria-haspopup="dialog">
            <Plus size={16} aria-hidden /> add from bookmarks
          </button>
        )}
      </header>

      {cafes.length === 0 ? (
        <Blank
          art={<ArtCanvas piece={ART.beans} />}
          title="this chapter has no pages yet."
          action={
            <Link to={to.search()} className={pbtn("ink", "w-full max-w-[280px]")}>
              {mine ? "find cafes to file here" : "browse the index"}
            </Link>
          }
        >
          {mine ? 'use "file under…" on any cafe, or add from your bookmarks.' : "check back when they've filed a few."}
        </Blank>
      ) : (
        <ol>
          {cafes.map((cafe, i) => (
            <li key={cafe.id} className="flex items-center border-b border-(--rule) pr-1">
              <Link to={to.cafe(cafe.id)} className="cjp-row flex min-w-0 flex-1 items-center gap-3 py-3 pl-4">
                <span className="w-7 shrink-0 text-center font-journal text-[18px] italic text-(--seal)">{roman(i + 1)}.</span>
                <Img src={cafe.photos[0].url} w={160} h={160} alt="" className="cj-photo h-16 w-16 shrink-0 rounded-[4px] object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-journal text-[18px] leading-tight text-(--ink)">{cafe.name}</span>
                  <span className="block truncate font-journal text-[14px] italic text-(--ink-2)/80">{cafe.tagline}</span>
                  <span className="block truncate font-hand text-[18px] leading-tight text-(--muted)">
                    {cafe.neighborhood}, {cafe.city}
                  </span>
                </span>
              </Link>
              {mine ? (
                <button type="button" onClick={() => removeCafe(cafe.id, cafe.name)} aria-label={`remove ${cafe.name} from this chapter`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-(--muted) active:bg-(--paper-lo)">
                  <X size={19} aria-hidden />
                </button>
              ) : (
                <KeepDot cafe={cafe} />
              )}
            </li>
          ))}
        </ol>
      )}
      <BottomSpacer />

      {mine && (
        <>
          <ActionSheet
            open={menu}
            onClose={() => setMenu(false)}
            title={c.name}
            note="this chapter"
            actions={[
              { label: "add from bookmarks", icon: <Plus size={19} aria-hidden />, onClick: () => (setMenu(false), setAdding(true)) },
              { label: "edit title & privacy", icon: <Pencil size={18} aria-hidden />, onClick: () => (setMenu(false), setEditing(true)) },
              { label: "delete chapter", icon: <Trash2 size={18} aria-hidden />, tone: "seal", onClick: () => (setMenu(false), setDeleting(true)) },
            ]}
          />
          <ChapterSheet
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
          <ConfirmSheet
            open={deleting}
            onClose={() => setDeleting(false)}
            title={`delete "${c.name}"?`}
            note="the cafes stay in the journal"
            confirmLabel="delete chapter"
            cancelLabel="keep it"
            onConfirm={() => {
              const snap = c;
              setDeleting(false);
              deleteCollection(c.id);
              nav(`${to.saved}?v=chapters`, { replace: true });
              toast(`"${snap.name}" deleted`, { tone: "info", action: { label: "undo", onClick: () => restoreCollection(snap) } });
            }}
          >
            the chapter and its list of {c.cafeIds.length} pages will be removed from your shelf.
          </ConfirmSheet>
          <PaperSheet
            open={adding}
            onClose={() => setAdding(false)}
            title="add from your bookmarks"
            note={`file into "${c.name}"`}
            footer={
              <button type="button" className={pbtn("ink", "w-full")} onClick={() => setAdding(false)}>
                done
              </button>
            }
          >
            {addable.length === 0 ? (
              <div className="px-5 py-6 text-center">
                <p className="font-journal text-[16px] italic text-(--muted)">every bookmark is already here.</p>
                <Link to={to.search()} className={pbtn("line", "mt-4 w-full")}>
                  find more in the index
                </Link>
              </div>
            ) : (
              <ul className="px-2 py-2">
                {addable.map(({ cafe }) => (
                  <li key={cafe.id}>
                    <button
                      type="button"
                      onClick={() => {
                        toggleInCollection(c.id, cafe.id);
                        toast(`filed ${cafe.name} under "${c.name}"`, { action: { label: "undo", onClick: () => toggleInCollection(c.id, cafe.id) } });
                      }}
                      className="cjp-row flex min-h-[60px] w-full items-center gap-3 rounded-xl px-3 text-left"
                    >
                      <Img src={cafe.photos[0].url} w={100} h={100} alt="" className="cj-photo h-11 w-11 shrink-0 rounded-[4px] object-cover" />
                      <span className="min-w-0 flex-1 truncate font-journal text-[17px] text-(--ink)">{cafe.name}</span>
                      <span className="inline-flex items-center gap-1 font-hand text-[20px] text-(--seal)">
                        <Plus size={15} aria-hidden /> add
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </PaperSheet>
        </>
      )}
    </>
  );
}
