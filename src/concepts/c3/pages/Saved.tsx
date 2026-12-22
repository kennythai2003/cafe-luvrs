// "your stash": the wishlist plus your lists as colourful folders (create, edit, delete, open)
import { useState } from "react";
import { Globe, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, useCollections, useSavedCafes } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Collection } from "../../../types";
import { CafeCard } from "../components/CafeCard";
import { ListDialog, useListFlavour } from "../components/lists";
import { ConfirmDialog } from "../components/overlay";
import { EmptyState, PageWrap, SectionHead, btnClass } from "../components/ui";
import { Sticker } from "../stickers";
import { FLAVOUR, cx, to } from "../theme";

export default function SavedPage() {
  const saved = useSavedCafes();
  const lists = useCollections();
  const { state, meId } = useStore();
  const [creating, setCreating] = useState(false);
  const reviewed = new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId));
  const [filter, setFilter] = useState<"all" | "todo" | "visited">("all");
  const shown = saved.filter((s) => (filter === "all" ? true : filter === "visited" ? reviewed.has(s.cafe.id) : !reviewed.has(s.cafe.id)));

  return (
    <PageWrap className="space-y-14">
      <header className="relative">
        <Sticker id="sparkle" size={56} tilt={12} className="float absolute -top-2 right-0 hidden sm:block" />
        <h1 className="font-play text-[42px] leading-none font-bold md:text-[60px]">your stash</h1>
        <p className="mt-2 text-[17px] text-[#2d1b12]/70">
          {saved.length} saved {saved.length === 1 ? "cafe" : "cafes"} and {lists.length} {lists.length === 1 ? "list" : "lists"}, all yours.
        </p>
      </header>

      <section aria-labelledby="c3-lists-h">
        <SectionHead
          id="c3-lists-h"
          title="your lists"
          sticker="cat"
          action={
            <button type="button" onClick={() => setCreating(true)} className={btnClass("matcha", { sticker: true })}>
              <Plus size={17} strokeWidth={3} aria-hidden /> new list
            </button>
          }
        />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
          {lists.map((c) => (
            <li key={c.id}>
              <FolderCard c={c} />
            </li>
          ))}
          <li>
            <button type="button" onClick={() => setCreating(true)} className="lift flex aspect-[5/4] w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-[#2d1b12]/35 font-play text-[17px] font-semibold hover:border-[#2d1b12] hover:bg-white/60 mt-4">
              <span className="grid size-12 place-items-center rounded-full bg-[#2d1b12] text-[#fff6e9]">
                <Plus size={22} strokeWidth={3} aria-hidden />
              </span>
              make a new list
            </button>
          </li>
        </ul>
      </section>

      <section aria-labelledby="c3-wish-h">
        <SectionHead id="c3-wish-h" title="wishlist" kicker="every cafe you've hearted" sticker="heart" />
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="filter wishlist">
          {(
            [
              ["all", `all ${saved.length}`],
              ["todo", `still to visit ${saved.filter((s) => !reviewed.has(s.cafe.id)).length}`],
              ["visited", `visited ${saved.filter((s) => reviewed.has(s.cafe.id)).length}`],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={cx("squish h-10 rounded-full border-2 px-4 font-play text-[15px] font-medium", filter === k ? "border-[#2d1b12] bg-[#2d1b12] text-[#fff6e9]" : "border-[#2d1b12]/15 bg-white hover:border-[#2d1b12]/40")}>
              {label}
            </button>
          ))}
        </div>
        {shown.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map(({ cafe }) => (
              <CafeCard
                key={cafe.id}
                cafe={cafe}
                compact
                extra={
                  reviewed.has(cafe.id) ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7cc36b] px-3 py-1 text-[13px] font-extrabold">visited + luv letter sent</span>
                  ) : (
                    <Link to={to(`cafe/${cafe.id}/review`)} className={btnClass("white", { size: "sm" })}>
                      been there? write a note
                    </Link>
                  )
                }
              />
            ))}
          </div>
        ) : saved.length ? (
          <EmptyState sticker="sun" title={filter === "visited" ? "no visits logged yet" : "you've been everywhere!"} body={filter === "visited" ? "write a luv letter for a saved cafe and it counts as visited." : "every saved cafe has a note. time to find new ones."}>
            <button type="button" onClick={() => setFilter("all")} className={btnClass("espresso")}>
              show all saved
            </button>
          </EmptyState>
        ) : (
          <EmptyState sticker="heart" title="nothing saved yet" body="tap the heart on any cafe and it'll wait for you here." flavour="strawberry">
            <Link to={to("search")} className={btnClass("espresso")}>
              go find a cafe
            </Link>
          </EmptyState>
        )}
      </section>

      <ListDialog open={creating} onClose={() => setCreating(false)} />
    </PageWrap>
  );
}

