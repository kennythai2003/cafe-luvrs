import { Lock, Pencil, Plus, X } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { useCollection } from "../../../hooks/useSelectors";
import { fmtDate, plural } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import { CafeRow } from "../components/CafeRow";
import { ListEditor } from "../components/ListEditor";
import { Avatar, BackLink, Empty } from "../components/ui";
import { Page } from "../layout";
import { btn, label, link, to, userHref } from "../theme";
import { NotFoundPage } from "./NotFound";

export function CollectionPage() {
  const { collectionId } = useParams();
  const { collection, cafes, owner } = useCollection(collectionId);
  const { meId, toggleInCollection } = useStore();
  const { toast } = useToasts();
  const [editing, setEditing] = useState(false);

  if (!collection || !owner) return <NotFoundPage what="list" />;
  const mine = collection.ownerId === meId;
  if (!mine && !collection.isPublic) return <NotFoundPage what="list" />;

  const remove = (cafeId: string, name: string) => {
    toggleInCollection(collection.id, cafeId);
    toast(`removed ${name}`, { action: { label: "undo", onClick: () => toggleInCollection(collection.id, cafeId) } });
  };

  return (
    <Page>
      <BackLink href={mine ? to("saved") : userHref(owner.id, meId)}>{mine ? "saved" : owner.name}</BackLink>

      <header className="mt-6 grid grid-cols-12 items-end gap-x-6 gap-y-8">
        <div className="col-span-12 md:col-span-8">
          <p className={`${label} flex items-center gap-1.5`}>
            {collection.isPublic ? "public list" : (
              <>
                <Lock size={11} strokeWidth={2} aria-hidden /> private list
              </>
            )}
          </p>
          <h1 className="mt-3 font-display text-[52px] leading-[0.95] tracking-[-0.02em] md:text-[84px]">{collection.name}</h1>
          {collection.description && <p className="mt-4 max-w-[52ch] font-display text-[22px] italic text-[#6b6b6b]">{collection.description}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-3 text-[13px] text-[#6b6b6b]">
            <Avatar user={owner} size={24} />
            <span>
              by{" "}
              <Link to={userHref(owner.id, meId)} className={`text-[#111] ${link}`}>
                {mine ? "you" : owner.name}
              </Link>
            </span>
            <span aria-hidden>·</span>
            <span>{plural(cafes.length, "cafe")}</span>
            <span aria-hidden>·</span>
            <span>since {fmtDate(collection.createdAt)}</span>
          </div>
        </div>
        {/* a strip of the list's photos as a quiet cover */}
        <div className="col-span-12 hidden md:col-span-4 md:block">
          <div className="flex justify-end -space-x-6">
            {cafes.slice(0, 3).map((c, i) => (
              <Img
                key={c.id}
                src={c.photos[0].url}
                w={240}
                h={300}
                alt=""
                className="h-36 w-28 rounded-xl object-cover ring-4 ring-[#fafaf9]"
                style={{ transform: `rotate(${(i - 1) * 3}deg)` }}
                placeholder="#ecebe9"
              />
            ))}
          </div>
        </div>
      </header>

      {mine && (
        <div className="mt-8 flex flex-wrap gap-2">
          <button type="button" className={btn.ghost} onClick={() => setEditing(true)}>
            <Pencil size={14} strokeWidth={1.75} aria-hidden /> edit list
          </button>
          <Link to={to("search")} className={btn.ghost}>
            <Plus size={15} strokeWidth={1.75} aria-hidden /> add cafes
          </Link>
        </div>
      )}

      <section aria-label="cafes in this list" className="mt-10 border-t border-[#111]">
        {cafes.length ? (
          <ol>
            {cafes.map((c, i) => (
              <CafeRow
                key={c.id}
                cafe={c}
                rank={i + 1}
                why={c.tagline}
                trailing={
                  mine ? (
                    <button type="button" onClick={() => remove(c.id, c.name)} className={`${btn.icon} text-[#a3a3a3]! hover:text-[#9b2c2c]!`} aria-label={`remove ${c.name} from ${collection.name}`}>
                      <X size={17} strokeWidth={1.75} />
                    </button>
                  ) : undefined
                }
              />
            ))}
          </ol>
        ) : (
          <div className="mt-8">
            <Empty
              title="an empty list"
              body={mine ? "open any cafe and use “add to list” to start filling it." : `${owner.name} hasn’t added any cafes yet.`}
              action={
                mine ? (
                  <Link to={to("search")} className={btn.primary}>
                    find cafes
                  </Link>
                ) : undefined
              }
            />
          </div>
        )}
      </section>

      {editing && <ListEditor open collection={collection} onClose={() => setEditing(false)} />}
    </Page>
  );
}
