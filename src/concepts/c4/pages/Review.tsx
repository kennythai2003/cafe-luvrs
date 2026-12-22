import { ArrowLeft, Check, Plus, Trash } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArtCanvas, brokenLatte } from "../../../art";
import { Img } from "../../../components/Img";
import { useCafe } from "../../../hooks/useCafes";
import { DEMO_PHOTO_LIBRARY, REVIEW_LIMITS, VIBE_SUGGESTIONS, useReviewForm } from "../../../hooks/useForms";
import { useCafeReviews } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe, Review } from "../../../types";
import { fieldCls } from "../components/Collections";
import { Dab, DabChip, Dabs } from "../components/Dabs";
import { ConfirmDialog, btn } from "../components/Dialog";
import { C, to } from "../theme";
import NotFound from "./NotFound";

const RATING_COLORS = [C.orange, C.violet, C.gold, C.rose, C.lilac];
const RATING_WORDS = ["", "it was fine", "liked it", "really liked it", "loved it", "a favourite"];

function Label({ htmlFor, children, hint }: { htmlFor?: string; children: React.ReactNode; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="font-paint text-[24px] leading-none font-medium italic">{children}</span>
      {hint && <span className="ml-2 font-manrope text-[12px] text-(--ink-2)">{hint}</span>}
    </label>
  );
}

