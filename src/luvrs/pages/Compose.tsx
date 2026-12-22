import { Check, Trash2, X } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Img } from "../../components/Img";
import { DEMO_PHOTO_LIBRARY, REVIEW_LIMITS, VIBE_SUGGESTIONS, useReviewForm } from "../../hooks/useForms";
import { getCafe, useCafeReviews } from "../../hooks/useSelectors";
import { useStore } from "../../store/AppStore";
import { useToasts } from "../../store/Toasts";
import type { Review } from "../../types";
import { Confirm } from "../components/Sheet";
import { btn, chip, input, label, press, to } from "../theme";
import { NotFoundPage } from "./NotFound";

const STEPS = ["drink", "experience", "photos & vibes", "review"] as const;

function Field({ id, title, hint, error, children, counter }: { id: string; title: string; hint?: string; error?: string; children: ReactNode; counter?: ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[14px] font-medium">
          {title}
        </label>
        {counter}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-[13px] text-(--muted)">
          {hint}
        </p>
      )}
      <div className="mt-3">{children}</div>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-2 text-[13px] text-(--danger)">
          {error}
        </p>
      )}
    </div>
  );
}

export function ComposePage() {
  const { cafeId = "" } = useParams();
  const cafe = getCafe(cafeId);
  const { mine } = useCafeReviews(cafe?.id);
  if (!cafe) return <NotFoundPage what="cafe" />;
  // keyed so the form re-initialises if you switch between cafes or your review appears/disappears
  return <Composer key={`${cafe.id}-${mine?.id ?? "new"}`} cafeId={cafe.id} existing={mine} />;
}

