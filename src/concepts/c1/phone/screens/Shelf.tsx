// the shelf: bookmarks (saved cafes) as page cards, and chapters (collections) as a table of
// contents with a "…" action sheet per row. the segment lives in the url (?v=chapters).
import { useState } from "react";
import { BookOpen, Lock, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArtCanvas } from "../../../../art";
import { AppBar, BarButton, BottomSpacer, Segmented } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { getCafe, useCollections, useSavedCafes } from "../../../../hooks/useSelectors";
import { timeAgo } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import type { Cafe, Collection } from "../../../../types";
import { ART, roman, to } from "../../theme";
import { ChapterSheet } from "../sheets";
import { ActionSheet, Blank, ConfirmSheet, KeepDot, pbtn } from "../ui";

type View = "bookmarks" | "chapters";

export default function Shelf() {
  const [params, setParams] = useSearchParams();
  const view: View = params.get("v") === "chapters" ? "chapters" : "bookmarks";
  const setView = (v: View) => setParams(v === "chapters" ? { v } : {}, { replace: true });
  const saved = useSavedCafes();
  const chapters = useCollections();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <AppBar
        large
        title="shelf"
        actions={
          <BarButton label="bind a new chapter" onClick={() => setCreating(true)}>
            <Plus size={22} aria-hidden />
          </BarButton>
        }
        below={<p className="px-5 pb-3 font-hand text-[21px] leading-none text-(--seal)">pages you folded down</p>}
      />
      <div className="cjp-sticky px-4 pt-1 pb-3">
        <Segmented
          label="shelf sections"
          value={view}
          onChange={setView}
          options={[
            { value: "bookmarks", label: `bookmarks${saved.length ? ` · ${saved.length}` : ""}` },
            { value: "chapters", label: `chapters${chapters.length ? ` · ${chapters.length}` : ""}` },
          ]}
        />
      </div>

      <div key={view} className="cj-fade">
        {view === "bookmarks" ? <Bookmarks items={saved} /> : <Chapters chapters={chapters} onNew={() => setCreating(true)} />}
      </div>
      <BottomSpacer />
      <NewChapter open={creating} onClose={() => setCreating(false)} taken={chapters.map((c) => c.name)} onMade={() => setView("chapters")} />
    </>
  );
}

function Bookmarks({ items }: { items: Array<{ cafe: Cafe; savedAt: string }> }) {
  if (items.length === 0)
    return (
      <Blank
        art={<ArtCanvas piece={ART.sprig} />}
        title="no pages kept yet."
        action={
          <Link to={to.search()} className={pbtn("ink", "w-full max-w-[280px]")}>
            browse the index
          </Link>
        }
      >
        tap "keep" on any cafe and it'll wait for you here.
      </Blank>
    );
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 px-4 pt-2">
      {items.map(({ cafe, savedAt }) => (
        <li key={cafe.id} className="relative">
          <Link to={to.cafe(cafe.id)} className="cjp-press block">
            <span className="relative block overflow-hidden rounded-[4px]">
              {/* a ribbon bookmark hanging over the photo */}
              <span aria-hidden className="absolute top-0 left-3 z-10 h-10 w-4 bg-(--seal) [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]" />
              <Img src={cafe.photos[0].url} w={400} h={480} alt="" className="cj-photo aspect-[5/6] w-full object-cover" />
            </span>
            <span className="mt-2 block pr-10 font-journal text-[17px] leading-tight text-(--ink)">{cafe.name}</span>
            <span className="block pr-10 text-[12.5px] text-(--muted)">
              {cafe.neighborhood} · kept {timeAgo(savedAt)}
            </span>
          </Link>
          <KeepDot cafe={cafe} className="absolute right-[-6px] bottom-[-4px]" />
        </li>
      ))}
    </ul>
  );
}

