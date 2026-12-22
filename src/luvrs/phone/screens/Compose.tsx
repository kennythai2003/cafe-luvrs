import { Check, ImagePlus, Trash2, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { ActionBar, AppBar, Screen, Segmented, Sheet, useBack, useHideTabBar } from "../../../components/app";
import { Img } from "../../../components/Img";
import { DEMO_PHOTO_LIBRARY, REVIEW_LIMITS, VIBE_SUGGESTIONS, useReviewForm } from "../../../hooks/useForms";
import { getCafe, useCafeReviews } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Review } from "../../../types";
import { to } from "../../theme";
import { showReviewsNext } from "../state";
import { chipCls, cx, fieldCls, pbtn } from "../theme";
import { ConfirmSheet, SheetHead } from "../ui";
import { NotFoundScreen } from "./NotFound";

const STEPS = ["drink", "experience", "photos & vibes", "review"] as const;
type Rating = "skip" | "1" | "2" | "3" | "4" | "5";

export function ComposeScreen() {
  const { cafeId = "" } = useParams();
  const cafe = getCafe(cafeId);
  const { mine } = useCafeReviews(cafe?.id);
  if (!cafe) return <NotFoundScreen what="cafe" />;
  // keyed so the draft re-initialises when your review appears or disappears
  return <Composer key={`${cafe.id}-${mine?.id ?? "new"}`} cafeId={cafe.id} existing={mine} />;
}

function Question({ step, children, sub }: { step: number; children: ReactNode; sub: string }) {
  return (
    <div className="pt-6">
      <h1 id={`lvp-step-${step}`} tabIndex={-1} className="font-journal text-[32px] leading-[1] tracking-[-0.02em] outline-none">
        {children}
      </h1>
      <p className="mt-2 text-[15px] text-(--muted)">{sub}</p>
    </div>
  );
}

function Counter({ n, max, ok }: { n: number; max: number; ok?: boolean }) {
  return <span className={cx("text-[12px] tabular-nums", n > max ? "text-(--danger)" : ok ? "text-(--seal)" : "text-(--faint)")}>{n}/{max}</span>;
}

