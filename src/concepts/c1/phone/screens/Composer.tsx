// the composer: a full-screen modal page of lined paper. cancel (asks first if the ink is
// wet) and press (submit) in the top bar; prompts fold open below the paper; vibe stamps on a
// shelf; an optional ink-dot rating; photos from the demo library in a sheet; tear out yours.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, ImagePlus, Trash2 } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { AppBar, BottomSpacer, useBack, useHideTabBar } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { DEMO_PHOTO_LIBRARY, REVIEW_LIMITS, VIBE_SUGGESTIONS, useReviewForm } from "../../../../hooks/useForms";
import { getCafe, useCafeReviews } from "../../../../hooks/useSelectors";
import { fmtDate } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import type { Cafe, Review } from "../../../../types";
import { to } from "../../theme";
import { flashSection } from "../flash";
import { ConfirmSheet, PaperSheet, cx, pbtn } from "../ui";
import Lost from "./Lost";

const RATING_WORDS = ["", "not for me", "it was fine", "good cup", "really lovely", "a new favourite"];

export default function Composer() {
  const { cafeId = "" } = useParams();
  const cafe = getCafe(cafeId);
  const { mine } = useCafeReviews(cafe?.id);
  useHideTabBar();
  if (!cafe) return <Lost what="the cafe for this entry" />;
  // keyed on the entry so a fresh form is built if it is created or deleted elsewhere
  return <Writing key={mine?.id ?? "new"} cafe={cafe} existing={mine} />;
}

type FoldKey = "drink" | "room" | "friend";

