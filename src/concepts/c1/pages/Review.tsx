// the composer: writing a page in the journal. prompts, lined paper, ink-stamp vibes,
// optional ink-dot rating, photos from the demo library, and edit / tear-out for your entry.
import { useState, type ReactNode } from "react";
import { ArrowLeft, Check, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArtCanvas } from "../../../art";
import { Img } from "../../../components/Img";
import { DEMO_PHOTO_LIBRARY, REVIEW_LIMITS, VIBE_SUGGESTIONS, useReviewForm } from "../../../hooks/useForms";
import { getCafe, useCafeReviews } from "../../../hooks/useSelectors";
import { fmtDate } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe, Review as ReviewT } from "../../../types";
import { Dialog } from "../components/Dialog";
import { Button, Hand } from "../components/ui";
import { ART, to } from "../theme";
import NotFound from "./NotFound";

export default function Review() {
  const { cafeId = "" } = useParams();
  const cafe = getCafe(cafeId);
  const { mine } = useCafeReviews(cafe?.id);
  if (!cafe) return <NotFound what="the cafe for this entry" />;
  // key on the entry so a fresh form is built if it is created or deleted elsewhere
  return <Composer key={mine?.id ?? "new"} cafe={cafe} existing={mine} />;
}

const RATING_WORDS = ["", "not for me", "it was fine", "good cup", "really lovely", "a new favourite"];

