// share a visit: a full-screen modal composer. step one is a photo picker from the demo library
// (numbered picks, up to four), step two the words, a favourite drink, vibes and an optional dab
// rating. editing your visit adds delete (confirm sheet + undo).
import { ArrowLeft, Check, Plus, Trash, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ActionBar, AppBar, Screen, Segmented, useBack, useHideTabBar } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { useCafe } from "../../../../hooks/useCafes";
import { DEMO_PHOTO_LIBRARY, REVIEW_LIMITS, VIBE_SUGGESTIONS, useReviewForm } from "../../../../hooks/useForms";
import { useCafeReviews } from "../../../../hooks/useSelectors";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import type { Cafe, Review } from "../../../../types";
import { DabChip, Dabs } from "../../components/Dabs";
import { C, to } from "../../theme";
import { field } from "../CollectionSheets";
import { ConfirmSheet, cx, pb } from "../ui";
import NotFoundScreen from "./NotFound";

type Step = "photos" | "words";
const RATING_COLORS = [C.orange, C.violet, C.gold, C.rose, C.lilac];
const RATING_WORDS = ["", "it was fine", "liked it", "really liked it", "loved it", "a favourite"];

function Label({ htmlFor, children, hint }: { htmlFor?: string; children: React.ReactNode; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="font-paint text-[23px] leading-none font-semibold italic">{children}</span>
      {hint && <span className="ml-2 text-[12px] text-(--ink-2)">{hint}</span>}
    </label>
  );
}

