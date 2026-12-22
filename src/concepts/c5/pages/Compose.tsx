import { ArrowLeft, Check, Globe, ImagePlus, Plus, Search as SearchIcon, Star, Trash, X } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { DEMO_PHOTO_LIBRARY, REVIEW_LIMITS, VIBE_SUGGESTIONS, useReviewForm } from "../../../hooks/useForms";
import { CAFES, getCafe, getUser, useCafeReviews } from "../../../hooks/useSelectors";
import { EMPTY_FILTERS, searchCafes } from "../../../lib/search";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe, Photo, Review } from "../../../types";
import { Avatar, AvatarStack, Chip, ConfirmDialog, Dialog, EmptyState, Field } from "../components/ui";
import { useFriendCafeHeat } from "../local";
import { btn, cx, goBack, to } from "../theme";

// ---------------------------------------------------------------- step 1 (global post button): pick a cafe

export function PostPicker() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const heat = useFriendCafeHeat();
  const { state, meId } = useStore();
  const inputId = useId();
  const reviewed = new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId));
  const results = useMemo(() => {
    const found = searchCafes(CAFES, { q, filters: EMPTY_FILTERS });
    if (q.trim()) return found;
    // no query yet: lead with places your club is talking about
    const rank = new Map(heat.map((h, i) => [h.cafeId, i]));
    return [...found].sort((a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99));
  }, [q, heat]);

  return (
    <div className="mx-auto w-full max-w-[620px]">
      <ComposerTop title="post a visit" onCancel={() => goBack(navigate, to())} />
      <p className="mb-4 text-[14.5px] text-(--mute)">first, where were you?</p>
      <div className="relative">
        <label htmlFor={inputId} className="sr-only">
          search for the cafe
        </label>
        <SearchIcon size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-(--mute)" />
        <input id={inputId} type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="search cafes or neighborhoods" className="c5-field h-12 rounded-2xl bg-(--s1) pl-11 text-[16px]" />
      </div>
      <p className="mt-5 mb-2 font-mono text-[11.5px] text-(--mute)">{q.trim() ? `${results.length} matches` : "your club's spots first"}</p>
      {results.length ? (
        <ul className="space-y-1.5">
          {results.map((c) => {
            const lovers = heat.find((h) => h.cafeId === c.id)?.lovers.map((id) => getUser(id)!).filter(Boolean) ?? [];
            return (
              <li key={c.id}>
                <button type="button" onClick={() => navigate(to(`cafe/${c.id}/review`))} className="flex w-full items-center gap-3 rounded-2xl border border-(--line) bg-(--s1) p-2.5 text-left transition-[border-color,background-color,transform] duration-150 hover:border-(--line-2) hover:bg-(--s2) active:scale-[.99]">
                  <Img src={c.photos[0].url} w={120} h={120} alt="" placeholder="#1e222b" className="h-12 w-12 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{c.name}</span>
                    <span className="block truncate text-[12.5px] text-(--mute)">
                      {c.neighborhood} · {c.city}
                    </span>
                  </span>
                  {lovers.length > 0 && <AvatarStack users={lovers} size={22} max={3} />}
                  {reviewed.has(c.id) && <span className="rounded-full bg-(--s3) px-2 py-0.5 text-[11.5px] font-semibold text-(--ember)">edit yours</span>}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={<SearchIcon size={22} />} title="no cafe by that name" body="the demo club knows 12 cafes in new york, los angeles and san francisco. try a neighborhood." />
      )}
    </div>
  );
}

function ComposerTop({ title, onCancel, action }: { title: string; onCancel: () => void; action?: React.ReactNode }) {
  return (
    <div className="sticky top-14 z-30 -mx-4 mb-4 flex items-center gap-2 border-b border-(--line) bg-[rgb(15_17_21/.94)] px-4 py-2.5 backdrop-blur-md md:top-0 md:mx-0 md:rounded-b-2xl md:px-0">
      <button type="button" onClick={onCancel} className={cx(btn.base, btn.sm, "text-(--mute) hover:bg-(--s2) hover:text-(--ink)")}>
        <ArrowLeft size={16} aria-hidden /> cancel
      </button>
      <h1 className="flex-1 text-center text-[16px] font-bold">{title}</h1>
      <div className="min-w-[74px] text-right">{action}</div>
    </div>
  );
}

// ---------------------------------------------------------------- step 2: the composer

export default function Compose() {
  const { cafeId } = useParams();
  const cafe = cafeId ? getCafe(cafeId) : undefined;
  const { mine } = useCafeReviews(cafe?.id);
  if (!cafe)
    return (
      <div className="mx-auto max-w-[620px]">
        <EmptyState icon={<SearchIcon size={22} />} title="we couldn't find that cafe" body="pick another place to post about." action={<Link to={to("post")} className={cx(btn.base, btn.md, btn.primary)}>choose a cafe</Link>} />
      </div>
    );
  // remount when switching cafe or after deleting, so the draft starts from the right review
  return <Composer key={`${cafe.id}-${mine?.id ?? "new"}`} cafe={cafe} existing={mine} />;
}

function Composer({ cafe, existing }: { cafe: Cafe; existing: Review | null }) {
  const form = useReviewForm(cafe.id, existing);
  const { draft, set, errors } = form;
  const { meId, deleteReview, restoreReview } = useStore();
  const { toast } = useToasts();
  const navigate = useNavigate();
  const me = getUser(meId)!;
  const [library, setLibrary] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [customVibe, setCustomVibe] = useState("");
  const textRef = useRef<HTMLTextAreaElement>(null);
  const drinkRef = useRef<HTMLInputElement>(null);
  const ids = { drink: useId(), text: useId(), room: useId(), tip: useId(), vibe: useId() };

  const drinkIdeas = useMemo(() => {
    const items = cafe.menu.flatMap((s) => s.items).filter((i) => !/bun|cake|croissant|cookie|bag|12oz|toast|bread|loaf|scone/.test(i.name));
    return [...items.filter((i) => i.signature), ...items.filter((i) => !i.signature)].slice(0, 6).map((i) => i.name);
  }, [cafe]);
  const vibeIdeas = Array.from(new Set([...VIBE_SUGGESTIONS, ...draft.vibes]));
  const textLen = draft.text.trim().length;

  const submit = () => {
    const r = form.submit();
    if (!r) {
      if (form.allErrors.favoriteDrink) drinkRef.current?.focus();
      else textRef.current?.focus();
      toast("almost there: check the highlighted fields", { tone: "error" });
      return;
    }
    toast(form.isEdit ? "your visit is updated" : `posted to your club · ${cafe.name}`, { tone: "success" });
    navigate(to(), { state: { highlight: `a-${r.id}` } });
  };
  const leave = () => goBack(navigate, to(`cafe/${cafe.id}`));
  const cancel = () => (form.dirty ? setConfirmDiscard(true) : leave());

  return (
    <div className="mx-auto w-full max-w-[620px]">
      <ComposerTop
        title={form.isEdit ? "edit your visit" : "post a visit"}
        onCancel={cancel}
        action={
          <button type="button" onClick={submit} className={cx(btn.base, btn.sm, btn.primary)}>
            {form.isEdit ? "save" : "post"}
          </button>
        }
      />

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="space-y-6"
      >
        {/* who + where */}
        <div className="flex items-center gap-3 rounded-2xl border border-(--line) bg-(--s1) p-3">
          <Avatar user={me} size={42} />
          <div className="min-w-0 flex-1">
            <p className="text-[14.5px]">
              <span className="font-bold">you</span> <span className="text-(--mute)">at</span> <span className="font-bold text-(--ember)">{cafe.name}</span>
            </p>
            <p className="font-mono text-[11.5px] text-(--mute)">
              {cafe.neighborhood} · {cafe.city}
            </p>
          </div>
          <Img src={cafe.photos[0].url} w={120} h={120} alt="" placeholder="#1e222b" className="h-11 w-11 rounded-lg object-cover" />
          {!form.isEdit && (
            <Link to={to("post")} className={cx(btn.base, btn.sm, btn.ghost)}>
              change
            </Link>
          )}
        </div>

        <Field label="favourite drink" htmlFor={ids.drink} error={errors.favoriteDrink} hint="the thing you'd tell a friend to order">
          <input
            ref={drinkRef}
            id={ids.drink}
            value={draft.favoriteDrink}
            maxLength={60}
            onChange={(e) => set("favoriteDrink", e.target.value)}
            aria-invalid={Boolean(errors.favoriteDrink)}
            aria-describedby={errors.favoriteDrink ? `${ids.drink}-err` : `${ids.drink}-hint`}
            placeholder="e.g. oat cortado"
            className="c5-field"
          />
        </Field>
        <div className="-mt-3 flex flex-wrap gap-1.5" role="group" aria-label="drinks on the menu">
          {drinkIdeas.map((d) => (
            <Chip key={d} pressed={draft.favoriteDrink.toLowerCase() === d} onClick={() => set("favoriteDrink", d)} tone="ember" className="h-7 text-[12.5px]">
              {d}
            </Chip>
          ))}
        </div>

        <Field label="how was it?" htmlFor={ids.text} error={errors.text} counter={`${textLen}/${REVIEW_LIMITS.textMax}`} hint={`at least ${REVIEW_LIMITS.textMin} characters`}>
          <textarea
            ref={textRef}
            id={ids.text}
            value={draft.text}
            rows={5}
            maxLength={REVIEW_LIMITS.textMax}
            onChange={(e) => set("text", e.target.value)}
            aria-invalid={Boolean(errors.text)}
            aria-describedby={errors.text ? `${ids.text}-err` : `${ids.text}-hint`}
            placeholder="what did it taste like? who were you with? would you go back?"
            className="c5-field resize-y leading-relaxed"
          />
        </Field>

        {/* photos from the demo library */}
        <section aria-labelledby="c5-photos">
          <div className="mb-1.5 flex items-baseline justify-between">
            <h2 id="c5-photos" className="text-[13.5px] font-semibold">
              photos <span className="font-normal text-(--mute)">· optional</span>
            </h2>
            <span className="font-mono text-[11px] text-(--mute)">
              {draft.photos.length}/{REVIEW_LIMITS.photosMax}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {draft.photos.map((p) => (
              <div key={p.id} className="group relative">
                <Img src={p.url} w={200} h={200} alt={p.alt} placeholder="#1e222b" className="h-20 w-20 rounded-xl object-cover" />
                <button type="button" onClick={() => form.togglePhoto(p)} aria-label={`remove photo: ${p.alt}`} className="absolute -top-1.5 -right-1.5 grid h-6 w-6 place-items-center rounded-full border border-(--line-2) bg-(--s2) text-(--ink) hover:bg-(--danger) hover:text-(--bg) active:scale-90">
                  <X size={13} aria-hidden />
                </button>
              </div>
            ))}
            {draft.photos.length < REVIEW_LIMITS.photosMax && (
              <button type="button" onClick={() => setLibrary(true)} className="grid h-20 w-20 place-items-center rounded-xl border border-dashed border-(--line-2) text-(--mute) transition-colors duration-150 hover:border-(--ember) hover:text-(--ember) active:scale-95">
                <span className="flex flex-col items-center gap-1 text-[11.5px] font-semibold">
                  <ImagePlus size={20} aria-hidden /> add
                </span>
              </button>
            )}
          </div>
          <p className="mt-1.5 text-[12.5px] text-(--mute)">demo: pick from a photo library. real uploads arrive with the backend.</p>
        </section>

        {/* vibes */}
        <section aria-labelledby="c5-vibes">
          <div className="mb-1.5 flex items-baseline justify-between">
            <h2 id="c5-vibes" className="text-[13.5px] font-semibold">
              vibes <span className="font-normal text-(--mute)">· up to 5</span>
            </h2>
            <span className="font-mono text-[11px] text-(--mute)">{draft.vibes.length}/5</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {vibeIdeas.map((v) => (
              <Chip key={v} pressed={draft.vibes.includes(v)} onClick={() => form.toggleVibe(v)} tone="peri" className="h-7 text-[12.5px]">
                #{v}
              </Chip>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <label htmlFor={ids.vibe} className="sr-only">
              add your own vibe
            </label>
            <input
              id={ids.vibe}
              value={customVibe}
              maxLength={24}
              onChange={(e) => setCustomVibe(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (customVibe.trim() && !draft.vibes.includes(customVibe.trim().toLowerCase())) form.toggleVibe(customVibe.trim().toLowerCase());
                  setCustomVibe("");
                }
              }}
              placeholder="your own vibe…"
              className="c5-field h-9 max-w-[220px] rounded-full py-0 text-[13.5px]"
            />
            <button
              type="button"
              disabled={!customVibe.trim() || draft.vibes.length >= 5}
              onClick={() => {
                const v = customVibe.trim().toLowerCase();
                if (v && !draft.vibes.includes(v)) form.toggleVibe(v);
                setCustomVibe("");
              }}
              className={cx(btn.base, btn.sm, btn.soft)}
            >
              <Plus size={14} aria-hidden /> add
            </button>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="the room" htmlFor={ids.room} hint="light, noise, seats · optional">
            <input id={ids.room} value={draft.atmosphereNote} maxLength={120} onChange={(e) => set("atmosphereNote", e.target.value)} placeholder="sunny window seats, quiet music" className="c5-field" aria-describedby={`${ids.room}-hint`} />
          </Field>
          <Field label="your tip" htmlFor={ids.tip} hint="order this, sit here, go when · optional">
            <input id={ids.tip} value={draft.recommendation} maxLength={120} onChange={(e) => set("recommendation", e.target.value)} placeholder="go before 10 for the light" className="c5-field" aria-describedby={`${ids.tip}-hint`} />
          </Field>
        </div>

        {/* optional rating, deliberately low-key */}
        <fieldset>
          <legend className="mb-1.5 text-[13.5px] font-semibold">
            rating <span className="font-normal text-(--mute)">· optional, the club cares more about the story</span>
          </legend>
          <div className="flex flex-wrap items-center gap-1.5">
            {([1, 2, 3, 4, 5] as const).map((n) => {
              const on = (draft.rating ?? 0) >= n;
              return (
                <button key={n} type="button" aria-pressed={draft.rating === n} aria-label={`${n} out of 5`} onClick={() => set("rating", draft.rating === n ? undefined : n)} className={cx("grid h-10 w-10 place-items-center rounded-xl border transition-[transform,border-color,color] duration-150 active:scale-90", on ? "border-(--ember) text-(--ember)" : "border-(--line) text-(--mute) hover:border-(--line-2) hover:text-(--ink)")}>
                  <Star size={18} aria-hidden fill={on ? "currentColor" : "none"} />
                </button>
              );
            })}
            <button type="button" aria-pressed={!draft.rating} onClick={() => set("rating", undefined)} className={cx(btn.base, btn.sm, !draft.rating ? btn.soft : btn.ghost)}>
              {!draft.rating && <Check size={14} aria-hidden />} no rating
            </button>
          </div>
        </fieldset>

        <p className="flex items-center gap-2 rounded-xl bg-(--s1) px-3 py-2.5 text-[13px] text-(--mute)">
          <Globe size={15} aria-hidden className="text-(--peri)" /> visible to your club · demo, saved in this browser
        </p>

        <div className="flex flex-wrap items-center gap-2 border-t border-(--line) pt-5">
          <button type="submit" className={cx(btn.base, btn.lg, btn.primary)}>
            {form.isEdit ? "save changes" : "post to your club"}
          </button>
          <button type="button" onClick={cancel} className={cx(btn.base, btn.lg, btn.ghost)}>
            cancel
          </button>
          {form.isEdit && (
            <button type="button" onClick={() => setConfirmDelete(true)} className={cx(btn.base, btn.lg, btn.danger, "sm:ml-auto")}>
              <Trash size={16} aria-hidden /> delete visit
            </button>
          )}
        </div>
      </form>

      <PhotoLibrary open={library} onClose={() => setLibrary(false)} cafe={cafe} selected={draft.photos} onToggle={form.togglePhoto} />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="delete this visit?"
        body={`your post about ${cafe.name} disappears from the feed and the cafe page. you'll get a few seconds to undo.`}
        confirmLabel="delete visit"
        onConfirm={() => {
          if (!existing) return;
          const removed = existing;
          deleteReview(removed.id);
          toast("visit deleted", { tone: "info", ms: 5000, action: { label: "undo", onClick: () => restoreReview(removed) } });
          navigate(to(`cafe/${cafe.id}`));
        }}
      />
      <ConfirmDialog open={confirmDiscard} onClose={() => setConfirmDiscard(false)} title="discard your changes?" body="what you've written so far won't be saved." confirmLabel="discard" onConfirm={leave} />
    </div>
  );
}

function PhotoLibrary({ open, onClose, cafe, selected, onToggle }: { open: boolean; onClose: () => void; cafe: Cafe; selected: Photo[]; onToggle: (p: Photo) => void }) {
  // this cafe's photos first, then the rest of the demo library
  const photos = useMemo(() => {
    const own = new Set(cafe.photos.map((p) => p.id));
    return [...cafe.photos, ...DEMO_PHOTO_LIBRARY.filter((p) => !own.has(p.id))];
  }, [cafe]);
  const full = selected.length >= REVIEW_LIMITS.photosMax;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="demo photo library"
      wide
      footer={
        <>
          <span className="mr-auto self-center font-mono text-[12px] text-(--mute)">
            {selected.length}/{REVIEW_LIMITS.photosMax} picked
          </span>
          <button type="button" onClick={onClose} className={cx(btn.base, btn.md, btn.primary)}>
            done
          </button>
        </>
      }
    >
      <p className="mb-3 text-[13px] text-(--mute)">uploads arrive with the backend. for now, pick up to {REVIEW_LIMITS.photosMax} from this library; {cafe.name}'s photos come first.</p>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {photos.map((p) => {
          const on = selected.some((s) => s.id === p.id);
          return (
            <li key={p.id}>
              <button type="button" aria-pressed={on} disabled={!on && full} onClick={() => onToggle(p)} aria-label={p.alt} className={cx("relative block w-full overflow-hidden rounded-xl border-2 transition-[border-color,opacity,transform] duration-150 active:scale-95 disabled:opacity-35", on ? "border-(--ember)" : "border-transparent hover:border-(--line-2)")}>
                <Img src={p.url} w={240} h={240} alt="" placeholder="#1e222b" className="aspect-square w-full object-cover" />
                {on && (
                  <span className="absolute top-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-full bg-(--ember) text-(--ember-ink)">
                    <Check size={14} aria-hidden />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
