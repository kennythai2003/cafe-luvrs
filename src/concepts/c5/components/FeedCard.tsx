import { Coffee, Lightbulb, MessageCircle, Pencil, Share2, Trash, Wind } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import { openState, timeAgo } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { ActivityItem, Cafe, Collection, Review } from "../../../types";
import { useClub } from "../local";
import { absolute, btn, copyText, cx, to } from "../theme";
import { Avatar, FollowButton, Handle, PersonLink, SaveButton, Vibe } from "./ui";

// one activity card, three kinds. the person always leads; the place is the supporting act.

export function FeedCard({ item, highlight }: { item: ActivityItem; highlight?: boolean }) {
  const user = getUser(item.userId);
  const { meId } = useStore();
  const ref = useRef<HTMLElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (highlight) ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [highlight]);

  if (!user) return null;
  const cafe = item.kind !== "collection" ? getCafe(item.cafeId) : undefined;
  if (item.kind !== "collection" && !cafe) return null;

  const verb =
    item.kind === "review" ? (
      <>
        visited <CafeLink cafe={cafe!} />
      </>
    ) : item.kind === "save" ? (
      <>
        saved <CafeLink cafe={cafe!} />
      </>
    ) : (
      <>
        made a list: <Link to={to(`collections/${item.collection.id}`)} className="font-semibold text-(--ink) hover:text-(--ember)">{item.collection.name}</Link>
      </>
    );

  const sharePath = item.kind === "collection" ? `collections/${item.collection.id}` : `cafe/${item.cafeId}`;

  return (
    <article ref={ref} aria-labelledby={titleId} className={cx("rounded-2xl border border-(--line) bg-(--s1) transition-colors duration-150", highlight && "c5-highlight")}>
      <header className="flex items-start gap-3 px-4 pt-4 sm:px-5">
        <PersonLink id={user.id} className="shrink-0 rounded-full hover:no-underline">
          <Avatar user={user} size={42} />
          <span className="sr-only">{user.name}</span>
        </PersonLink>
        <div className="min-w-0 flex-1">
          <p id={titleId} className="text-[14.5px] leading-snug text-(--mute)">
            <PersonLink id={user.id} className="font-bold text-(--ink)">
              {user.id === meId ? "you" : user.name}
            </PersonLink>{" "}
            {verb}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 font-mono text-[11.5px] text-(--mute)">
            <Handle user={user} className="text-[11.5px]" />
            <span aria-hidden>·</span>
            <time dateTime={item.at}>{timeAgo(item.at)}</time>
            {highlight && <span className="rounded bg-(--ember) px-1.5 font-semibold text-(--ember-ink)">just posted</span>}
          </p>
        </div>
        {user.id === meId && item.kind === "review" ? (
          <Link to={to(`cafe/${item.cafeId}/review`)} className={cx(btn.base, btn.sm, btn.ghost)}>
            <Pencil size={14} aria-hidden /> edit
          </Link>
        ) : (
          <FollowButton userId={user.id} />
        )}
      </header>

      <div className="px-4 pt-3 sm:px-5">
        {item.kind === "review" && <ReviewBody review={item.review} cafe={cafe!} />}
        {item.kind === "collection" && <CollectionBody collection={item.collection} />}
        {item.kind === "save" && <SaveBody cafe={cafe!} />}
      </div>

      <Actions activityId={item.id} authorId={user.id} cafeId={item.kind === "collection" ? undefined : item.cafeId} sharePath={sharePath} />
    </article>
  );
}

function CafeLink({ cafe }: { cafe: Cafe }) {
  return (
    <Link to={to(`cafe/${cafe.id}`)} className="font-semibold text-(--ink) underline-offset-4 hover:text-(--ember) hover:underline">
      {cafe.name}
    </Link>
  );
}

// ---------------------------------------------------------------- bodies

function Photos({ photos }: { photos: Review["photos"] }) {
  if (!photos.length) return null;
  if (photos.length === 1)
    return <Img src={photos[0].url} w={900} h={560} alt={photos[0].alt} placeholder="#1e222b" className="aspect-[16/10] w-full rounded-xl object-cover" />;
  if (photos.length === 2)
    return (
      <div className="grid grid-cols-2 gap-1.5">
        {photos.map((p) => (
          <Img key={p.id} src={p.url} w={480} h={480} alt={p.alt} placeholder="#1e222b" className="aspect-square w-full rounded-xl object-cover" />
        ))}
      </div>
    );
  const [a, ...rest] = photos;
  return (
    <div className="grid aspect-[3/2] grid-cols-3 grid-rows-2 gap-1.5">
      <Img src={a.url} w={640} h={640} alt={a.alt} placeholder="#1e222b" className="col-span-2 row-span-2 h-full w-full rounded-xl object-cover" />
      {rest.slice(0, 2).map((p, i) => (
        <div key={p.id} className="relative min-h-0">
          <Img src={p.url} w={320} h={320} alt={p.alt} placeholder="#1e222b" className="h-full w-full rounded-xl object-cover" />
          {i === 1 && rest.length > 2 && <span className="absolute inset-0 grid place-items-center rounded-xl bg-black/55 font-mono text-[14px] font-semibold">+{rest.length - 2}</span>}
        </div>
      ))}
    </div>
  );
}