function Composer({ cafe, existing }: { cafe: Cafe; existing: Review | null }) {
  const f = useReviewForm(cafe.id, existing);
  const { deleteReview, restoreReview } = useStore();
  const { toast } = useToasts();
  const nav = useNavigate();
  const id = useId();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [customVibe, setCustomVibe] = useState("");
  const [libOpen, setLibOpen] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const drinkRef = useRef<HTMLInputElement>(null);

  // the cafe's own photos lead the library, so the likeliest picks are first
  const own = new Set(cafe.photos.map((p) => p.id));
  const library = [...cafe.photos, ...DEMO_PHOTO_LIBRARY.filter((p) => !own.has(p.id))];
  const shown = libOpen ? library : library.slice(0, 12);
  const full = f.draft.photos.length >= REVIEW_LIMITS.photosMax;
  const drinks = cafe.menu.flatMap((s) => s.items.map((i) => i.name));
  const len = f.draft.text.trim().length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = f.submit();
    if (!saved) {
      // move focus to the first thing that needs attention
      if (f.allErrors.text) textRef.current?.focus();
      else if (f.allErrors.favoriteDrink) drinkRef.current?.focus();
      return;
    }
    toast(f.isEdit ? "your note is updated" : `your note on ${cafe.name} is on the wall`);
    nav(to.cafe(cafe.id));
  };

  const addCustom = () => {
    const v = customVibe.trim().toLowerCase();
    if (v && !f.draft.vibes.includes(v)) f.toggleVibe(v);
    setCustomVibe("");
  };

  const extraVibes = f.draft.vibes.filter((v) => !VIBE_SUGGESTIONS.includes(v));

  return (
    <form onSubmit={submit} noValidate className="space-y-14">
      {/* 1. photos first */}
      <section aria-labelledby={`${id}-ph`}>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id={`${id}-ph`} className="font-paint text-[34px] leading-none font-medium italic">
            <span className="mr-2 font-manrope text-[13px] font-bold not-italic tracking-[0.18em] text-(--violet)">i.</span>
            pick your photos
          </h2>
          <p className="font-manrope text-[13px] text-(--ink-2)" aria-live="polite">
            {f.draft.photos.length} of {REVIEW_LIMITS.photosMax} chosen
          </p>
        </div>
        <p className="mt-2 max-w-xl font-manrope text-[13px] text-(--ink-2)">
          demo: choose from a library of sample photos. uploading your own arrives with the backend.
        </p>
        {f.draft.photos.length > 0 && (
          <ol className="mt-4 flex gap-2" aria-label="chosen photos">
            {f.draft.photos.map((p, i) => (
              <li key={p.id} className="relative">
                <Img src={p.url} w={200} h={200} alt={p.alt} className="h-20 w-20 object-cover md:h-24 md:w-24" />
                <span className="absolute top-1 left-1 grid h-5 w-5 place-items-center rounded-full bg-(--ink) font-manrope text-[11px] font-bold text-(--linen)">{i + 1}</span>
                <button type="button" onClick={() => f.togglePhoto(p)} className="absolute -top-2 -right-2 grid h-7 w-7 place-items-center rounded-full bg-(--linen) text-(--ink) shadow hover:bg-(--rose) hover:text-white" aria-label={`remove photo: ${p.alt}`}>
                  ×
                </button>
              </li>
            ))}
          </ol>
        )}
        <ul className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {shown.map((p) => {
            const at = f.draft.photos.findIndex((x) => x.id === p.id);
            const on = at >= 0;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={!on && full}
                  onClick={() => f.togglePhoto(p)}
                  className={`zoom relative block w-full overflow-hidden bg-(--linen-2) outline-offset-2 transition-[opacity,box-shadow] disabled:cursor-not-allowed disabled:opacity-35 ${on ? "ring-4 ring-(--violet)" : "hover:ring-2 hover:ring-(--ink)/30"}`}
                  aria-label={`${on ? "remove" : "add"} photo: ${p.alt}${own.has(p.id) ? " (from this cafe)" : ""}`}
                >
                  <Img src={p.url} w={260} h={260} alt="" className="aspect-square w-full object-cover" />
                  {on && <span className="absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-(--violet) font-manrope text-[12px] font-bold text-white">{at + 1}</span>}
                  {own.has(p.id) && !on && <span className="absolute bottom-1.5 left-1.5 bg-(--linen) px-1.5 font-manrope text-[10px] font-semibold">this cafe</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={() => setLibOpen((o) => !o)} className={`${btn.text} mt-4`} aria-expanded={libOpen}>
          {libOpen ? "show fewer photos" : `show the whole library (${library.length})`}
        </button>
      </section>

      {/* 2. words */}
      <section aria-labelledby={`${id}-w`} className="space-y-8">
        <h2 id={`${id}-w`} className="font-paint text-[34px] leading-none font-medium italic">
          <span className="mr-2 font-manrope text-[13px] font-bold not-italic tracking-[0.18em] text-(--violet)">ii.</span>
          then, a few words
        </h2>
        <div>
          <Label htmlFor={`${id}-t`}>what was it like?</Label>
          <textarea
            ref={textRef}
            id={`${id}-t`}
            value={f.draft.text}
            onChange={(e) => f.set("text", e.target.value)}
            rows={5}
            maxLength={REVIEW_LIMITS.textMax + 50}
            placeholder="the cup, the light, the chair you picked, the song that was playing…"
            aria-invalid={Boolean(f.errors.text)}
            aria-describedby={`${id}-tc ${f.errors.text ? `${id}-te` : ""}`}
            className={`${fieldCls} mt-3 h-auto py-3 leading-relaxed`}
          />
          <div className="mt-1 flex justify-between gap-3 font-manrope text-[12px]">
            <span id={`${id}-te`} className="text-(--rose)">
              {f.errors.text}
            </span>
            <span id={`${id}-tc`} className={len > REVIEW_LIMITS.textMax ? "text-(--rose)" : "text-(--ink-2)"}>
              {len} / {REVIEW_LIMITS.textMax}
            </span>
          </div>
        </div>
        <div>
          <Label htmlFor={`${id}-d`}>your favourite drink</Label>
          <input
            ref={drinkRef}
            id={`${id}-d`}
            value={f.draft.favoriteDrink}
            onChange={(e) => f.set("favoriteDrink", e.target.value)}
            list={`${id}-dl`}
            placeholder={drinks[0] ? `e.g. ${drinks[0]}` : "e.g. cortado"}
            aria-invalid={Boolean(f.errors.favoriteDrink)}
            aria-describedby={f.errors.favoriteDrink ? `${id}-de` : undefined}
            className={`${fieldCls} mt-3`}
          />
          <datalist id={`${id}-dl`}>
            {drinks.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
          {f.errors.favoriteDrink && (
            <p id={`${id}-de`} className="mt-1 font-manrope text-[12px] text-(--rose)">
              {f.errors.favoriteDrink}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {drinks.slice(0, 5).map((d) => (
              <DabChip key={d} label={d} size="sm" pressed={f.draft.favoriteDrink === d} onClick={() => f.set("favoriteDrink", d)} />
            ))}
          </div>
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <Label htmlFor={`${id}-a`} hint="optional">
              the atmosphere
            </Label>
            <input id={`${id}-a`} value={f.draft.atmosphereNote} onChange={(e) => f.set("atmosphereNote", e.target.value)} maxLength={140} placeholder="warm lamps, quiet, rain on the glass" className={`${fieldCls} mt-3`} />
          </div>
          <div>
            <Label htmlFor={`${id}-r`} hint="optional">
              what you would recommend
            </Label>
            <input id={`${id}-r`} value={f.draft.recommendation} onChange={(e) => f.set("recommendation", e.target.value)} maxLength={140} placeholder="order this, sit there, go when…" className={`${fieldCls} mt-3`} />
          </div>
        </div>
        <fieldset>
          <legend>
            <span className="font-paint text-[24px] leading-none font-medium italic">vibes</span>
            <span className="ml-2 font-manrope text-[12px] text-(--ink-2)">up to 5 · {f.draft.vibes.length} chosen</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {[...VIBE_SUGGESTIONS, ...extraVibes].map((v) => {
              const on = f.draft.vibes.includes(v);
              return <DabChip key={v} label={v} pressed={on} disabled={!on && f.draft.vibes.length >= 5} onClick={() => f.toggleVibe(v)} />;
            })}
          </div>
          <div className="mt-3 flex max-w-sm gap-2">
            <label htmlFor={`${id}-cv`} className="sr-only">
              add your own vibe
            </label>
            <input
              id={`${id}-cv`}
              value={customVibe}
              onChange={(e) => setCustomVibe(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustom();
                }
              }}
              maxLength={24}
              placeholder="your own word"
              className={`${fieldCls} h-9 text-[14px]`}
            />
            <button type="button" onClick={addCustom} disabled={!customVibe.trim() || f.draft.vibes.length >= 5} className={`${btn.ghost} h-9 shrink-0 px-3 text-[13px]`}>
              <Plus size={14} aria-hidden /> add
            </button>
          </div>
        </fieldset>
        <fieldset>
          <legend>
            <span className="font-paint text-[24px] leading-none font-medium italic">a rating</span>
            <span className="ml-2 font-manrope text-[12px] text-(--ink-2)">optional. the photos and words matter more.</span>
          </legend>
          <div className="mt-3 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="rating, optional">
            {[1, 2, 3, 4, 5].map((n) => {
              const on = f.draft.rating === n;
              return (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={`${n} of 5, ${RATING_WORDS[n]}`}
                  onClick={() => f.set("rating", on ? undefined : (n as Review["rating"]))}
                  className={`grid h-11 w-11 place-items-center rounded-full border transition-colors ${on ? "border-(--ink) bg-(--ink)" : "border-(--ink)/20 hover:border-(--ink)/50 hover:bg-(--linen-2)"}`}
                >
                  <span className="flex gap-px" aria-hidden>
                    {Array.from({ length: n }, (_, i) => (
                      <svg key={i} width={n > 3 ? 5 : 7} height={14} viewBox="0 0 6 14">
                        <line x1={3} y1={2.5} x2={3} y2={11.5} stroke={(f.draft.rating ?? 0) >= n || on ? RATING_COLORS[i] : "rgba(36,33,58,.4)"} strokeWidth={4} strokeLinecap="round" />
                      </svg>
                    ))}
                  </span>
                </button>
              );
            })}
            <button type="button" onClick={() => f.set("rating", undefined)} aria-pressed={!f.draft.rating} className={`${btn.text} ml-2`}>
              {f.draft.rating ? "clear rating" : "no rating"}
            </button>
            {f.draft.rating && <span className="font-paint text-[18px] italic text-(--violet)">{RATING_WORDS[f.draft.rating]}</span>}
          </div>
        </fieldset>
      </section>

      <div className="sticky bottom-16 z-30 -mx-4 flex flex-wrap items-center gap-2 border-t border-(--ink)/10 bg-(--linen) px-4 py-3 md:bottom-0 md:mx-0 md:px-0">
        <button type="submit" className={btn.primary}>
          <Check size={16} aria-hidden /> {f.isEdit ? "save changes" : "hang my note"}
        </button>
        <button type="button" className={btn.ghost} onClick={() => (f.dirty ? setConfirmLeave(true) : nav(to.cafe(cafe.id)))}>
          cancel
        </button>
        {f.isEdit && (
          <button type="button" onClick={() => setConfirmDelete(true)} className="ml-auto inline-flex h-11 items-center gap-2 rounded-full px-4 font-manrope text-[14px] font-semibold text-(--rose) hover:bg-(--rose)/10 active:bg-(--rose)/15">
            <Trash size={16} aria-hidden /> delete note
          </button>
        )}
        {Object.keys(f.errors).length > 0 && (
          <p className="w-full font-manrope text-[12px] text-(--rose)" role="alert">
            a couple of things need a look before this can hang.
          </p>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="take your note down?"
        body={`your note on ${cafe.name}, with its photos, will be removed. you can undo it for a few seconds.`}
        confirmLabel="delete note"
        onConfirm={() => {
          const snap = existing;
          if (snap) deleteReview(snap.id);
          setConfirmDelete(false);
          toast("your note was taken down", { tone: "info", ms: 5000, action: snap ? { label: "undo", onClick: () => restoreReview(snap) } : undefined });
          nav(to.cafe(cafe.id));
        }}
      />
      <ConfirmDialog
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        title="leave without saving?"
        body="the photos and words you've picked so far will be lost."
        confirmLabel="discard"
        onConfirm={() => {
          setConfirmLeave(false);
          nav(to.cafe(cafe.id));
        }}
      />
    </form>
  );
}

export default function ReviewPage() {
  const { cafeId } = useParams();
  const { cafe, loading, notFound } = useCafe(cafeId);
  const { mine } = useCafeReviews(cafe?.id);

  if (loading)
    return (
      <div className="mx-auto max-w-[1200px] px-4 pt-24 md:px-8" aria-busy="true">
        <div className="skeleton h-12 w-2/3 rounded" />
        <div className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="skeleton aspect-square" />
          ))}
        </div>
      </div>
    );
  if (notFound || !cafe) return <NotFound what="cafe" />;

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-20 md:px-8 md:pt-24">
      <Link to={to.cafe(cafe.id)} className={btn.text}>
        <ArrowLeft size={14} aria-hidden /> back to {cafe.name}
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
        <div>
          <header className="mb-12">
            <p className="flex items-center gap-2 font-manrope text-[12px] font-semibold tracking-[0.18em] text-(--violet)">
              <Dabs set="dusk" count={3} size={26} /> {mine ? "edit your note" : "a new note"}
            </p>
            <h1 className="mt-2 font-paint text-[44px] leading-[0.95] font-medium italic md:text-[64px]">
              {mine ? "retouch your note on" : "a note on"} {cafe.name}
            </h1>
            <p className="mt-3 max-w-lg font-manrope text-[15px] text-(--ink-2)">photos first, words second. no one needs a score, but you can leave one.</p>
          </header>
          {/* keyed so switching cafes resets the draft */}
          <Composer key={`${cafe.id}-${mine?.id ?? "new"}`} cafe={cafe} existing={mine} />
        </div>
        <aside className="hidden lg:block" aria-label="painting">
          <div className="sticky top-24">
            <div className="bg-[#2d2a45] p-2.5">
              <ArtCanvas piece={brokenLatte} animate label="a broken-colour painting of a latte from above" />
            </div>
            <p className="mt-3 font-manrope text-[12px] text-(--ink-2)">
              <span className="font-paint text-[17px] text-(--ink) italic">a latte, from above</span>
              <br />
              oil on linen, painted in code by anidoodle
            </p>
            <p className="mt-6 flex items-start gap-2 font-paint text-[18px] leading-snug italic text-(--ink-2)">
              <Dab color={C.gold} className="mt-2" />
              the best notes say what you'd tell a friend at the door.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