export function FolderCard({ c, readOnly }: { c: Collection; readOnly?: boolean }) {
  const flavourFor = useListFlavour();
  const fl = FLAVOUR[flavourFor(c)];
  const { deleteCollection } = useStore();
  const { toast } = useToasts();
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const covers = c.cafeIds.slice(0, 3).map((id) => getCafe(id)).filter(Boolean);

  return (
    <article className="lift group relative">
      {/* folder tab */}
      <div className="h-5 w-[45%] rounded-t-2xl border-2 border-b-0 border-[#2d1b12]" style={{ backgroundColor: fl.mid }} aria-hidden />
      <div className="relative -mt-0.5 flex aspect-[5/4] flex-col rounded-3xl rounded-tl-none border-2 border-[#2d1b12] p-3.5 group-hover:shadow-[4px_4px_0_#2d1b12]" style={{ backgroundColor: fl.ink }}>
        {/* photos peeking out of the folder */}
        <div className="absolute -top-4 right-3 flex" aria-hidden>
          {covers.map((cafe, i) => (
            <Img key={cafe!.id} src={cafe!.photos[0].url} w={100} h={100} alt="" className="-ml-3 size-11 rounded-xl border-2 border-[#2d1b12] object-cover md:size-12" style={{ rotate: `${(i - 1) * 9}deg` }} />
          ))}
        </div>
        <span className="text-[30px] leading-none" aria-hidden>
          {c.emoji}
        </span>
        <h3 className="mt-auto font-play text-[18px] leading-tight font-bold md:text-[20px]" style={{ color: fl.ink === "#6f7cff" ? "#fff" : undefined }}>
          <Link to={to(`collections/${c.id}`)} className="outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--ring)]">
            {c.name}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] font-bold" style={{ color: fl.ink === "#6f7cff" ? "#fff" : undefined }}>
          {c.cafeIds.length} {c.cafeIds.length === 1 ? "cafe" : "cafes"} ·{" "}
          {c.isPublic ? (
            <>
              <Globe size={12} aria-hidden /> public
            </>
          ) : (
            <>
              <Lock size={12} aria-hidden /> private
            </>
          )}
        </p>
      </div>
      {!readOnly && (
        <div className="relative z-10 mt-2 flex gap-1">
          <button type="button" onClick={() => setEditing(true)} aria-label={`edit ${c.name}`} className={btnClass("ghost", { size: "sm" })}>
            <Pencil size={14} aria-hidden /> edit
          </button>
          <button type="button" onClick={() => setConfirm(true)} aria-label={`delete ${c.name}`} className={cx(btnClass("ghost", { size: "sm" }), "text-[#c2264a] hover:bg-[#ffe3e9]")}>
            <Trash2 size={14} aria-hidden /> delete
          </button>
        </div>
      )}
      <ListDialog open={editing} onClose={() => setEditing(false)} existing={c} />
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          deleteCollection(c.id);
          toast(`“${c.name}” is gone. the cafes are still in your wishlist if you hearted them`, { tone: "info", ms: 4500 });
        }}
        title={`delete “${c.name}”?`}
        body="the list goes away for good. the cafes themselves stay right where they are."
        confirmLabel="delete list"
      />
    </article>
  );
}
