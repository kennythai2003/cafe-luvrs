// bookmarks (the wishlist) and chapters (your collections), laid out as a table of contents.
import { useState } from "react";
import { Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { ArtCanvas } from "../../../art";
import { Img } from "../../../components/Img";
import { getCafe, useCollections, useSavedCafes } from "../../../hooks/useSelectors";
import { timeAgo } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Collection } from "../../../types";
import { KeepButton } from "../components/actions";
import { Dialog } from "../components/Dialog";
import { ChapterForm } from "../components/ChapterForm";
import { Button, ChapterHead, EmptyPage, Hand, LinkButton } from "../components/ui";
import { ART, roman, to } from "../theme";

export default function Saved() {
  const saved = useSavedCafes();
  const chapters = useCollections();
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-10 md:px-8 md:pt-14">
      <header>
        <p className="font-hand text-[22px] text-(--seal)">pages you folded down</p>
        <h1 className="font-journal text-[48px] leading-none font-[380] tracking-[-0.025em] text-(--ink) md:text-[68px]">bookmarks & chapters</h1>
      </header>

      <section aria-labelledby="cj-bookmarks" className="mt-12">
        <ChapterHead no={1} id="cj-bookmarks" title="bookmarks" aside={saved.length ? `${saved.length} cafes to visit` : undefined} />
        {saved.length === 0 ? (
          <EmptyPage art={<ArtCanvas piece={ART.sprig} />} title="no pages kept yet." action={<LinkButton to={to.search()}>browse the index</LinkButton>}>
            press "keep this page" on any cafe and it'll wait for you here.
          </EmptyPage>
        ) : (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {saved.map(({ cafe, savedAt }) => (
              <li key={cafe.id}>
                <article className="group relative">
                  {/* a ribbon bookmark hanging over the photo */}
                  <span aria-hidden className="absolute top-0 right-4 z-10 h-12 w-5 bg-(--seal) [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]" />
                  <Link to={to.cafe(cafe.id)} tabIndex={-1} aria-hidden className="block overflow-hidden">
                    <Img src={cafe.photos[0].url} w={600} h={720} alt="" className="cj-photo aspect-[5/6] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </Link>
                  <div className="mt-3 flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-journal text-[21px] leading-tight text-(--ink)">
                        <Link to={to.cafe(cafe.id)} className="hover:text-(--seal)">
                          {cafe.name}
                        </Link>
                      </h3>
                      <p className="text-[13px] text-(--muted)">
                        {cafe.neighborhood} · kept {timeAgo(savedAt)}
                      </p>
                    </div>
                    <KeepButton cafe={cafe} compact />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Chapters chapters={chapters} />
    </div>
  );
}

function Chapters({ chapters }: { chapters: Collection[] }) {
  const { createCollection, updateCollection, deleteCollection, restoreCollection } = useStore();
  const { toast } = useToasts();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [deleting, setDeleting] = useState<Collection | null>(null);

  const remove = (c: Collection) => {
    deleteCollection(c.id);
    setDeleting(null);
    toast(`"${c.name}" was taken out of the binding`, {
      tone: "info",
      action: { label: "undo", onClick: () => restoreCollection(c) },
    });
  };

  return (
    <section aria-labelledby="cj-chapters" className="mt-24">
      <ChapterHead
        no={2}
        id="cj-chapters"
        title="chapters"
        aside="your collections"
        action={
          <Button size="sm" onClick={() => setCreating(true)} aria-haspopup="dialog">
            <Plus size={15} aria-hidden /> new chapter
          </Button>
        }
      />
      {chapters.length === 0 ? (
        <EmptyPage title="no chapters bound yet." action={<Button onClick={() => setCreating(true)}>start your first chapter</Button>}>
          chapters group cafes the way you think about them: "laptop days", "worth the line", "rainy sundays".
        </EmptyPage>
      ) : (
        <ol className="mx-auto max-w-[860px]">
          {chapters.map((c, i) => {
            const covers = c.cafeIds.slice(0, 3).map((id) => getCafe(id)).filter(Boolean);
            return (
              <li key={c.id} className="group flex flex-col gap-3 border-b border-(--rule) py-5 sm:flex-row sm:items-center">
                <Link to={to.collection(c.id)} className="flex min-w-0 flex-1 items-baseline gap-3 rounded-sm">
                  <span className="w-8 shrink-0 font-journal text-[16px] italic text-(--seal)">{roman(i + 1)}.</span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-journal text-[24px] leading-tight text-(--ink) group-hover:text-(--seal)">
                      <span className="truncate">{c.name}</span>
                      {!c.isPublic && <Lock size={14} aria-label="private" className="shrink-0 text-(--faint)" />}
                    </span>
                    {c.description && <span className="block truncate font-journal text-[15px] italic text-(--muted)">{c.description}</span>}
                  </span>
                  <span aria-hidden className="cj-leader hidden sm:block" />
                  <span className="hidden shrink-0 font-hand text-[21px] text-(--muted) sm:inline">
                    {c.cafeIds.length} {c.cafeIds.length === 1 ? "page" : "pages"}
                  </span>
                </Link>
                <div className="flex items-center gap-1 pl-11 sm:pl-0">
                  <span className="flex -space-x-3 sm:mr-2" aria-hidden>
                    {covers.map((cf) => (
                      <Img key={cf!.id} src={cf!.photos[0].url} w={80} h={80} alt="" className="cj-photo h-9 w-9 rounded-full border-2 border-(--paper) object-cover" />
                    ))}
                  </span>
                  <Hand className="mr-auto ml-2 text-[19px] sm:hidden">{c.cafeIds.length} pages</Hand>
                  <button type="button" onClick={() => setEditing(c)} aria-label={`rename ${c.name}`} className="grid h-9 w-9 place-items-center rounded-full text-(--muted) hover:bg-(--paper-lo) hover:text-(--ink-2)">
                    <Pencil size={15} aria-hidden />
                  </button>
                  <button type="button" onClick={() => setDeleting(c)} aria-label={`delete ${c.name}`} className="grid h-9 w-9 place-items-center rounded-full text-(--muted) hover:bg-(--paper-lo) hover:text-(--seal)">
                    <Trash2 size={15} aria-hidden />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <ChapterForm
        open={creating}
        onClose={() => setCreating(false)}
        title="bind a new chapter"
        submitLabel="bind it"
        taken={chapters.map((c) => c.name)}
        onSubmit={(d) => {
          const c = createCollection({ ...d, emoji: "☕", cafeIds: [] });
          setCreating(false);
          toast(`new chapter: "${c.name}". file cafes under it from any page`);
        }}
      />
      <ChapterForm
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
      <Dialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={`delete "${deleting?.name ?? ""}"?`}
        note="the cafes stay in the journal"
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setDeleting(null)}>
              keep it
            </Button>
            <Button size="sm" variant="seal" onClick={() => deleting && remove(deleting)}>
              delete chapter
            </Button>
          </>
        }
      >
        <p className="font-journal text-[16px] text-(--ink-2)">
          this removes the chapter and its {deleting?.cafeIds.length ?? 0} filed pages from your shelf. you'll be able to undo for a moment.
        </p>
      </Dialog>
    </section>
  );
}