function Composer({ cafe, existing }: { cafe: Cafe; existing: ReviewT | null }) {
  const f = useReviewForm(cafe.id, existing);
  const { deleteReview, restoreReview } = useStore();
  const { toast } = useToasts();
  const nav = useNavigate();
  const [confirmTear, setConfirmTear] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [ownVibe, setOwnVibe] = useState("");
  const [tried, setTried] = useState(false);
  const len = f.draft.text.trim().length;

  // validation, in the journal's voice
  const errs = {
    favoriteDrink: f.errors.favoriteDrink ? "start with the cup: what did you drink?" : "",
    text:
      f.errors.text && len < REVIEW_LIMITS.textMin
        ? `the page is still a little empty: a few more words, please (${len} of ${REVIEW_LIMITS.textMin})`
        : f.errors.text
          ? `that's a whole chapter: keep it under ${REVIEW_LIMITS.textMax} characters`
          : "",
  };

  const submit = () => {
    setTried(true);
    const saved = f.submit();
    if (!saved) {
      document.getElementById(!f.draft.favoriteDrink.trim() ? "cj-drink" : "cj-text")?.focus();
      return;
    }
    toast(f.isEdit ? "your entry has been rewritten" : `entry pressed into ${cafe.name}'s page`);
    nav(to.cafe(cafe.id));
  };

  const tearOut = () => {
    if (!existing) return;
    const snap = existing;
    deleteReview(existing.id);
    setConfirmTear(false);
    toast("your entry was torn out", { tone: "info", action: { label: "undo", onClick: () => restoreReview(snap) } });
    nav(to.cafe(cafe.id));
  };

  const addOwnVibe = () => {
    const v = ownVibe.trim().toLowerCase();
    if (!v) return;
    if (!f.draft.vibes.includes(v)) f.toggleVibe(v);
    setOwnVibe("");
  };

  const leave = () => (f.dirty ? setConfirmLeave(true) : nav(to.cafe(cafe.id)));
  const vibes = Array.from(new Set([...VIBE_SUGGESTIONS, ...f.draft.vibes]));

  return (
    <div className="mx-auto max-w-[860px] px-4 pt-8 md:px-8 md:pt-12">
      <button type="button" onClick={leave} className="inline-flex items-center gap-1.5 rounded-full py-1 pr-2 font-journal text-[15px] text-(--muted) hover:text-(--ink-2)">
        <ArrowLeft size={15} aria-hidden /> back to {cafe.name}
      </button>

      {/* header: a painted plate, the date, the cafe */}
      <header className="mt-4 grid items-center gap-4 overflow-hidden rounded-[2px] bg-(--paper-lo) sm:grid-cols-[1fr_260px]">
        <div className="p-6 md:p-8">
          <p className="font-hand text-[22px] text-(--seal)">{fmtDate(existing?.createdAt ?? new Date().toISOString())}</p>
          <h1 className="mt-1 font-journal text-[36px] leading-[1.02] font-[380] tracking-[-0.02em] text-(--ink) md:text-[46px]">
            {f.isEdit ? "rewrite your entry" : "a new entry"}
            <span className="block text-[22px] italic text-(--ink-2)/80 md:text-[26px]">for {cafe.name}</span>
          </h1>
          <p className="mt-2 text-[14px] text-(--muted)">
            {cafe.neighborhood}, {cafe.city}
          </p>
        </div>
        <ArtCanvas piece={ART.matcha} className="hidden w-full sm:block" />
      </header>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="mt-10 space-y-12"
      >
        <Prompt n="1" label="what did you drink?" htmlFor="cj-drink" hint="the cup you'd order again" error={errs.favoriteDrink}>
          <input
            id="cj-drink"
            value={f.draft.favoriteDrink}
            onChange={(e) => f.set("favoriteDrink", e.target.value)}
            placeholder={`e.g. ${cafe.menu.flatMap((s) => s.items).find((i) => i.signature)?.name ?? "a cortado"}`}
            maxLength={60}
            className="cj-line-input font-hand text-[30px] leading-tight text-(--ink-2)"
            aria-invalid={Boolean(errs.favoriteDrink)}
            aria-describedby={errs.favoriteDrink ? "cj-drink-err" : undefined}
          />
        </Prompt>

        <Prompt n="2" label="the entry" htmlFor="cj-text" hint="what was it like? write it the way you'd tell it" error={errs.text}>
          <textarea
            id="cj-text"
            value={f.draft.text}
            onChange={(e) => f.set("text", e.target.value)}
            rows={8}
            placeholder="the light, the cup, the people at the next table…"
            className="cj-lined w-full resize-y border border-(--rule) py-0 font-journal text-[18px] text-(--ink-2) outline-none focus-visible:outline-2 focus-visible:outline-(--ring)"
            aria-invalid={Boolean(errs.text)}
            aria-describedby={`cj-text-count${errs.text ? " cj-text-err" : ""}`}
          />
          <p id="cj-text-count" className={`mt-1 text-right font-hand text-[18px] ${len > REVIEW_LIMITS.textMax ? "text-(--seal)" : "text-(--faint)"}`}>
            {len < REVIEW_LIMITS.textMin ? `${REVIEW_LIMITS.textMin - len} more to go` : `${len} / ${REVIEW_LIMITS.textMax}`}
          </p>
        </Prompt>

        <div className="grid gap-10 md:grid-cols-2">
          <Prompt n="3" label="how did the room feel?" htmlFor="cj-room" hint="optional">
            <input id="cj-room" value={f.draft.atmosphereNote} onChange={(e) => f.set("atmosphereNote", e.target.value)} maxLength={120} placeholder="warm lamps, rainy window…" className="cj-line-input font-journal text-[17px] italic" />
          </Prompt>
          <Prompt n="4" label="what would you tell a friend?" htmlFor="cj-tell" hint="optional">
            <input id="cj-tell" value={f.draft.recommendation} onChange={(e) => f.set("recommendation", e.target.value)} maxLength={120} placeholder="sit by the window, get the bun…" className="cj-line-input font-journal text-[17px] italic" />
          </Prompt>
        </div>

        <fieldset>
          <legend className="flex items-baseline gap-3">
            <PromptNo n="5" />
            <span className="font-journal text-[22px] text-(--ink)">stamp the vibe</span>
            <Hand className="text-[18px]">up to five</Hand>
          </legend>
          <ul className="mt-4 flex flex-wrap gap-2">
            {vibes.map((v, i) => {
              const on = f.draft.vibes.includes(v);
              const full = !on && f.draft.vibes.length >= 5;
              return (
                <li key={v}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={full}
                    onClick={() => f.toggleVibe(v)}
                    className={`rounded-[3px] border-[1.5px] px-3 py-1 font-journal text-[14.5px] transition-[transform,background,color] duration-200 active:scale-95 disabled:opacity-40 ${
                      on ? `border-(--seal) bg-(--seal) text-(--paper-hi) ${i % 2 ? "rotate-2" : "-rotate-2"}` : "border-(--seal)/45 text-(--seal) hover:border-(--seal) hover:bg-(--seal)/8"
                    }`}
                  >
                    {v}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex max-w-sm items-center gap-2">
            <label htmlFor="cj-own-vibe" className="sr-only">
              your own vibe word
            </label>
            <input
              id="cj-own-vibe"
              value={ownVibe}
              onChange={(e) => setOwnVibe(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addOwnVibe();
                }
              }}
              maxLength={24}
              placeholder="carve your own stamp…"
              className="cj-line-input font-journal text-[15px]"
              disabled={f.draft.vibes.length >= 5}
            />
            <Button size="sm" variant="line" onClick={addOwnVibe} disabled={!ownVibe.trim() || f.draft.vibes.length >= 5}>
              add
            </Button>
          </div>
        </fieldset>

        <fieldset>
          <legend className="flex items-baseline gap-3">
            <PromptNo n="6" />
            <span className="font-journal text-[22px] text-(--ink)">a rating, if you like</span>
            <Hand className="text-[18px]">completely optional</Hand>
          </legend>
          <div role="radiogroup" aria-label="rating in ink dots" className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => {
                const on = (f.draft.rating ?? 0) >= n;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={f.draft.rating === n}
                    aria-label={`${n} of 5: ${RATING_WORDS[n]}`}
                    onClick={() => f.set("rating", n as ReviewT["rating"])}
                    className="group grid h-10 w-10 place-items-center rounded-full hover:bg-(--paper-lo)"
                  >
                    <span
                      aria-hidden
                      className={`block h-4 w-4 transition-transform group-active:scale-75 ${on ? "bg-(--ink-2)" : "border-[1.5px] border-(--ink-2)/40 group-hover:border-(--ink-2)"}`}
                      style={{ borderRadius: n % 2 ? "52% 46% 55% 48%" : "46% 54% 48% 55%" }}
                    />
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              role="radio"
              aria-checked={!f.draft.rating}
              onClick={() => f.set("rating", undefined)}
              className={`rounded-full border px-3 py-1 font-journal text-[14px] ${!f.draft.rating ? "border-(--ink-2) bg-(--paper-lo) text-(--ink)" : "border-(--ink-2)/30 text-(--muted) hover:border-(--ink-2)"}`}
            >
              no rating
            </button>
            <Hand className="text-[21px]">{f.draft.rating ? RATING_WORDS[f.draft.rating] : "just sharing, not scoring"}</Hand>
          </div>
        </fieldset>

        <fieldset>
          <legend className="flex flex-wrap items-baseline gap-x-3">
            <PromptNo n="7" />
            <span className="font-journal text-[22px] text-(--ink)">paste in photos</span>
            <Hand className="text-[18px]">
              {f.draft.photos.length} of {REVIEW_LIMITS.photosMax}
            </Hand>
          </legend>
          <p className="mt-2 rounded-md bg-(--paper-lo) px-3 py-2 text-[14px] text-(--muted)">
            demo: choose from the photo library below. uploading your own photos arrives with the backend.
          </p>
          <ul className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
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
                    className={`relative block w-full overflow-hidden transition-[transform,opacity] disabled:cursor-not-allowed disabled:opacity-35 ${on ? "-rotate-2 ring-[3px] ring-(--seal) ring-offset-2 ring-offset-(--paper)" : "hover:opacity-85"}`}
                  >
                    <Img src={p.url} w={180} h={180} alt="" className="cj-photo aspect-square w-full object-cover" />
                    {on && (
                      <span className="cj-soak absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-[3px] bg-(--seal) text-(--paper-hi)" aria-hidden>
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </fieldset>

        {/* footer actions */}
        <div className="flex flex-wrap items-center gap-3 border-t border-(--ink-2)/70 pt-6">
          {tried && !f.valid && (
            <p role="alert" className="w-full font-hand text-[20px] text-(--seal)">
              almost: {[errs.favoriteDrink && "name your drink", errs.text && "write a little more"].filter(Boolean).join(" and ")}.
            </p>
          )}
          <Button type="submit" variant="ink">
            {f.isEdit ? "save the rewrite" : "press it into the journal"}
          </Button>
          <Button variant="ghost" onClick={leave}>
            cancel
          </Button>
          {f.isEdit && (
            <Button variant="ghost" className="ml-auto text-(--seal) hover:text-(--seal)" onClick={() => setConfirmTear(true)} aria-haspopup="dialog">
              <Trash2 size={15} aria-hidden /> tear out this entry
            </Button>
          )}
        </div>
      </form>

      <Dialog
        open={confirmTear}
        onClose={() => setConfirmTear(false)}
        title="tear out this entry?"
        note="you can undo it for a moment afterwards"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setConfirmTear(false)}>
              keep it
            </Button>
            <Button variant="seal" size="sm" onClick={tearOut}>
              tear it out
            </Button>
          </>
        }
      >
        <p className="font-journal text-[16px] text-(--ink-2)">your entry about {cafe.name} will be removed from the cafe's page and from your author page.</p>
      </Dialog>

      <Dialog
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        title="leave without saving?"
        note="the ink is still wet"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setConfirmLeave(false)}>
              keep writing
            </Button>
            <Button variant="ink" size="sm" onClick={() => nav(to.cafe(cafe.id))}>
              discard changes
            </Button>
          </>
        }
      >
        <p className="font-journal text-[16px] text-(--ink-2)">what you've written on this page so far won't be kept.</p>
      </Dialog>
      <p className="mt-10 text-center text-[13px] text-(--faint)">
        entries are public on <Link to={to.cafe(cafe.id)} className="underline hover:text-(--ink-2)">{cafe.name}'s page</Link> and your author page.
      </p>
    </div>
  );
}

function PromptNo({ n }: { n: string }) {
  return <span className="font-hand text-[24px] leading-none text-(--seal)">{n}.</span>;
}

function Prompt({ n, label, htmlFor, hint, error, children }: { n: string; label: string; htmlFor: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline gap-x-3">
        <PromptNo n={n} />
        <label htmlFor={htmlFor} className="font-journal text-[22px] text-(--ink)">
          {label}
        </label>
        {hint && <Hand className="text-[18px]">{hint}</Hand>}
      </div>
      {children}
      {error && (
        <p id={`${htmlFor}-err`} className="mt-1.5 font-hand text-[20px] text-(--seal)">
          {error}
        </p>
      )}
    </div>
  );
}
