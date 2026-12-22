// one list: its cafes and owner. your own lists can be edited, added to, trimmed and deleted.
import { useState } from "react";
import { ArrowLeft, Check, Globe, Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { CAFES, useCollection } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import { CafeCard } from "../components/CafeCard";
import { ListDialog, useListFlavour } from "../components/lists";
import { ConfirmDialog, Dialog } from "../components/overlay";
import { Avatar, Button, EmptyState, PageWrap, btnClass } from "../components/ui";
import { Sticker } from "../stickers";
import { FLAVOUR, cx, to } from "../theme";
import NotFound from "./NotFound";

export default function CollectionPage() {
  const { collectionId } = useParams();
  const { collection: c, cafes, owner } = useCollection(collectionId);
  const { meId, toggleInCollection, deleteCollection } = useStore();
  const { toast } = useToasts();
  const flavourFor = useListFlavour();
  const nav = useNavigate();
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState(false);

  // someone else's private list is as good as missing
  if (!c || !owner || (!c.isPublic && c.ownerId !== meId)) return <NotFound what="list" />;
  const mine = c.ownerId === meId;
  const fl = FLAVOUR[flavourFor(c)];
  const onInk = fl.ink === "#6f7cff" ? "#fff" : undefined;

  const remove = (cafeId: string, name: string) => {
    toggleInCollection(c.id, cafeId);
    toast(`${name} hopped out of ${c.name}`, { tone: "info", action: { label: "undo", onClick: () => toggleInCollection(c.id, cafeId) } });
  };

  return (
    <PageWrap className="space-y-10">
      <Link to={to(mine ? "saved" : `people/${owner.id}`)} className={cx(btnClass("ghost", { size: "sm" }), "-ml-2")}>
        <ArrowLeft size={16} aria-hidden /> {mine ? "your stash" : `${owner.name}'s profile`}
      </Link>

      <header className="relative">
        <div className="h-7 w-48 rounded-t-3xl border-2 border-b-0 border-[#2d1b12]" style={{ backgroundColor: fl.mid }} aria-hidden />
        <div className="-mt-0.5 rounded-[32px] rounded-tl-none border-2 border-[#2d1b12] p-6 shadow-[5px_5px_0_#2d1b12] md:p-10" style={{ backgroundColor: fl.ink, color: onInk }}>
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-xl">
              <span className="text-[52px] leading-none" aria-hidden>
                {c.emoji}
              </span>
              <h1 className="mt-3 font-play text-[40px] leading-none font-bold md:text-[56px]">{c.name}</h1>
              {c.description && <p className="mt-3 text-[18px]">{c.description}</p>}
              <p className="mt-4 flex flex-wrap items-center gap-2 text-[14px] font-bold">
                <Link to={to(mine ? "me" : `people/${owner.id}`)} className="squish inline-flex items-center gap-2 rounded-full bg-white/85 py-1 pr-3 pl-1 text-[#2d1b12] hover:bg-white">
                  <Avatar user={owner} size={28} ring="#2d1b12" />
                  {mine ? "made by you" : `by ${owner.name}`}
                </Link>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/40 px-3 py-1">
                  {c.isPublic ? <Globe size={13} aria-hidden /> : <Lock size={13} aria-hidden />}
                  {c.isPublic ? "public" : "only you can see this"}
                </span>
                <span className="rounded-full bg-white/40 px-3 py-1">
                  {cafes.length} {cafes.length === 1 ? "cafe" : "cafes"}
                </span>
              </p>
            </div>
            {mine && (
              <div className="flex flex-wrap gap-2">
                <Button tone="white" sticker onClick={() => setAdding(true)}>
                  <Plus size={17} strokeWidth={3} aria-hidden /> add cafes
                </Button>
                <Button tone="white" onClick={() => setEditing(true)}>
                  <Pencil size={15} aria-hidden /> edit
                </Button>
                <Button tone="white" onClick={() => setConfirm(true)} className="text-[#c2264a]">
                  <Trash2 size={15} aria-hidden /> delete
                </Button>
              </div>
            )}
          </div>
        </div>
        <Sticker id="heart" size={64} tilt={14} className="absolute -top-2 right-6 hidden md:block" />
      </header>

      {cafes.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cafes.map((cafe) => (
            <CafeCard
              key={cafe.id}
              cafe={cafe}
              extra={
                mine ? (
                  <button type="button" onClick={() => remove(cafe.id, cafe.name)} className={cx(btnClass("white", { size: "sm" }), "text-[#c2264a]")}>
                    <X size={14} aria-hidden /> remove from list
                  </button>
                ) : undefined
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState sticker="croissant" title="this list is hungry" body={mine ? "add a few cafes and it'll fill right up." : "nothing here yet. check back soon!"}>
          {mine && (
            <Button tone="espresso" sticker onClick={() => setAdding(true)}>
              add cafes
            </Button>
          )}
        </EmptyState>
      )}

      {mine && (
        <>
          <ListDialog open={editing} onClose={() => setEditing(false)} existing={c} />
          <Dialog open={adding} onClose={() => setAdding(false)} title={`add to ${c.name}`} sticker="sparkle" wide footer={<Button tone="espresso" sticker onClick={() => setAdding(false)}>done</Button>}>
            <ul className="grid gap-2 pt-1 sm:grid-cols-2">
              {CAFES.map((cafe) => {
                const on = c.cafeIds.includes(cafe.id);
                return (
                  <li key={cafe.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleInCollection(c.id, cafe.id)}
                      className={cx("squish flex w-full items-center gap-3 rounded-2xl border-2 p-2 pr-3 text-left", on ? "border-[#2d1b12] shadow-[2px_2px_0_#2d1b12]" : "border-transparent bg-white hover:border-[#2d1b12]/30")}
                      style={on ? { backgroundColor: fl.tint } : undefined}
                    >
                      <Img src={cafe.photos[0].url} w={100} h={100} alt="" className="size-12 rounded-xl object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-play text-[15.5px] font-semibold">{cafe.name}</span>
                        <span className="block truncate text-[12.5px] opacity-60">{cafe.neighborhood}</span>
                      </span>
                      <span className={cx("grid size-8 shrink-0 place-items-center rounded-full border-2 border-[#2d1b12]", on ? "bg-[#7cc36b]" : "bg-white")}>{on ? <Check size={15} strokeWidth={3} aria-hidden /> : <Plus size={15} aria-hidden />}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Dialog>
          <ConfirmDialog
            open={confirm}
            onClose={() => setConfirm(false)}
            onConfirm={() => {
              deleteCollection(c.id);
              toast(`“${c.name}” deleted`, { tone: "info" });
              nav(to("saved"));
            }}
            title={`delete “${c.name}”?`}
            body="the list goes away for good. the cafes stay in the app (and your wishlist)."
            confirmLabel="delete list"
          />
        </>
      )}
    </PageWrap>
  );
}