function Composer({ cafeId, existing }: { cafeId: string; existing: Review | null }) {
  useHideTabBar();
  const cafe = getCafe(cafeId)!;
  const form = useReviewForm(cafeId, existing);
  const { draft, set } = form;
  const { deleteReview, restoreReview } = useStore();
  const { toast } = useToasts();
  const goBack = useBack(to(`cafe/${cafeId}`));
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [tried, setTried] = useState<Set<number>>(new Set());
  const [library, setLibrary] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [customVibe, setCustomVibe] = useState("");
  const textRef = useRef<HTMLTextAreaElement>(null);

  const signatures = cafe.menu.flatMap((s) => s.items.filter((i) => i.signature).map((i) => i.name));
  const len = draft.text.trim().length;
  const drinkErr = tried.has(0) ? form.allErrors.favoriteDrink : undefined;
  const textErr = tried.has(3) ? form.allErrors.text : undefined;
  const last = step === STEPS.length - 1;

  const goto = (n: number) => {
    setDir(n >= step ? "fwd" : "back");
    setStep(n);
    window.scrollTo({ top: 0 });
    setTimeout(() => document.getElementById(`lvp-step-${n}`)?.focus({ preventScroll: true }), 0);
  };
  const flag = (n: number) => setTried((t) => new Set(t).add(n));

  const next = () => {
    if (step === 0 && form.allErrors.favoriteDrink) return flag(0);
    goto(step + 1);
  };

  const post = () => {
    const saved = form.submit();
    if (!saved) {
      if (form.allErrors.favoriteDrink) {
        flag(0);
        goto(0);
      } else {
        flag(3);
        goto(3);
        setTimeout(() => textRef.current?.focus(), 50);
      }
      return;
    }
    toast(form.isEdit ? "your review is updated" : `review posted · thank you for ${cafe.name}`);
    showReviewsNext(cafeId);
    goBack();
  };

  const remove = () => {
    if (!existing) return;
    const snapshot = existing;
    deleteReview(existing.id);
    toast("review deleted", { ms: 5000, action: { label: "undo", onClick: () => restoreReview(snapshot) } });
    goBack();
  };

  const addVibe = () => {
    const v = customVibe.trim().toLowerCase();
    if (v && !draft.vibes.includes(v) && draft.vibes.length < 5) form.toggleVibe(v);
    setCustomVibe("");
  };

  const ratingValue: Rating = draft.rating ? (String(draft.rating) as Rating) : "skip";

  return (
    <Screen modal>
      <AppBar
        leading={
          <button type="button" onClick={() => (form.dirty ? setConfirmLeave(true) : goBack())} className={cx(pbtn.text, "px-3 text-(--ink)")}>
            cancel
          </button>
        }
        title={
          <span className="block leading-tight">
            <span className="block text-[15px] font-semibold">{form.isEdit ? "edit review" : "new review"}</span>
            <span className="block truncate font-journal text-[15px] text-(--muted)">{cafe.name}</span>
          </span>
        }
        actions={
          <button type="button" onClick={post} className={cx(pbtn.text, "px-3 font-semibold", !form.valid && "opacity-50")}>
            {form.isEdit ? "save" : "post"}
          </button>
        }
      />

      {/* progress: four segments, tap one to jump */}
      <nav aria-label="steps" className="px-5">
        <ol className="grid grid-cols-4 gap-1.5">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button type="button" onClick={() => goto(i)} aria-current={i === step ? "step" : undefined} aria-label={`step ${i + 1}, ${s}${i < step ? ", done" : ""}`} className="flex h-8 w-full items-center">
                <span className={cx("block h-[3px] w-full rounded-full transition-colors duration-200", i <= step ? "bg-(--ink-2)" : "bg-(--rule-2)")} />
              </button>
            </li>
          ))}
        </ol>
        <p className="text-[13px] text-(--muted)">
          step {step + 1} of {STEPS.length} · {STEPS[step]}
        </p>
      </nav>

      <div key={step} className={cx(dir === "fwd" ? "lvp-push" : "lvp-back", "px-5 pb-8")} style={{ minHeight: "calc(100dvh - var(--app-safe-top) - var(--app-bar-h) - 56px - 68px - var(--app-safe-bottom))" }}>
        {step === 0 && (
          <>
            <Question step={0} sub="the one you would order again.">
              what did you <em>drink</em>?
            </Question>
            <label htmlFor="lvp-drink" className="sr-only">
              favourite drink
            </label>
            <input
              id="lvp-drink"
              value={draft.favoriteDrink}
              maxLength={60}
              onChange={(e) => set("favoriteDrink", e.target.value)}
              placeholder={signatures[0] ? `e.g. ${signatures[0]}` : "e.g. oat cortado"}
              enterKeyHint="next"
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  next();
                }
              }}
              aria-invalid={Boolean(drinkErr)}
              aria-describedby={drinkErr ? "lvp-drink-err" : undefined}
              className={cx(fieldCls, "mt-6 h-14 font-journal text-[20px]")}
            />
            {drinkErr && (
              <p id="lvp-drink-err" role="alert" className="mt-2 text-[13px] text-(--danger)">
                {drinkErr}
              </p>
            )}
            {signatures.length > 0 && (
              <>
                <p className="mt-6 text-[13px] text-(--muted)">signatures here</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {signatures.map((s) => (
                    <button key={s} type="button" aria-pressed={draft.favoriteDrink === s} onClick={() => set("favoriteDrink", s)} className={chipCls(draft.favoriteDrink === s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="mt-9">
              <p className="text-[15px] font-semibold">rating</p>
              <p className="mt-0.5 text-[13px] text-(--muted)">optional. plenty of people skip it; the words matter more.</p>
              <Segmented<Rating>
                className="mt-3"
                label="rating out of 5"
                value={ratingValue}
                onChange={(v) => set("rating", v === "skip" ? undefined : (Number(v) as Review["rating"]))}
                options={[
                  { value: "skip", label: "skip" },
                  ...(["1", "2", "3", "4", "5"] as const).map((n) => ({ value: n, label: <span className="tabular-nums">{n}</span> })),
                ]}
              />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <Question step={1} sub="both optional. a line is plenty.">
              how did it <em>feel</em>?
            </Question>
            <div className="mt-6 space-y-5">
              <div>
                <div className="flex items-baseline justify-between px-1">
                  <label htmlFor="lvp-room" className="text-[13px] text-(--muted)">
                    the room · light, sound, seats
                  </label>
                  <Counter n={draft.atmosphereNote.length} max={140} />
                </div>
                <textarea id="lvp-room" rows={3} value={draft.atmosphereNote} maxLength={140} onChange={(e) => set("atmosphereNote", e.target.value)} placeholder="e.g. quiet back room, sun through the glass" enterKeyHint="next" className={cx(fieldCls, "mt-1.5 h-auto resize-none py-3 leading-relaxed")} />
              </div>
              <div>
                <div className="flex items-baseline justify-between px-1">
                  <label htmlFor="lvp-tip" className="text-[13px] text-(--muted)">
                    a tip · order this, sit here, go when…
                  </label>
                  <Counter n={draft.recommendation.length} max={140} />
                </div>
                <textarea id="lvp-tip" rows={3} value={draft.recommendation} maxLength={140} onChange={(e) => set("recommendation", e.target.value)} placeholder="e.g. go before 10 for the window seat" enterKeyHint="done" className={cx(fieldCls, "mt-1.5 h-auto resize-none py-3 leading-relaxed")} />
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <Question step={2} sub="photos and a few words for the mood.">
              show us the <em>room</em>.
            </Question>
            <div className="mt-6 flex items-baseline justify-between">
              <p className="text-[15px] font-semibold">photos</p>
              <span className="text-[12px] tabular-nums text-(--faint)">
                {draft.photos.length}/{REVIEW_LIMITS.photosMax}
              </span>
            </div>
            <ul className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5" aria-label="attached photos">
              {draft.photos.map((p) => (
                <li key={p.id} className="relative shrink-0">
                  <Img src={p.url} w={200} h={200} alt={p.alt} className="h-24 w-24 rounded-xl object-cover" placeholder="var(--paper-lo)" />
                  <button type="button" onClick={() => form.togglePhoto(p)} aria-label={`remove photo: ${p.alt}`} className="lvp-press absolute -right-1 -top-1 grid h-11 w-11 place-items-center">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-(--ink) text-(--paper-hi) shadow">
                      <X size={13} strokeWidth={2.75} aria-hidden />
                    </span>
                  </button>
                </li>
              ))}
              {draft.photos.length < REVIEW_LIMITS.photosMax && (
                <li className="shrink-0">
                  <button type="button" onClick={() => setLibrary(true)} aria-haspopup="dialog" className="lvp-press grid h-24 w-24 place-items-center rounded-xl border border-dashed border-(--rule-2) bg-(--paper-hi) text-(--muted) active:bg-(--paper-lo)">
                    <span className="flex flex-col items-center gap-1 text-[12px]">
                      <ImagePlus size={20} strokeWidth={1.6} aria-hidden /> add
                    </span>
                  </button>
                </li>
              )}
            </ul>
            <p className="mt-2 text-[12px] text-(--muted)">demo: pick from a sample library. real uploads arrive with the backend.</p>

            <div className="mt-8 flex items-baseline justify-between">
              <p className="text-[15px] font-semibold">vibes</p>
              <span className="text-[12px] tabular-nums text-(--faint)">{draft.vibes.length}/5</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {Array.from(new Set([...VIBE_SUGGESTIONS, ...draft.vibes])).map((v) => {
                const on = draft.vibes.includes(v);
                return (
                  <button key={v} type="button" aria-pressed={on} disabled={!on && draft.vibes.length >= 5} onClick={() => form.toggleVibe(v)} className={chipCls(on)}>
                    {v}
                  </button>
                );
              })}
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addVibe();
              }}
            >
              <label htmlFor="lvp-vibe" className="sr-only">
                add your own vibe
              </label>
              <input id="lvp-vibe" value={customVibe} maxLength={24} onChange={(e) => setCustomVibe(e.target.value)} placeholder="add your own" enterKeyHint="done" autoComplete="off" className={cx(fieldCls, "h-11")} />
              <button type="submit" disabled={!customVibe.trim() || draft.vibes.length >= 5} className={cx(pbtn.small, "h-11 border border-(--rule) bg-(--paper-hi) text-(--ink)")}>
                add
              </button>
            </form>
          </>
        )}

        {step === 3 && (
          <>
            <Question step={3} sub={`at least ${REVIEW_LIMITS.textMin} characters. what made it worth the trip?`}>
              tell it like a <em>friend</em>.
            </Question>
            <div className="mt-6 flex items-baseline justify-between px-1">
              <label htmlFor="lvp-text" className="text-[13px] text-(--muted)">
                your review
              </label>
              <span aria-live="polite">
                <Counter n={len} max={REVIEW_LIMITS.textMax} ok={len >= REVIEW_LIMITS.textMin} />
              </span>
            </div>
            <textarea
              id="lvp-text"
              ref={textRef}
              rows={7}
              value={draft.text}
              onChange={(e) => set("text", e.target.value)}
              placeholder={`the ${draft.favoriteDrink || "coffee"} tasted like…`}
              aria-invalid={Boolean(textErr)}
              aria-describedby={textErr ? "lvp-text-err" : undefined}
              className={cx(fieldCls, "mt-1.5 h-auto resize-none py-3 leading-relaxed")}
            />
            {textErr && (
              <p id="lvp-text-err" role="alert" className="mt-2 text-[13px] text-(--danger)">
                {textErr}
              </p>
            )}
            {/* a quiet preview of what will be shared */}
            <div className="mt-6 rounded-[14px] border border-(--rule) bg-(--paper-hi) px-4 py-4">
              <p className="text-[12px] text-(--faint)">preview</p>
              <p className="mt-1.5 font-journal text-[20px] italic leading-tight">{draft.favoriteDrink || <span className="text-(--faint)">your drink</span>}</p>
              <p className="mt-1.5 line-clamp-4 text-[15px] leading-relaxed text-(--ink-2)">{draft.text || <span className="text-(--faint)">your words</span>}</p>
              <p className="mt-2 text-[12px] text-(--muted)">{[draft.rating ? `${draft.rating}/5` : "no rating", `${draft.photos.length} photos`, draft.vibes.join(", ") || "no vibes"].join(" · ")}</p>
            </div>
          </>
        )}

        {form.isEdit && (
          <button type="button" onClick={() => setConfirmDelete(true)} className="lvp-press mt-10 inline-flex h-11 items-center gap-2 text-[15px] font-medium text-(--danger)">
            <Trash2 size={16} strokeWidth={1.8} aria-hidden /> delete review
          </button>
        )}
      </div>

      <ActionBar>
        <div className="flex items-center gap-2">
          {step > 0 && (
            <button type="button" onClick={() => goto(step - 1)} className={cx(pbtn.ghost, "shrink-0")}>
              back
            </button>
          )}
          {last ? (
            <button type="button" onClick={post} className={cx(pbtn.primary, "flex-1")}>
              {form.isEdit ? "save changes" : "post review"}
            </button>
          ) : (
            <button type="button" onClick={next} className={cx(pbtn.dark, "flex-1")}>
              next: {STEPS[step + 1]}
            </button>
          )}
        </div>
      </ActionBar>

      {/* demo photo library */}
      <Sheet
        open={library}
        onClose={() => setLibrary(false)}
        full
        title="photo library"
        header={
          <SheetHead
            title="photo library"
            sub="demo: sample photos"
            trailing={
              <button type="button" onClick={() => setLibrary(false)} className={cx(pbtn.text, "px-3 font-semibold")}>
                done
              </button>
            }
          />
        }
        footer={
          <button type="button" onClick={() => setLibrary(false)} className={cx(pbtn.dark, "w-full")}>
            {draft.photos.length ? `use ${draft.photos.length} of ${REVIEW_LIMITS.photosMax}` : "done"}
          </button>
        }
      >
        <ul className="grid grid-cols-3 gap-[2px] pb-2">
          {DEMO_PHOTO_LIBRARY.map((p) => {
            const idx = draft.photos.findIndex((x) => x.id === p.id);
            const on = idx >= 0;
            const full = !on && draft.photos.length >= REVIEW_LIMITS.photosMax;
            return (
              <li key={p.id}>
                <button type="button" aria-pressed={on} aria-label={p.alt} disabled={full} onClick={() => form.togglePhoto(p)} className="relative block aspect-square w-full overflow-hidden transition-opacity duration-150 active:opacity-80 disabled:opacity-35">
                  <Img src={p.url} w={240} h={240} alt="" className="h-full w-full object-cover" placeholder="var(--paper-lo)" />
                  {on && <span className="absolute inset-0 shadow-[inset_0_0_0_3px_var(--seal)]" aria-hidden />}
                  <span className={cx("absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full border-2 text-[12px] font-semibold tabular-nums", on ? "border-white bg-(--ink-2) text-(--paper-hi)" : "border-white/90 bg-black/15 text-transparent")} aria-hidden>
                    {on ? idx + 1 : <Check size={12} />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Sheet>

      <ConfirmSheet open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={remove} title="delete your review?" body={`your review of ${cafe.name} will be removed for everyone. you can undo for a few seconds.`} />
      <ConfirmSheet open={confirmLeave} onClose={() => setConfirmLeave(false)} onConfirm={goBack} title="discard this draft?" body="your changes haven’t been posted yet." confirmLabel="discard" />
    </Screen>
  );
}