function Chapters({ chapters, onNew }: { chapters: Collection[]; onNew: () => void }) {
  const { updateCollection, deleteCollection, restoreCollection } = useStore();
  const { toast } = useToasts();
  const nav = useNavigate();
  const [menu, setMenu] = useState<Collection | null>(null);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [deleting, setDeleting] = useState<Collection | null>(null);

  if (chapters.length === 0)
    return (
      <Blank
        art={<ArtCanvas piece={ART.beans} />}
        title="no chapters bound yet."
        action={
          <button type="button" className={pbtn("ink", "w-full max-w-[280px]")} onClick={onNew}>
            start your first chapter
          </button>
        }
      >
        chapters group cafes the way you think about them: "laptop days", "worth the line", "rainy sundays".
      </Blank>
    );

  return (
    <>
      <p className="px-5 pt-1 pb-2 text-center font-journal text-[12px] tracking-[0.3em] text-(--muted)">contents</p>
      <ol className="border-t border-(--ink-2)/60">
        {chapters.map((c, i) => {
          const covers = c.cafeIds.slice(0, 3).map((id) => getCafe(id)).filter((x): x is Cafe => Boolean(x));
          return (
            <li key={c.id} className="flex items-center border-b border-(--rule) pr-1">
              <Link to={to.collection(c.id)} className="cjp-row flex min-h-[72px] min-w-0 flex-1 items-center gap-3 py-3 pl-5">
                <span className="w-7 shrink-0 font-journal text-[16px] italic text-(--seal)">{roman(i + 1)}.</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 font-journal text-[19px] leading-tight text-(--ink)">
                    <span className="truncate">{c.name}</span>
                    {!c.isPublic && <Lock size={13} aria-label="private" className="shrink-0 text-(--faint)" />}
                  </span>
                  <span className="mt-0.5 flex items-baseline">
                    <span className="min-w-0 truncate font-journal text-[14px] italic text-(--muted)">{c.description || "a chapter"}</span>
                    <span aria-hidden className="cj-leader" />
                    <span className="shrink-0 font-hand text-[19px] leading-none text-(--muted)">
                      {c.cafeIds.length} {c.cafeIds.length === 1 ? "page" : "pages"}
                    </span>
                  </span>
                </span>
                {covers.length > 0 && (
                  <span className="flex shrink-0 -space-x-3" aria-hidden>
                    {covers.slice(0, 2).map((cf) => (
                      <Img key={cf.id} src={cf.photos[0].url} w={80} h={80} alt="" className="cj-photo h-9 w-9 rounded-full border-2 border-(--paper) object-cover" />
                    ))}
                  </span>
                )}
              </Link>
              <button type="button" onClick={() => setMenu(c)} aria-haspopup="dialog" aria-label={`more for ${c.name}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-(--muted) active:bg-(--paper-lo)">
                <MoreHorizontal size={20} aria-hidden />
              </button>
            </li>
          );
        })}
      </ol>

      <ActionSheet
        open={Boolean(menu)}
        onClose={() => setMenu(null)}
        title={menu?.name ?? "chapter"}
        note={menu ? `${menu.cafeIds.length} ${menu.cafeIds.length === 1 ? "page" : "pages"} · ${menu.isPublic ? "public" : "private"}` : undefined}
        actions={[
          {
            label: "open the chapter",
            icon: <BookOpen size={19} aria-hidden />,
            onClick: () => {
              const c = menu;
              setMenu(null);
              if (c) nav(to.collection(c.id));
            },
          },
          {
            label: "rename",
            icon: <Pencil size={18} aria-hidden />,
            onClick: () => {
              setEditing(menu);
              setMenu(null);
            },
          },
          {
            label: "delete chapter",
            icon: <Trash2 size={18} aria-hidden />,
            tone: "seal",
            onClick: () => {
              setDeleting(menu);
              setMenu(null);
            },
          },
        ]}
      />
      <ChapterSheet
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="rename this chapter"
        submitLabel="save"
        initial={editing ?? undefined}
        taken={chapters.filter((c) => c.id !== editing?.id).map((c) => c.name)}
        onSubmit={(d) => {
          if (editing) updateCollection(editing.id, d);
          setEditing(null);
          toast("chapter renamed");
        }}
      />
      <ConfirmSheet
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={`delete "${deleting?.name ?? ""}"?`}
        note="the cafes stay in the journal"
        confirmLabel="delete chapter"
        cancelLabel="keep it"
        onConfirm={() => {
          const c = deleting;
          setDeleting(null);
          if (!c) return;
          deleteCollection(c.id);
          toast(`"${c.name}" was taken out of the binding`, { tone: "info", action: { label: "undo", onClick: () => restoreCollection(c) } });
        }}
      >
        this removes the chapter and its list of {deleting?.cafeIds.length ?? 0} pages from your shelf. you can undo for a moment.
      </ConfirmSheet>
    </>
  );
}

function NewChapter({ open, onClose, taken, onMade }: { open: boolean; onClose: () => void; taken: string[]; onMade: () => void }) {
  const { createCollection } = useStore();
  const { toast } = useToasts();
  return (
    <ChapterSheet
      open={open}
      onClose={onClose}
      title="bind a new chapter"
      submitLabel="bind it"
      taken={taken}
      onSubmit={(d) => {
        const c = createCollection({ ...d, emoji: "☕", cafeIds: [] });
        onClose();
        onMade();
        toast(`new chapter: "${c.name}". file cafes under it from any page`);
      }}
    />
  );
}