function Composer({ cafe, existing }: { cafe: Cafe; existing: Review | null }) {
  const f = useReviewForm(cafe.id, existing);
  const { deleteReview, restoreReview } = useStore();
  const { toast } = useToasts();
  const nav = useNavigate();
  const { state } = useLocation();
  const back = useBack(to.cafe(cafe.id));
  const id = useId();
  const [step, setStep] = useState<Step>(existing ? "words" : "photos");
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [customVibe, setCustomVibe] = useState("");
  const textRef = useRef<HTMLTextAreaElement>(null);
  const drinkRef = useRef<HTMLInputElement>(null);

  // the cafe's own photos lead the library, so the likeliest picks come first
  const own = new Set(cafe.photos.map((p) => p.id));
  const library = [...cafe.photos, ...DEMO_PHOTO_LIBRARY.filter((p) => !own.has(p.id))];
  const full = f.draft.photos.length >= REVIEW_LIMITS.photosMax;
  const drinks = Array.from(new Set(cafe.menu.flatMap((s) => s.items.map((i) => i.name))));
  const len = f.draft.text.trim().length;
  const extraVibes = f.draft.vibes.filter((v) => !VIBE_SUGGESTIONS.includes(v));

  // after sharing: back to the cafe we came from, or replace the composer with the cafe
  const leave = () => {
    if ((state as { fromCafe?: boolean } | null)?.fromCafe) nav(-1);
    else nav(to.cafe(cafe.id), { replace: true });
  };
  const cancel = () => (f.dirty ? setConfirmLeave(true) : back());
  const goStep = (s: Step) => {
    setStep(s);
    window.scrollTo({ top: 0 });
  };

  const submit = () => {
    const saved = f.submit();
    if (!saved) {
      if (step !== "words") setStep("words");
      // move focus to the first thing that needs attention once step two is on screen
      requestAnimationFrame(() => {
        if (f.allErrors.text) textRef.current?.focus();
        else if (f.allErrors.favoriteDrink) drinkRef.current?.focus();
      });
      return;
    }
    toast(f.isEdit ? "your visit is updated" : `your visit to ${cafe.name} is on the wall`);
    leave();
  };

  const addCustom = () => {
    const v = customVibe.trim().toLowerCase();
    if (v && !f.draft.vibes.includes(v)) f.toggleVibe(v);
    setCustomVibe("");
  };

  const errorCount = Object.keys(f.errors).length;

  return (
    <>
      <AppBar
        title={f.isEdit ? "edit your visit" : "share a visit"}
        leading={
          <button type="button" onClick={cancel} className={pb.bar}>
            cancel
          </button>
        }
        actions={
          step === "photos" ? (
            <button type="button" onClick={() => goStep("words")} className={`${pb.bar} text-(--violet)`}>
              next
            </button>
          ) : (
            <button type="button" onClick={submit} className={`${pb.bar} text-(--violet)`}>
              {f.isEdit ? "save" : "share"}
            </button>
          )
        }
      />
      <div className="p-sticky px-4 pt-1 pb-2.5">
        <Segmented
          label="composer steps"
          value={step}
          onChange={goStep}
          options={[
            { value: "photos", label: `1 · photos${f.draft.photos.length ? ` (${f.draft.photos.length})` : ""}` },
            { value: "words", label: "2 · a few words" },
          ]}
        />
      </div>

      <div className="flex items-center gap-3 px-5 pt-2">
        <Img src={cafe.photos[0].url} w={88} h={88} alt="" className="h-11 w-11 rounded-[3px] object-cover" />
        <p className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold tracking-[0.16em] text-(--violet)">{f.isEdit ? "retouching your visit to" : "a visit to"}</span>
          <span className="block truncate font-paint text-[22px] leading-tight font-semibold italic">{cafe.name}</span>
        </p>
      </div>

      {step === "photos" ? (
        <section aria-labelledby={`${id}-ph`} className="mt-5">
          <div className="px-5">
            <h2 id={`${id}-ph`} className="font-paint text-[30px] leading-none font-medium italic">
              photos first
            </h2>
            <p className="mt-1.5 text-[13px] text-(--ink-2)" aria-live="polite">
              pick up to {REVIEW_LIMITS.photosMax} · {f.draft.photos.length} chosen
            </p>
            <p className="mt-2 rounded-xl bg-(--linen-2) px-3 py-2.5 text-[12.5px] leading-snug text-(--ink-2)">
              demo: choose from a library of sample photos. uploading your own comes with the backend.
            </p>
          </div>
          {f.draft.photos.length > 0 && (
            <ol className="app-shelf mt-4 gap-2.5!" aria-label="chosen photos">
              {f.draft.photos.map((p, i) => (
                <li key={p.id} className="relative pt-1.5 pr-1.5">
                  <Img src={p.url} w={180} h={180} alt={p.alt} className="h-[76px] w-[76px] rounded-[3px] object-cover" />
                  <span className="absolute bottom-1 left-1 grid h-5 w-5 place-items-center rounded-full bg-(--ink) text-[11px] font-bold text-(--linen)">{i + 1}</span>
                  <button type="button" onClick={() => f.togglePhoto(p)} className="absolute -top-2 -right-2 grid h-11 w-11 place-items-center" aria-label={`remove photo ${i + 1}: ${p.alt}`}>
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-(--linen) text-(--ink) shadow">
                      <X size={13} aria-hidden />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          <ul className="mt-4 grid grid-cols-3 gap-0.5">
            {library.map((p) => {
              const at = f.draft.photos.findIndex((x) => x.id === p.id);
              const on = at >= 0;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={!on && full}
                    onClick={() => f.togglePhoto(p)}
                    className="p-press relative block w-full overflow-hidden bg-(--linen-2) disabled:opacity-35"
                    aria-label={`${on ? `photo ${at + 1}, remove` : "add photo"}: ${p.alt}${own.has(p.id) ? " (from this cafe)" : ""}`}
                  >
                    <Img src={p.url} w={260} h={260} alt="" className={cx("aspect-square w-full object-cover transition-[transform,opacity] duration-500", on && "scale-[0.94] opacity-90")} />
                    <span className={cx("absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full border-2 text-[12px] font-bold transition-colors duration-300", on ? "border-(--violet) bg-(--violet) text-white" : "border-white/90 bg-black/15")} aria-hidden>
                      {on ? at + 1 : ""}
                    </span>
                    {own.has(p.id) && <span className="absolute bottom-1.5 left-1.5 bg-(--linen) px-1.5 text-[10px] font-semibold">this cafe</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <ActionBar>
            <button type="button" onClick={() => goStep("words")} className={`${pb.primary} w-full`}>
              {f.draft.photos.length ? `next: a few words` : "skip photos: a few words"}
            </button>
          </ActionBar>
        </section>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="mt-6 space-y-8 px-5"
          aria-labelledby={`${id}-w`}
        >
          <h2 id={`${id}-w`} className="sr-only">
            a few words
          </h2>
          {f.draft.photos.length > 0 && (
            <button type="button" onClick={() => goStep("photos")} className="p-press flex items-center gap-1.5" aria-label={`${f.draft.photos.length} photos chosen, change photos`}>
              {f.draft.photos.map((p) => (
                <Img key={p.id} src={p.url} w={100} h={100} alt="" className="h-12 w-12 rounded-[3px] object-cover" />
              ))}
              <span className="ml-1 text-[13px] font-semibold text-(--violet)">change</span>
            </button>
          )}
          <div>
            <Label htmlFor={`${id}-t`}>what was it like?</Label>
            <textarea
              ref={textRef}
              id={`${id}-t`}
              value={f.draft.text}
              onChange={(e) => f.set("text", e.target.value)}
              rows={5}
              enterKeyHint="enter"
              maxLength={REVIEW_LIMITS.textMax + 50}
              placeholder="the cup, the light, the chair you picked, the song that was playing…"
              aria-invalid={Boolean(f.errors.text)}
              aria-describedby={`${id}-tc ${f.errors.text ? `${id}-te` : ""}`}
              className={`${field} mt-3 h-auto py-3 leading-relaxed`}
            />
            <div className="mt-1 flex justify-between gap-3 text-[12px]">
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
              enterKeyHint="next"
              autoComplete="off"
              placeholder={drinks[0] ? `e.g. ${drinks[0]}` : "e.g. cortado"}
              aria-invalid={Boolean(f.errors.favoriteDrink)}
              aria-describedby={f.errors.favoriteDrink ? `${id}-de` : undefined}
              className={`${field} mt-3`}
            />
            {f.errors.favoriteDrink && (
              <p id={`${id}-de`} className="mt-1 text-[12px] text-(--rose)">
                {f.errors.favoriteDrink}
              </p>
            )}
            <div className="app-shelf -mx-5 mt-2.5 gap-2!" role="group" aria-label="from the menu">
              {drinks.slice(0, 8).map((d) => (
                <DabChip key={d} label={d} pressed={f.draft.favoriteDrink === d} onClick={() => f.set("favoriteDrink", d)} className="h-10!" />
              ))}
            </div>
          </div>

          <fieldset className="min-w-0">
            <legend>
              <span className="font-paint text-[23px] leading-none font-semibold italic">vibes</span>
              <span className="ml-2 text-[12px] text-(--ink-2)">up to 5 · {f.draft.vibes.length} chosen</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {[...VIBE_SUGGESTIONS, ...extraVibes].map((v) => {
                const on = f.draft.vibes.includes(v);
                return <DabChip key={v} label={v} pressed={on} disabled={!on && f.draft.vibes.length >= 5} onClick={() => f.toggleVibe(v)} className="h-10!" />;
              })}
            </div>
            <div className="mt-3 flex gap-2">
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
                enterKeyHint="done"
                maxLength={24}
                placeholder="your own word"
                className={field}
              />
              <button type="button" onClick={addCustom} disabled={!customVibe.trim() || f.draft.vibes.length >= 5} className={`${pb.ghost} shrink-0 px-4`}>
                <Plus size={16} aria-hidden /> add
              </button>
            </div>
          </fieldset>

          <div className="space-y-5">
            <div>
              <Label htmlFor={`${id}-a`} hint="optional">
                the feeling
              </Label>
              <input id={`${id}-a`} value={f.draft.atmosphereNote} onChange={(e) => f.set("atmosphereNote", e.target.value)} enterKeyHint="next" maxLength={140} placeholder="warm lamps, quiet, rain on the glass" className={`${field} mt-3`} />
            </div>
            <div>
              <Label htmlFor={`${id}-r`} hint="optional">
                do this
              </Label>
              <input id={`${id}-r`} value={f.draft.recommendation} onChange={(e) => f.set("recommendation", e.target.value)} enterKeyHint="done" maxLength={140} placeholder="order this, sit there, go when…" className={`${field} mt-3`} />
            </div>
          </div>

          <fieldset className="min-w-0">
            <legend>
              <span className="font-paint text-[23px] leading-none font-semibold italic">a rating</span>
              <span className="ml-2 text-[12px] text-(--ink-2)">optional. the photos and words matter more.</span>
            </legend>
            <div className="mt-3 flex items-center gap-1.5" role="radiogroup" aria-label="rating, optional">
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
                    className={cx("p-press grid h-12 flex-1 place-items-center rounded-xl border transition-colors duration-300", on ? "border-(--ink) bg-(--ink)" : "border-(--ink)/15 bg-(--linen-2)/60")}
                  >
                    <span className="flex gap-px" aria-hidden>
                      {Array.from({ length: n }, (_, i) => (
                        <svg key={i} width={n > 3 ? 5 : 7} height={14} viewBox="0 0 6 14">
                          <line x1={3} y1={2.5} x2={3} y2={11.5} stroke={on || (f.draft.rating ?? 0) >= n ? RATING_COLORS[i] : "rgba(36,33,58,.4)"} strokeWidth={4} strokeLinecap="round" />
                        </svg>
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 flex min-h-11 items-center gap-3 text-[13px]">
              <span className="font-paint text-[19px] italic text-(--violet)">{f.draft.rating ? RATING_WORDS[f.draft.rating] : "no rating, and that's fine"}</span>
              {f.draft.rating && (
                <button type="button" onClick={() => f.set("rating", undefined)} className="ml-auto h-11 px-2 font-semibold text-(--violet)">
                  clear
                </button>
              )}
            </p>
          </fieldset>

          {f.isEdit && (
            <div className="border-t border-(--ink)/10 pt-5">
              <button type="button" onClick={() => setConfirmDelete(true)} className={`${pb.ghost} w-full border-(--rose)/40 text-(--rose)`}>
                <Trash size={16} aria-hidden /> delete this visit
              </button>
            </div>
          )}

          {errorCount > 0 && (
            <p className="rounded-xl bg-(--rose)/10 px-3 py-2.5 text-[13px] text-(--rose)" role="alert">
              a couple of things need a look before this can hang.
            </p>
          )}

          <ActionBar>
            <div className="flex gap-2">
              <button type="button" onClick={() => goStep("photos")} className={`${pb.ghost} shrink-0 px-4`} aria-label="back to photos">
                <ArrowLeft size={17} aria-hidden /> photos
              </button>
              <button type="submit" className={`${pb.primary} flex-1`}>
                <Check size={17} aria-hidden /> {f.isEdit ? "save changes" : "share on the wall"}
              </button>
            </div>
          </ActionBar>
        </form>
      )}

      <ConfirmSheet
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        title="leave without sharing?"
        body="the photos and words you've picked so far will be lost."
        confirmLabel="discard"
        keepLabel="keep editing"
        onConfirm={() => {
          setConfirmLeave(false);
          back();
        }}
      />
      <ConfirmSheet
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="take your visit down?"
        body={`your visit to ${cafe.name}, with its photos, will be removed. you can undo it for a few seconds.`}
        confirmLabel="delete visit"
        onConfirm={() => {
          const snap = existing;
          setConfirmDelete(false);
          if (snap) deleteReview(snap.id);
          toast("your visit was taken down", { tone: "info", ms: 5000, action: snap ? { label: "undo", onClick: () => restoreReview(snap) } : undefined });
          leave();
        }}
      />
    </>
  );
}

export default function ComposerScreen() {
  const { cafeId } = useParams();
  const { cafe, loading, notFound } = useCafe(cafeId);
  const { mine } = useCafeReviews(cafe?.id);
  const back = useBack(cafeId ? to.cafe(cafeId) : "/concept/4");
  useHideTabBar();
  if (!loading && (notFound || !cafe)) return <NotFoundScreen what="cafe" />;
  return (
    <Screen modal>
      {loading || !cafe ? (
        <div aria-busy="true" aria-label="loading the composer">
          <AppBar
            title="share a visit"
            leading={
              <button type="button" onClick={back} className={pb.bar}>
                cancel
              </button>
            }
          />
          <div className="px-4 pt-2">
            <div className="skeleton h-9 rounded-xl" />
            <div className="mt-5 flex items-center gap-3">
              <div className="skeleton h-11 w-11 rounded-[3px]" />
              <div className="skeleton h-6 w-1/2 rounded" />
            </div>
            <Dabs set="dusk" count={3} size={28} className="mt-6" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-0.5">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="skeleton aspect-square" />
            ))}
          </div>
        </div>
      ) : (
        // keyed so switching cafes (or deleting) resets the draft
        <Composer key={`${cafe.id}-${mine?.id ?? "new"}`} cafe={cafe} existing={mine} />
      )}
    </Screen>
  );
}