function Note({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <p className="flex gap-2 text-[13.5px] leading-relaxed">
      <span className="mt-[3px] shrink-0 text-(--mute)" aria-hidden>
        {icon}
      </span>
      <span>
        <span className="font-semibold text-(--mute)">{label} </span>
        <span className="text-(--ink)">{children}</span>
      </span>
    </p>
  );
}

function ReviewBody({ review, cafe }: { review: Review; cafe: Cafe }) {
  return (
    <div className="space-y-3">
      <Photos photos={review.photos} />
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(255_138_61/.12)] px-3 py-1 text-[13.5px] font-semibold text-(--ember)">
          <Coffee size={14} aria-hidden />
          <span className="sr-only">favourite drink: </span>
          {review.favoriteDrink}
        </span>
        {review.rating && (
          <span className="rounded-full border border-(--line) px-2.5 py-0.5 font-mono text-[11.5px] text-(--mute)" title="ratings are optional">
            rated {review.rating}/5
          </span>
        )}
      </div>
      <p className="text-[15px] leading-relaxed text-(--ink)">{review.text}</p>
      {(review.atmosphereNote || review.recommendation) && (
        <div className="space-y-1.5 rounded-xl bg-(--s2) px-3.5 py-3">
          {review.atmosphereNote && (
            <Note icon={<Wind size={14} />} label="the room:">
              {review.atmosphereNote}
            </Note>
          )}
          {review.recommendation && (
            <Note icon={<Lightbulb size={14} />} label="tip:">
              {review.recommendation}
            </Note>
          )}
        </div>
      )}
      {review.vibes.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="vibes">
          {review.vibes.map((v) => (
            <li key={v}>
              <Vibe>{v}</Vibe>
            </li>
          ))}
        </ul>
      )}
      <CafeStrip cafe={cafe} />
    </div>
  );
}

/** the place, as a compact strip at the foot of a post */
export function CafeStrip({ cafe }: { cafe: Cafe }) {
  const os = openState(cafe);
  return (
    <div className="flex items-center gap-3 rounded-xl border border-(--line) p-2 pr-1">
      <Img src={cafe.photos[0].url} w={120} h={120} alt="" placeholder="#1e222b" className="h-11 w-11 rounded-lg object-cover" />
      <Link to={to(`cafe/${cafe.id}`)} className="min-w-0 flex-1 rounded-md">
        <span className="block truncate text-[14px] font-semibold hover:text-(--ember)">{cafe.name}</span>
        <span className="block truncate text-[12.5px] text-(--mute)">
          {cafe.neighborhood} · <span className={os.open ? "text-(--mint)" : ""}>{os.label}</span>
        </span>
      </Link>
      <SaveButton cafeId={cafe.id} />
    </div>
  );
}