function Writing({ cafe, existing }: { cafe: Cafe; existing: Review | null }) {
  const f = useReviewForm(cafe.id, existing);
  const { deleteReview, restoreReview } = useStore();
  const { toast } = useToasts();
  const nav = useNavigate();
  const { state } = useLocation() as { state: { from?: string } | null };
  const back = useBack(to.cafe(cafe.id));
  const [open, setOpen] = useState<Record<FoldKey, boolean>>({ drink: !existing, room: false, friend: false });
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmTear, setConfirmTear] = useState(false);
  const [library, setLibrary] = useState(false);
  const [ownVibe, setOwnVibe] = useState("");
  const [tried, setTried] = useState(false);
  const paper = useRef<HTMLTextAreaElement>(null);
  const len = f.draft.text.trim().length;

  // the paper grows with the writing, so the whole screen scrolls instead of a box inside it
  useLayoutEffect(() => {
    const el = paper.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [f.draft.text]);

  // back to the cafe's entries: pop if we came from it, otherwise replace this modal with it
  const finish = () => {
    flashSection("entries");
    if (state?.from === "cafe") back();
    else nav(to.cafe(cafe.id), { replace: true });
  };
  const cancel = () => (f.dirty ? setConfirmLeave(true) : back());

  const errs = {
    drink: f.errors.favoriteDrink ? "start with the cup: what did you drink?" : "",
    text: f.errors.text ? (len < REVIEW_LIMITS.textMin ? `a few more words, please (${len} of ${REVIEW_LIMITS.textMin})` : `keep it under ${REVIEW_LIMITS.textMax} characters`) : "",
  };

  const press = () => {
    setTried(true);
    const saved = f.submit();
    if (!saved) {
      const noDrink = !f.draft.favoriteDrink.trim();
      if (noDrink) {
        setOpen((o) => ({ ...o, drink: true }));
        requestAnimationFrame(() => document.getElementById("cjp-drink")?.focus());
      } else paper.current?.focus();
      toast(`almost: ${[noDrink && "name your drink", f.allErrors.text && "write a little more"].filter(Boolean).join(" and ")}`, { tone: "error" });
      return;
    }
    toast(f.isEdit ? "your entry has been rewritten" : `entry pressed into ${cafe.name}'s page`);
    finish();
  };

  const tearOut = () => {
    if (!existing) return;
    const snap = existing;
    deleteReview(existing.id);
    setConfirmTear(false);
    toast("your entry was torn out", { tone: "info", action: { label: "undo", onClick: () => restoreReview(snap) } });
    finish();
  };

  const toggleFold = (k: FoldKey, inputId: string) => {
    const next = !open[k];
    setOpen((o) => ({ ...o, [k]: next }));
    if (next) requestAnimationFrame(() => document.getElementById(inputId)?.focus());
  };

  const addOwnVibe = () => {
    const v = ownVibe.trim().toLowerCase();
    if (!v) return;
    if (!f.draft.vibes.includes(v)) f.toggleVibe(v);
    setOwnVibe("");
  };
  const vibes = Array.from(new Set([...f.draft.vibes, ...VIBE_SUGGESTIONS]));
  const vibesFull = f.draft.vibes.length >= 5;

  return (
    <>
      <AppBar
        title={f.isEdit ? "rewrite your entry" : "a new entry"}
        leading={
          <button type="button" onClick={cancel} className="h-11 rounded-full px-3 font-journal text-[16px] text-(--muted) active:bg-(--paper-lo)">
            cancel
          </button>
        }
        actions={
          <button type="button" onClick={press} className="mr-1 h-11 rounded-full bg-(--ink-2) px-5 font-journal text-[16px] text-(--paper-hi) active:scale-95 active:bg-(--ink)">
            press
          </button>
        }
      />

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          press();
        }}
      >
        {/* the head of the page */}
        <header className="flex items-center gap-3 px-5 pt-3 pb-4">
          <div className="min-w-0 flex-1">
            <p className="font-hand text-[22px] leading-none text-(--seal)">{fmtDate(existing?.createdAt ?? new Date().toISOString())}</p>
            <p className="mt-1 truncate font-journal text-[24px] leading-tight italic text-(--ink)">for {cafe.name}</p>
            <p className="text-[13.5px] text-(--muted)">
              {cafe.neighborhood}, {cafe.city}
            </p>
          </div>
          <Img src={cafe.photos[0].url} w={140} h={140} alt="" className="cj-photo h-14 w-14 shrink-0 rotate-2 border-[3px] border-(--paper-hi) object-cover shadow-sm" />
        </header>

        {/* the lined paper */}
        <label htmlFor="cjp-text" className="sr-only">
          the entry: what was it like?
        </label>
        <textarea
          ref={paper}
          id="cjp-text"
          value={f.draft.text}
          onChange={(e) => f.set("text", e.target.value)}
          placeholder="what was it like? the light, the cup, the people at the next table…"
          className="cj-lined cjp-paper block w-full resize-none border-y border-(--rule) font-journal text-(--ink-2) outline-none"
          aria-invalid={Boolean(errs.text)}
          aria-describedby="cjp-text-count"
        />
        <p id="cjp-text-count" className={cx("px-5 pt-1 text-right font-hand text-[19px]", errs.text || len > REVIEW_LIMITS.textMax ? "text-(--seal)" : "text-(--faint)")}>
          {errs.text || (len < REVIEW_LIMITS.textMin ? `${REVIEW_LIMITS.textMin - len} more to go` : `${len} / ${REVIEW_LIMITS.textMax}`)}
        </p>

        {/* prompts */}
        <div className="mt-2 border-t border-(--rule)">
          <Fold id="drink" label="what did you drink?" required open={open.drink} onToggle={() => toggleFold("drink", "cjp-drink")} preview={f.draft.favoriteDrink} hint="the cup you'd order again" error={errs.drink}>
            <input
              id="cjp-drink"
              value={f.draft.favoriteDrink}
              onChange={(e) => f.set("favoriteDrink", e.target.value)}
              placeholder={`e.g. ${cafe.menu.flatMap((s) => s.items).find((i) => i.signature)?.name ?? "a cortado"}`}
              maxLength={60}
              enterKeyHint="next"
              autoComplete="off"
              className="cj-line-input h-12 font-hand text-[28px] text-(--ink-2)"
              aria-invalid={Boolean(errs.drink)}
            />
          </Fold>
          <Fold id="room" label="how did the room feel?" open={open.room} onToggle={() => toggleFold("room", "cjp-room")} preview={f.draft.atmosphereNote} hint="optional">
            <input id="cjp-room" value={f.draft.atmosphereNote} onChange={(e) => f.set("atmosphereNote", e.target.value)} maxLength={120} enterKeyHint="next" autoComplete="off" placeholder="warm lamps, rainy window…" className="cj-line-input h-12 font-journal text-[17px] italic" />
          </Fold>
          <Fold id="friend" label="what would you tell a friend?" open={open.friend} onToggle={() => toggleFold("friend", "cjp-friend")} preview={f.draft.recommendation} hint="optional">
            <input id="cjp-friend" value={f.draft.recommendation} onChange={(e) => f.set("recommendation", e.target.value)} maxLength={120} enterKeyHint="done" autoComplete="off" placeholder="sit by the window, get the bun…" className="cj-line-input h-12 font-journal text-[17px] italic" />
          </Fold>
        </div>

        {/* vibes */}
        <fieldset className="min-w-0 mt-7">
          <legend className="flex w-full items-baseline gap-2 px-5">
            <span className="font-journal text-[19px] text-(--ink)">stamp the vibe</span>
            <span className="font-hand text-[19px] text-(--muted)">{f.draft.vibes.length} of 5</span>
          </legend>
          <ul className="app-shelf mt-3 gap-2! py-1">
            {vibes.map((v, i) => {
              const on = f.draft.vibes.includes(v);
              return (
                <li key={v}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={!on && vibesFull}
                    onClick={() => f.toggleVibe(v)}
                    className={cx(
                      "h-11 rounded-[4px] border-[1.5px] px-3.5 font-journal text-[15px] whitespace-nowrap transition-[transform,background,color] duration-200 active:scale-95 disabled:opacity-35",
                      on ? `border-(--seal) bg-(--seal) text-(--paper-hi) ${i % 2 ? "rotate-2" : "-rotate-2"}` : "border-(--seal)/45 text-(--seal) active:bg-(--seal)/10",
                    )}
                  >
                    {v}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-2 flex items-center gap-2 px-5">
            <label htmlFor="cjp-own-vibe" className="sr-only">
              your own vibe word
            </label>
            <input
              id="cjp-own-vibe"
              value={ownVibe}
              onChange={(e) => setOwnVibe(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addOwnVibe();
                }
              }}
              maxLength={24}
              enterKeyHint="done"
              autoComplete="off"
              placeholder="carve your own stamp…"
              disabled={vibesFull}
              className="cj-line-input h-11 min-w-0 flex-1 font-journal text-[16px]"
            />
            <button type="button" className={pbtn("line", "h-11 px-4")} onClick={addOwnVibe} disabled={!ownVibe.trim() || vibesFull}>
              add
            </button>
          </div>
        </fieldset>

        {/* rating */}
        <fieldset className="min-w-0 mt-8 px-5">
          <legend className="flex items-baseline gap-2">
            <span className="font-journal text-[19px] text-(--ink)">a rating, if you like</span>
          </legend>
          <div role="radiogroup" aria-label="rating in ink dots" className="mt-2 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => {
              const on = (f.draft.rating ?? 0) >= n;
              return (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={f.draft.rating === n}
                  aria-label={`${n} of 5: ${RATING_WORDS[n]}`}
                  onClick={() => f.set("rating", n as Review["rating"])}
                  className="group grid h-11 w-11 place-items-center rounded-full active:bg-(--paper-lo)"
                >
                  <span
                    aria-hidden
                    className={cx("block h-[18px] w-[18px] transition-transform group-active:scale-75", on ? "bg-(--ink-2)" : "border-[1.5px] border-(--ink-2)/40")}
                    style={{ borderRadius: n % 2 ? "52% 46% 55% 48%" : "46% 54% 48% 55%" }}
                  />
                </button>
              );
            })}
            <button
              type="button"
              role="radio"
              aria-checked={!f.draft.rating}
              onClick={() => f.set("rating", undefined)}
              className={cx("ml-auto h-11 rounded-full border px-4 font-journal text-[15px]", !f.draft.rating ? "border-(--ink-2) bg-(--paper-lo) text-(--ink)" : "border-(--ink-2)/30 text-(--muted) active:bg-(--paper-lo)")}
            >
              no rating
            </button>
          </div>
          <p className="mt-1 font-hand text-[21px] text-(--muted)">{f.draft.rating ? RATING_WORDS[f.draft.rating] : "just sharing, not scoring"}</p>
        </fieldset>

        {/* photos */}
        <section aria-labelledby="cjp-photos" className="mt-8">
          <h2 id="cjp-photos" className="flex items-baseline gap-2 px-5">
            <span className="font-journal text-[19px] text-(--ink)">paste in photos</span>
            <span className="font-hand text-[19px] text-(--muted)">
              {f.draft.photos.length} of {REVIEW_LIMITS.photosMax}
            </span>
          </h2>
          <ul className="app-shelf mt-3 gap-2! py-1">
            {f.draft.photos.map((p, i) => (
              <li key={p.id} className="relative">
                <Img src={p.url} w={220} h={220} alt={p.alt} className={cx("cj-photo h-24 w-24 border-4 border-(--paper-hi) object-cover shadow-sm", i % 2 ? "rotate-1" : "-rotate-1")} />
                <button
                  type="button"
                  onClick={() => f.togglePhoto(p)}
                  aria-label={`remove photo: ${p.alt}`}
                  className="absolute -top-2 -right-2 grid h-11 w-11 place-items-center rounded-full active:scale-90"
                >
                  <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-(--ink-2) font-journal text-[14px] leading-none text-(--paper-hi)">
                    ×
                  </span>
                </button>
              </li>
            ))}
            {f.draft.photos.length < REVIEW_LIMITS.photosMax && (
              <li>
                <button
                  type="button"
                  onClick={() => setLibrary(true)}
                  aria-haspopup="dialog"
                  className="grid h-24 w-24 place-items-center rounded-[4px] border-[1.5px] border-dashed border-(--ink-2)/35 text-(--muted) active:bg-(--paper-lo)"
                >
                  <span className="flex flex-col items-center gap-1 font-journal text-[13px]">
                    <ImagePlus size={22} aria-hidden /> add photos
                  </span>
                </button>
              </li>
            )}
          </ul>
          <p className="mt-1 px-5 text-[13px] text-(--faint)">demo: photos come from a sample library. uploading your own arrives with the backend.</p>
        </section>

        {tried && !f.valid && (
          <p role="alert" className="mt-6 px-5 font-hand text-[21px] text-(--seal)">
            almost: {[errs.drink && "name your drink", errs.text && "write a little more"].filter(Boolean).join(" and ")}.
          </p>
        )}

        <div className="mt-8 grid gap-2 px-5">
          <button type="submit" className={pbtn("ink", "w-full")}>
            {f.isEdit ? "save the rewrite" : "press it into the journal"}
          </button>
          {f.isEdit && (
            <button type="button" className={pbtn("ghost", "w-full text-(--seal)!")} onClick={() => setConfirmTear(true)} aria-haspopup="dialog">
              <Trash2 size={16} aria-hidden /> tear out this entry
            </button>
          )}
        </div>
        <p className="mt-4 px-8 text-center text-[13px] text-(--faint)">entries are public on {cafe.name}'s page and your author page.</p>
        <BottomSpacer />
      </form>

      <PaperSheet
        open={library}
        onClose={() => setLibrary(false)}
        title="photo library"
        note="demo: pick from sample photos"
        full
        footer={
          <button type="button" className={pbtn("ink", "w-full")} onClick={() => setLibrary(false)}>
            done · {f.draft.photos.length} of {REVIEW_LIMITS.photosMax}
          </button>
        }
      >
        <ul className="grid grid-cols-3 gap-1.5 p-3">
          {DEMO_PHOTO_LIBRARY.map((p) => {
            const on = f.draft.photos.some((x) => x.id === p.id);
            const full = !on && f.draft.photos.length >= REVIEW_LIMITS.photosMax;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={full}
                  onClick={() => f.togglePhoto(p)}
                  aria-label={`${on ? "remove" : "add"} photo: ${p.alt}`}
                  className={cx("relative block w-full overflow-hidden transition-[transform,opacity] active:scale-95 disabled:opacity-35", on && "ring-[3px] ring-(--seal) ring-offset-2 ring-offset-(--paper-hi)")}
                >
                  <Img src={p.url} w={260} h={260} alt="" className="cj-photo aspect-square w-full object-cover" />
                  {on && (
                    <span aria-hidden className="cj-soak absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-[4px] bg-(--seal) text-(--paper-hi)">
                      <Check size={15} strokeWidth={3} />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </PaperSheet>

      <ConfirmSheet
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        title="leave without saving?"
        note="the ink is still wet"
        confirmLabel="discard this page"
        cancelLabel="keep writing"
        tone="ink"
        onConfirm={() => {
          setConfirmLeave(false);
          back();
        }}
      >
        what you've written on this page so far won't be kept.
      </ConfirmSheet>

      <ConfirmSheet
        open={confirmTear}
        onClose={() => setConfirmTear(false)}
        title="tear out this entry?"
        note="you can undo it for a moment afterwards"
        confirmLabel="tear it out"
        cancelLabel="keep it"
        onConfirm={tearOut}
      >
        your entry about {cafe.name} will be removed from the cafe's page and from your author page.
      </ConfirmSheet>
    </>
  );
}

function Fold({ id, label, required, open, onToggle, preview, hint, error, children }: { id: string; label: string; required?: boolean; open: boolean; onToggle: () => void; preview?: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="cjp-fold border-b border-(--rule)" data-open={open}>
      <button type="button" aria-expanded={open} aria-controls={`cjp-fold-${id}`} onClick={onToggle} className="cjp-row flex min-h-[60px] w-full items-center gap-3 px-5 py-2 text-left">
        <span className="min-w-0 flex-1">
          <span className="block font-journal text-[17px] text-(--ink)">
            {label}
            {required && (
              <span className="ml-1 text-(--seal)" aria-label="required">
                *
              </span>
            )}
          </span>
          {!open && <span className={cx("block truncate font-hand text-[20px] leading-tight", preview ? "text-(--ink-2)" : error ? "text-(--seal)" : "text-(--faint)")}>{preview || error || hint}</span>}
        </span>
        <ChevronDown size={19} aria-hidden className="cjp-fold__chev shrink-0 text-(--faint)" />
      </button>
      {open && (
        <div id={`cjp-fold-${id}`} className="cj-fade px-5 pb-4">
          <label htmlFor={`cjp-${id}`} className="sr-only">
            {label}
          </label>
          {children}
          {error && <p className="mt-1 font-hand text-[19px] text-(--seal)">{error}</p>}
          {!error && hint && <p className="mt-1 font-hand text-[18px] text-(--faint)">{hint}</p>}
        </div>
      )}
    </div>
  );
}