function Composer({ cafeId, existing }: { cafeId: string; existing: Review | null }) {
  const cafe = getCafe(cafeId)!;
  const form = useReviewForm(cafeId, existing);
  const { draft, set } = form;
  const { deleteReview, restoreReview } = useStore();
  const { toast } = useToasts();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [customVibe, setCustomVibe] = useState("");
  const headRef = useRef<HTMLHeadingElement>(null);

  const back = to(`cafe/${cafeId}`);
  const len = draft.text.trim().length;
  const signatures = cafe.menu.flatMap((s) => s.items.filter((i) => i.signature).map((i) => i.name));

  const goto = (n: number) => {
    setStep(n);
    window.scrollTo({ top: 0 });
    // steps without a text field move focus to the heading so screen readers hear the new step
    if (n === 2) setTimeout(() => headRef.current?.focus(), 0);
  };

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const saved = form.submit();
    if (!saved) {
      // jump to the first step that has a problem
      if (form.allErrors.favoriteDrink) goto(0);
      else goto(3);
      return;
    }
    toast(form.isEdit ? "your review is updated" : `review shared · thank you for ${cafe.name}`);
    nav(`${back}?tab=reviews`);
  };

  const remove = () => {
    if (!existing) return;
    const snapshot = existing;
    deleteReview(existing.id);
    toast("review deleted", {
      ms: 5000,
      action: {
        label: "undo",
        onClick: () => restoreReview(snapshot),
      },
    });
    nav(back);
  };

  const close = () => (form.dirty ? setConfirmLeave(true) : nav(back));
  const last = step === STEPS.length - 1;
  const stepOk = step === 0 ? !form.allErrors.favoriteDrink : step === 3 ? !form.allErrors.text : true;

  return (
    <div className="min-h-[calc(100vh-36px)] bg-(--paper)">
      {/* focused top bar: close, which cafe, step progress */}
      <header className="sticky top-0 z-30 border-b border-(--rule) bg-(--paper)/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[960px] items-center gap-3 px-4 sm:px-6">
          <button type="button" onClick={close} className={btn.icon} aria-label="close composer">
            <X size={20} strokeWidth={1.75} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] text-(--muted)">{form.isEdit ? "editing your review of" : "reviewing"}</p>
            <p className="truncate font-journal text-[17px] leading-tight">{cafe.name}</p>
          </div>
          {form.isEdit && (
            <button type="button" onClick={() => setConfirmDelete(true)} className={`${btn.quiet} text-(--danger)! hover:bg-(--danger-wash)! hover:text-(--danger)!`}>
              <Trash2 size={15} strokeWidth={1.75} aria-hidden /> <span className="hidden sm:inline">delete</span>
            </button>
          )}
          <button type="button" onClick={() => submit()} className={`${btn.primary} max-sm:hidden`}>
            {form.isEdit ? "save changes" : "share review"}
          </button>
        </div>
        <nav aria-label="steps" className="mx-auto max-w-[960px] px-4 sm:px-6">
          <ol className="grid grid-cols-4 gap-2 pb-3">
            {STEPS.map((s, i) => {
              const done = i < step;
              const on = i === step;
              return (
                <li key={s}>
                  <button type="button" onClick={() => goto(i)} aria-current={on ? "step" : undefined} className={`group w-full text-left ${press}`}>
                    <span className={`block h-0.5 rounded-full transition-colors duration-200 ${on || done ? "bg-(--ink)" : "bg-(--rule) group-hover:bg-(--rule-2)"}`} />
                    <span className={`mt-2 flex items-center gap-1.5 text-[12px] ${on ? "font-medium text-(--ink)" : "text-(--muted)"}`}>
                      <span className="tabular-nums">{done ? <Check size={12} strokeWidth={2.5} className="text-(--seal)" aria-label="done" /> : i + 1}</span>
                      <span className="hidden truncate sm:inline">{s}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      <form onSubmit={submit} className="mx-auto max-w-[640px] px-4 pb-40 pt-10 sm:px-6 md:pt-16" noValidate>
        <p className={label}>
          step {step + 1} of {STEPS.length}
        </p>
        <h1 ref={headRef} tabIndex={-1} className="mt-2 font-journal text-[34px] leading-[1] tracking-[-0.02em] outline-none md:text-[47px]">
          {step === 0 && (
            <>
              what did you <em>drink</em>?
            </>
          )}
          {step === 1 && (
            <>
              how did it <em>feel</em>?
            </>
          )}
          {step === 2 && (
            <>
              show us the <em>room</em>.
            </>
          )}
          {step === 3 && (
            <>
              tell it like a <em>friend</em>.
            </>
          )}
        </h1>

        <div key={step} className="lv-rise mt-10 space-y-10">
          {step === 0 && (
            <>
              <Field id="lv-drink" title="favourite drink" hint="the one you would order again" error={form.errors.favoriteDrink}>
                <input
                  id="lv-drink"
                  autoFocus
                  value={draft.favoriteDrink}
                  maxLength={60}
                  onChange={(e) => set("favoriteDrink", e.target.value)}
                  placeholder={signatures[0] ? `e.g. ${signatures[0]}` : "e.g. oat cortado"}
                  className={`${input} h-14! font-journal text-[18px]`}
                  aria-invalid={Boolean(form.errors.favoriteDrink)}
                  aria-describedby={`lv-drink-hint${form.errors.favoriteDrink ? " lv-drink-err" : ""}`}
                />
                {signatures.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2" aria-label="signatures here">
                    {signatures.map((s) => (
                      <button key={s} type="button" aria-pressed={draft.favoriteDrink === s} onClick={() => set("favoriteDrink", s)} className={chip(draft.favoriteDrink === s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </Field>
              <fieldset>
                <legend className="text-[14px] font-medium">rating</legend>
                <p className="mt-1 text-[13px] text-(--muted)">optional. plenty of people skip it; the words matter more.</p>
                <div className="mt-3 flex items-center gap-3">
                  <div role="radiogroup" aria-label="rating out of 5" className="inline-flex rounded-full bg-(--paper-lo) p-1">
                    {[1, 2, 3, 4, 5].map((n) => {
                      const on = draft.rating === n;
                      return (
                        <button
                          key={n}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          aria-label={`${n} out of 5`}
                          onClick={() => set("rating", on ? undefined : (n as Review["rating"]))}
                          className={`h-9 w-11 rounded-full text-[14px] font-medium tabular-nums ${press} ${on ? "bg-(--ink) text-(--paper-hi)" : "text-(--muted) hover:bg-(--paper-hi) hover:text-(--ink)"}`}
                        >
                          {n}
                        </button>
                      );
                    })}
                  </div>
                  <button type="button" aria-pressed={draft.rating === undefined} onClick={() => set("rating", undefined)} className={chip(draft.rating === undefined)}>
                    skip
                  </button>
                </div>
              </fieldset>
            </>
          )}

          {step === 1 && (
            <>
              <Field id="lv-room" title="the room" hint="light, sound, seats, who was there" counter={<span className="text-[12px] tabular-nums text-(--faint)">{draft.atmosphereNote.length}/140</span>}>
                <input id="lv-room" autoFocus value={draft.atmosphereNote} maxLength={140} onChange={(e) => set("atmosphereNote", e.target.value)} placeholder="e.g. quiet back room, sun through the glass" className={input} aria-describedby="lv-room-hint" />
              </Field>
              <Field id="lv-tip" title="a tip for the next person" hint="order this, sit here, go when…" counter={<span className="text-[12px] tabular-nums text-(--faint)">{draft.recommendation.length}/140</span>}>
                <input id="lv-tip" value={draft.recommendation} maxLength={140} onChange={(e) => set("recommendation", e.target.value)} placeholder="e.g. go before 10 for the window seat" className={input} aria-describedby="lv-tip-hint" />
              </Field>
              <p className="text-[13px] text-(--faint)">both optional.</p>
            </>
          )}

          {step === 2 && (
            <>
              <fieldset>
                <div className="flex items-baseline justify-between">
                  <legend className="text-[14px] font-medium">photos</legend>
                  <span className="text-[12px] tabular-nums text-(--faint)">
                    {draft.photos.length}/{REVIEW_LIMITS.photosMax}
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-(--muted)">demo: pick from a sample library. real uploads arrive with the backend.</p>
                <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {DEMO_PHOTO_LIBRARY.map((p) => {
                    const idx = draft.photos.findIndex((x) => x.id === p.id);
                    const on = idx >= 0;
                    const full = !on && draft.photos.length >= REVIEW_LIMITS.photosMax;
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-label={p.alt}
                          disabled={full}
                          onClick={() => form.togglePhoto(p)}
                          className={`relative block aspect-square w-full overflow-hidden rounded-xl transition-[opacity,transform,box-shadow] duration-150 active:scale-[0.98] disabled:opacity-35 ${on ? "shadow-[0_0_0_2px_var(--paper),0_0_0_4px_var(--ink)]" : "hover:opacity-90"}`}
                        >
                          <Img src={p.url} w={240} h={240} alt="" className="h-full w-full object-cover" placeholder="var(--paper-lo)" />
                          {on && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-(--ink) text-[12px] font-medium tabular-nums text-(--paper-hi)">{idx + 1}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
              <fieldset>
                <div className="flex items-baseline justify-between">
                  <legend className="text-[14px] font-medium">vibes</legend>
                  <span className="text-[12px] tabular-nums text-(--faint)">{draft.vibes.length}/5</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {Array.from(new Set([...VIBE_SUGGESTIONS, ...draft.vibes])).map((v) => {
                    const on = draft.vibes.includes(v);
                    return (
                      <button key={v} type="button" aria-pressed={on} disabled={!on && draft.vibes.length >= 5} onClick={() => form.toggleVibe(v)} className={chip(on)}>
                        {v}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex gap-2">
                  <label htmlFor="lv-vibe" className="sr-only">
                    add your own vibe
                  </label>
                  <input
                    id="lv-vibe"
                    value={customVibe}
                    maxLength={24}
                    onChange={(e) => setCustomVibe(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const v = customVibe.trim().toLowerCase();
                        if (v && !draft.vibes.includes(v) && draft.vibes.length < 5) form.toggleVibe(v);
                        setCustomVibe("");
                      }
                    }}
                    placeholder="add your own"
                    className={`${input} h-10! max-w-[240px]`}
                  />
                  <button
                    type="button"
                    className={btn.ghost}
                    disabled={!customVibe.trim() || draft.vibes.length >= 5}
                    onClick={() => {
                      const v = customVibe.trim().toLowerCase();
                      if (v && !draft.vibes.includes(v)) form.toggleVibe(v);
                      setCustomVibe("");
                    }}
                  >
                    add
                  </button>
                </div>
              </fieldset>
            </>
          )}

          {step === 3 && (
            <>
              <Field
                id="lv-text"
                title="your review"
                hint={`at least ${REVIEW_LIMITS.textMin} characters. what made it worth the trip?`}
                error={form.errors.text}
                counter={
                  <span className={`text-[12px] tabular-nums ${len > REVIEW_LIMITS.textMax ? "text-(--danger)" : len >= REVIEW_LIMITS.textMin ? "text-(--seal)" : "text-(--faint)"}`} aria-live="polite">
                    {len}/{REVIEW_LIMITS.textMax}
                  </span>
                }
              >
                <textarea
                  id="lv-text"
                  autoFocus
                  rows={8}
                  value={draft.text}
                  onChange={(e) => set("text", e.target.value)}
                  placeholder={`the ${draft.favoriteDrink || "coffee"} tasted like…`}
                  className={`${input} h-auto! resize-y py-3 leading-relaxed`}
                  aria-invalid={Boolean(form.errors.text)}
                  aria-describedby={`lv-text-hint${form.errors.text ? " lv-text-err" : ""}`}
                />
              </Field>
              {/* a quiet preview of what will be shared */}
              <div className="border-t border-(--rule) pt-6">
                <p className={label}>preview</p>
                <p className="mt-3 font-journal text-[24px] italic leading-tight">{draft.favoriteDrink || <span className="text-(--faint)">your drink</span>}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-(--ink-2)">{draft.text || <span className="text-(--faint)">your words</span>}</p>
                <p className="mt-3 text-[12px] text-(--muted)">
                  {[draft.rating ? `${draft.rating}/5` : "no rating", `${draft.photos.length} photos`, draft.vibes.join(", ") || "no vibes"].join(" · ")}
                </p>
              </div>
            </>
          )}
        </div>

        {/* step controls, pinned to the bottom on phones */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-(--rule) bg-(--paper)/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:static md:mt-14 md:border-0 md:bg-transparent md:backdrop-blur-none">
          <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3 px-4 py-3 sm:px-6 md:px-0">
            <button type="button" onClick={() => (step === 0 ? close() : goto(step - 1))} className={btn.ghost}>
              {step === 0 ? "cancel" : "back"}
            </button>
            {last ? (
              <button type="submit" className={btn.accent}>
                {form.isEdit ? "save changes" : "share review"}
              </button>
            ) : (
              <button type="button" onClick={() => (stepOk ? goto(step + 1) : submit())} className={btn.primary}>
                next: {STEPS[step + 1]}
              </button>
            )}
          </div>
        </div>
      </form>

      <Confirm open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={remove} title="delete your review?" body={`your review of ${cafe.name} will be removed for everyone. you can undo for a few seconds.`} />
      <Confirm open={confirmLeave} onClose={() => setConfirmLeave(false)} onConfirm={() => nav(back)} title="discard this draft?" body="your changes haven’t been shared yet." confirmLabel="discard" />
    </div>
  );
}