function CollectionBody({ collection }: { collection: Collection }) {
  const cafes = collection.cafeIds.map((id) => getCafe(id)).filter((c): c is Cafe => Boolean(c));
  return (
    <Link to={to(`collections/${collection.id}`)} className="group block rounded-xl border border-(--line) bg-(--s2) p-3 transition-colors duration-150 hover:border-(--line-2)">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-(--s3) text-[22px]" aria-hidden>
          {collection.emoji}
        </span>
        <div className="min-w-0">
          <p className="text-[16px] font-bold tracking-tight group-hover:text-(--ember)">{collection.name}</p>
          <p className="text-[13.5px] text-(--mute)">{collection.description}</p>
        </div>
      </div>
      {cafes.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-1.5" aria-label="cafes in this list">
          {cafes.slice(0, 3).map((c) => (
            <li key={c.id} className="relative overflow-hidden rounded-lg">
              <Img src={c.photos[0].url} w={300} h={300} alt="" placeholder="#262b36" className="aspect-square w-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-2 pt-5 pb-1.5 text-[12px] font-semibold">{c.name}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2.5 font-mono text-[11.5px] text-(--mute)">
        {cafes.length} {cafes.length === 1 ? "cafe" : "cafes"} · open the list →
      </p>
    </Link>
  );
}

function SaveBody({ cafe }: { cafe: Cafe }) {
  const os = openState(cafe);
  return (
    <div className="flex gap-3 rounded-xl border border-(--line) bg-(--s2) p-2.5">
      <Img src={cafe.photos[0].url} w={240} h={180} alt={cafe.photos[0].alt} placeholder="#262b36" className="h-[72px] w-24 shrink-0 rounded-lg object-cover" />
      <div className="min-w-0 flex-1">
        <Link to={to(`cafe/${cafe.id}`)} className="block truncate text-[15px] font-bold hover:text-(--ember)">
          {cafe.name}
        </Link>
        <p className="line-clamp-1 text-[13px] text-(--mute)">{cafe.tagline}</p>
        <p className="mt-1 text-[12.5px] text-(--mute)">
          {cafe.neighborhood} · <span className={os.open ? "text-(--mint)" : ""}>{os.label}</span>
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- actions + comments

function Actions({ activityId, authorId, cafeId, sharePath }: { activityId: string; authorId: string; cafeId?: string; sharePath: string }) {
  const club = useClub();
  const { toast } = useToasts();
  const { meId } = useStore();
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState("");
  const [pop, setPop] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const commentBtn = useRef<HTMLButtonElement>(null);
  const inputId = useId();
  const cheered = club.cheered(activityId);
  const count = club.cheerCount(activityId, authorId);
  const comments = club.comments(activityId);
  const me = getUser(meId)!;

  useEffect(() => {
    if (composing) inputRef.current?.focus();
  }, [composing]);

  const close = () => {
    setComposing(false);
    setDraft("");
    commentBtn.current?.focus();
  };
  const post = () => {
    if (!draft.trim()) return;
    club.addComment(activityId, draft);
    setDraft("");
    toast("comment added · demo, stays in this browser");
  };

  const iconBtn = "inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold transition-[background-color,color,transform] duration-150 hover:bg-(--s3) active:scale-[.94]";

  return (
    <div className="px-2.5 pt-2 pb-2.5 sm:px-3.5">
      <div className="flex items-center gap-0.5 border-t border-(--line) pt-2">
        <button
          type="button"
          aria-pressed={cheered}
          aria-label={`cheers (demo) · ${count}`}
          title="cheers: a demo like, stored in this browser"
          onClick={() => {
            const now = club.toggleCheer(activityId);
            if (now) setPop((p) => p + 1);
          }}
          className={cx(iconBtn, cheered ? "text-(--ember)" : "text-(--mute) hover:text-(--ink)")}
        >
          <Coffee key={`pop-${pop}`} size={18} aria-hidden className={pop ? "c5-pop" : ""} fill={cheered ? "currentColor" : "none"} fillOpacity={0.25} />
          <span>cheers</span>
          <span key={`count-${count}`} className="c5-tick font-mono text-[12px]">
            {count}
          </span>
        </button>
        <button ref={commentBtn} type="button" aria-expanded={composing} onClick={() => (composing ? close() : setComposing(true))} className={cx(iconBtn, composing ? "text-(--peri)" : "text-(--mute) hover:text-(--ink)")}>
          <MessageCircle size={18} aria-hidden />
          <span className="hidden min-[400px]:inline">comment</span>
          {comments.length > 0 && (
            <span key={`comments-${comments.length}`} className="c5-tick font-mono text-[12px]">
              {comments.length}
            </span>
          )}
        </button>
        <div className="ml-auto flex items-center">
          {cafeId && <SaveButton cafeId={cafeId} />}
          <button
            type="button"
            aria-label="share (demo: copies a link)"
            title="share · demo: copies a link"
            onClick={async () => {
              const ok = await copyText(absolute(sharePath));
              toast(ok ? "link copied · demo share" : "couldn't reach the clipboard · demo share", { tone: ok ? "success" : "error" });
            }}
            className="grid h-9 w-9 place-items-center rounded-full text-(--mute) transition-[background-color,color,transform] duration-150 hover:bg-(--s3) hover:text-(--ink) active:scale-90"
          >
            <Share2 size={17} aria-hidden />
          </button>
        </div>
      </div>

      {comments.length > 0 && (
        <ul className="mt-2 space-y-2 px-1.5" aria-label="comments">
          {comments.map((c) => (
            <li key={c.id} className="c5-in group flex items-start gap-2.5">
              <Avatar user={me} size={26} />
              <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md bg-(--s2) px-3 py-2">
                <p className="font-mono text-[11px] text-(--mute)">
                  @{me.handle} · {timeAgo(c.at)} · demo
                </p>
                <p className="text-[14px] break-words">{c.text}</p>
              </div>
              <button type="button" onClick={() => club.removeComment(activityId, c.id)} aria-label="delete your comment" className="mt-1 grid h-8 w-8 place-items-center rounded-full text-(--mute) hover:bg-(--s3) hover:text-(--danger) active:scale-90">
                <Trash size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      {composing && (
        <form
          className="c5-in mt-2 flex items-center gap-2 px-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            post();
          }}
        >
          <Avatar user={me} size={26} />
          <label htmlFor={inputId} className="sr-only">
            add a comment
          </label>
          <input
            ref={inputRef}
            id={inputId}
            value={draft}
            maxLength={280}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
            placeholder="say something nice · demo"
            className="c5-field h-9 flex-1 rounded-full py-0 text-[14px]"
          />
          <button type="submit" disabled={!draft.trim()} className={cx(btn.base, btn.sm, btn.peri)}>
            post
          </button>
        </form>
      )}
    </div>
  );
}

