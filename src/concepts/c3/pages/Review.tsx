// the "luv letter" composer: drink → vibes → words → photos → (optional) hearts, then a celebration.
// also edits and deletes your existing note.
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Send, Trash2, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { DEMO_PHOTO_LIBRARY, REVIEW_LIMITS, VIBE_SUGGESTIONS, useReviewForm } from "../../../hooks/useForms";
import { getCafe, useCafeReviews } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import type { Cafe, Review } from "../../../types";
import { ConfirmDialog } from "../components/overlay";
import { useDeleteReview } from "../components/ReviewBubble";
import { Button, PageWrap, btnClass } from "../components/ui";
import { Sticker, type StickerId } from "../stickers";
import { FLAVOUR, cx, to, type Flavour } from "../theme";
import NotFound from "./NotFound";

const STEPS: Array<{ key: string; title: string; sticker: StickerId; flavour: Flavour }> = [
  { key: "drink", title: "what did you sip?", sticker: "cup", flavour: "caramel" },
  { key: "vibes", title: "what was the vibe?", sticker: "sparkle", flavour: "blueberry" },
  { key: "words", title: "tell us everything", sticker: "heart", flavour: "strawberry" },
  { key: "photos", title: "any pics?", sticker: "sun", flavour: "matcha" },
  { key: "hearts", title: "how many hearts?", sticker: "leaf", flavour: "strawberry" },
];

export default function ReviewPage() {
  const { cafeId } = useParams();
  const cafe = cafeId ? getCafe(cafeId) : undefined;
  const { mine } = useCafeReviews(cafe?.id);
  if (!cafe) return <NotFound what="cafe" />;
  // keyed per cafe so the draft starts fresh when you switch cafes (but survives saving)
  return <Composer key={cafe.id} cafe={cafe} existing={mine} />;
}

function Composer({ cafe, existing }: { cafe: Cafe; existing: Review | null }) {
  const form = useReviewForm(cafe.id, existing);
  const { draft, set, togglePhoto, toggleVibe, allErrors } = form;
  const nav = useNavigate();
  const remove = useDeleteReview();
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(existing ? STEPS.length - 1 : 0);
  const [tried, setTried] = useState<Record<number, boolean>>({});
  const [done, setDone] = useState<Review | null>(null);
  const [wasEdit] = useState(Boolean(existing)); // existing flips to the new note after saving
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [noRate, setNoRate] = useState(existing ? !existing.rating : false);
  const headRef = useRef<HTMLHeadingElement>(null);
  const S = STEPS[step];
  const f = FLAVOUR[S.flavour];

  const stepError = (i: number) => (i === 0 ? allErrors.favoriteDrink : i === 2 ? allErrors.text : undefined);
  const goto = (i: number) => {
    setStep(i);
    setReached((r) => Math.max(r, i));
    // move focus to the new step's heading so screen readers hear where they are
    requestAnimationFrame(() => headRef.current?.focus());
  };
  const next = () => {
    if (stepError(step)) {
      setTried((t) => ({ ...t, [step]: true }));
      return;
    }
    if (step < STEPS.length - 1) goto(step + 1);
    else {
      const saved = form.submit();
      if (saved) setDone(saved);
      else {
        // jump back to the first step that still needs love
        const bad = [0, 2].find((i) => stepError(i));
        if (bad !== undefined) {
          setTried((t) => ({ ...t, [bad]: true }));
          goto(bad);
        }
      }
    }
  };
  const leave = () => (form.dirty ? setConfirmLeave(true) : nav(to(`cafe/${cafe.id}`)));

  if (done) return <Success cafe={cafe} review={done} edited={wasEdit} />;

  const err = tried[step] ? stepError(step) : undefined;
  const signatures = cafe.menu.flatMap((s) => s.items).filter((i) => i.signature).map((i) => i.name);
  const drinkIdeas = Array.from(new Set([...signatures, ...cafe.menu.flatMap((s) => s.items.map((i) => i.name))])).slice(0, 6);

  return (
    <PageWrap className="max-w-[760px]!">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={leave} className={cx(btnClass("ghost", { size: "sm" }), "-ml-2")}>
          <X size={16} aria-hidden /> {existing ? "stop editing" : "cancel"}
        </button>
        {existing && (
          <button type="button" onClick={() => setConfirmDelete(true)} className={cx(btnClass("ghost", { size: "sm" }), "text-[#c2264a] hover:bg-[#ffe3e9]")}>
            <Trash2 size={15} aria-hidden /> delete note
          </button>
        )}
      </div>

      <div className="mt-3 flex items-center gap-3">
        <Img src={cafe.photos[0].url} w={120} h={120} alt="" className="size-12 rounded-2xl border-2 border-[#2d1b12] object-cover" style={{ rotate: "-4deg" }} />
        <div>
          <p className="text-[13.5px] font-bold opacity-60">{existing ? "editing your luv letter to" : "a luv letter to"}</p>
          <p className="font-play text-[22px] leading-tight font-bold">{cafe.name}</p>
        </div>
      </div>

      {/* progress dots: jump back to any step you've already reached */}
      <ol className="mt-6 flex items-center gap-2" aria-label="steps">
        {STEPS.map((s, i) => (
          <li key={s.key}>
            <button
              type="button"
              onClick={() => goto(i)}
              disabled={i > reached}
              aria-current={i === step ? "step" : undefined}
              aria-label={`step ${i + 1}: ${s.key}${i < step ? " (done)" : ""}`}
              className={cx("squish grid h-4 place-items-center rounded-full border-2 border-[#2d1b12] transition-all duration-300 disabled:opacity-30", i === step ? "w-10" : "w-4", i <= reached ? "" : "bg-white")}
              style={i <= reached ? { backgroundColor: FLAVOUR[s.flavour].ink } : undefined}
            />
          </li>
        ))}
        <li className="ml-2 text-[13px] font-bold opacity-60">
          {step + 1} of {STEPS.length}
        </li>
      </ol>

      <section key={step} className="rise mt-5 rounded-[32px] border-2 border-[#2d1b12] p-5 shadow-[5px_5px_0_#2d1b12] md:p-8" style={{ backgroundColor: f.tint }} aria-labelledby="c3-step-h">
        <div className="flex items-center gap-3">
          <Sticker id={S.sticker} size={54} tilt={-10} className="float" />
          <h1 id="c3-step-h" ref={headRef} tabIndex={-1} className="font-play text-[30px] leading-tight font-bold outline-none md:text-[38px]">
            {S.title}
          </h1>
        </div>

        {step === 0 && (
          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="c3-drink" className="font-play text-[16px] font-semibold">
                your favourite drink here
              </label>
              <input
                id="c3-drink"
                value={draft.favoriteDrink}
                onChange={(e) => set("favoriteDrink", e.target.value)}
                placeholder="an oat cortado, a usucha..."
                maxLength={60}
                aria-invalid={Boolean(err)}
                aria-describedby={err ? "c3-step-err" : undefined}
                className="mt-1.5 h-14 w-full rounded-2xl border-2 border-[#2d1b12] bg-white px-4 font-play text-[19px] outline-none placeholder:font-round placeholder:text-[16px] placeholder:text-[#2d1b12]/35 focus-visible:shadow-[3px_3px_0_#6f7cff]"
              />
              <p className="mt-3 text-[13px] font-bold opacity-60">or tap one from the menu</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {drinkIdeas.map((d) => (
                  <button key={d} type="button" aria-pressed={draft.favoriteDrink === d} onClick={() => set("favoriteDrink", d)} className={cx("squish h-9 rounded-full border-2 px-3.5 font-play text-[14.5px]", draft.favoriteDrink === d ? "border-[#2d1b12] bg-[#f2b35a] shadow-[2px_2px_0_#2d1b12]" : "border-transparent bg-white hover:border-[#2d1b12]/30")}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="c3-rec" className="font-play text-[16px] font-semibold">
                a pro tip for the next luvr <span className="font-round text-[13px] font-normal opacity-60">(optional)</span>
              </label>
              <input
                id="c3-rec"
                value={draft.recommendation}
                onChange={(e) => set("recommendation", e.target.value)}
                placeholder="sit by the window, go before 10..."
                maxLength={120}
                className="mt-1.5 h-12 w-full rounded-2xl border-2 border-[#2d1b12]/25 bg-white px-4 text-[16px] outline-none placeholder:text-[#2d1b12]/35 focus-visible:border-[#2d1b12]"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="mt-6 space-y-5">
            <fieldset>
              <legend className="font-play text-[16px] font-semibold">pick up to 5 vibe stickers</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {VIBE_SUGGESTIONS.map((v, i) => {
                  const on = draft.vibes.includes(v);
                  const full = !on && draft.vibes.length >= 5;
                  const fl = FLAVOUR[(["strawberry", "matcha", "caramel", "blueberry"] as Flavour[])[i % 4]];
                  return (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={on}
                      disabled={full}
                      onClick={() => toggleVibe(v)}
                      className={cx("squish h-11 rounded-2xl border-2 px-4 font-play text-[15.5px] font-medium disabled:opacity-40", on ? "border-[#2d1b12] shadow-[3px_3px_0_#2d1b12]" : "border-[#2d1b12]/15 bg-white hover:border-[#2d1b12]/40")}
                      style={on ? { backgroundColor: fl.ink, rotate: `${i % 2 ? 2 : -2}deg`, color: fl.ink === "#6f7cff" ? "#fff" : undefined } : undefined}
                    >
                      {on && <Check size={14} strokeWidth={3} className="mr-1 inline" aria-hidden />}
                      {v}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[13px] opacity-60">{draft.vibes.length} of 5 picked</p>
            </fieldset>
            <div>
              <label htmlFor="c3-atmos" className="font-play text-[16px] font-semibold">
                describe the room in a few words <span className="font-round text-[13px] font-normal opacity-60">(optional)</span>
              </label>
              <input
                id="c3-atmos"
                value={draft.atmosphereNote}
                onChange={(e) => set("atmosphereNote", e.target.value)}
                placeholder="warm lamps, rainy window, soft jazz"
                maxLength={120}
                className="mt-1.5 h-12 w-full rounded-2xl border-2 border-[#2d1b12]/25 bg-white px-4 text-[16px] outline-none placeholder:text-[#2d1b12]/35 focus-visible:border-[#2d1b12]"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6">
            <label htmlFor="c3-text" className="font-play text-[16px] font-semibold">
              your note
            </label>
            <textarea
              id="c3-text"
              value={draft.text}
              onChange={(e) => set("text", e.target.value)}
              rows={7}
              maxLength={REVIEW_LIMITS.textMax}
              placeholder="what made you smile? what should people know before they go?"
              aria-invalid={Boolean(err)}
              aria-describedby={`c3-text-count${err ? " c3-step-err" : ""}`}
              className="mt-1.5 w-full resize-y rounded-3xl border-2 border-[#2d1b12] bg-white p-4 text-[17px] leading-relaxed outline-none placeholder:text-[#2d1b12]/35 focus-visible:shadow-[3px_3px_0_#6f7cff]"
            />
            <p id="c3-text-count" className="mt-1 flex justify-between text-[13px] font-bold opacity-60">
              <span>{draft.text.trim().length < REVIEW_LIMITS.textMin ? `${REVIEW_LIMITS.textMin - draft.text.trim().length} more characters to go` : "looking lovely"}</span>
              <span>
                {draft.text.length}/{REVIEW_LIMITS.textMax}
              </span>
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="mt-6">
            <p className="text-[15px]">
              pick up to {REVIEW_LIMITS.photosMax} from our demo library. <b>real uploads come with the backend.</b>
            </p>
            <ul className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {DEMO_PHOTO_LIBRARY.slice(0, 16).map((p) => {
                const on = draft.photos.some((x) => x.id === p.id);
                const full = !on && draft.photos.length >= REVIEW_LIMITS.photosMax;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      disabled={full}
                      onClick={() => togglePhoto(p)}
                      aria-label={p.alt}
                      className={cx("squish relative block w-full overflow-hidden rounded-2xl border-2 disabled:opacity-40", on ? "border-[#2d1b12] shadow-[3px_3px_0_#2d1b12]" : "border-transparent hover:border-[#2d1b12]/40")}
                    >
                      <Img src={p.url} w={240} h={240} alt="" className="aspect-square w-full object-cover" />
                      {on && (
                        <span className="slap absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full border-2 border-[#2d1b12] bg-[#7cc36b]">
                          <Check size={14} strokeWidth={3} aria-hidden />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-[13px] opacity-60">
              {draft.photos.length} of {REVIEW_LIMITS.photosMax} picked
            </p>
          </div>
        )}

        {step === 4 && (
          <div className="mt-6">
            <p className="text-[15px]">totally optional. on cafe luvrs, the words matter more than the score.</p>
            <div role="group" aria-label="hearts" className="mt-5 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((n) => {
                const on = !noRate && (draft.rating ?? 0) >= n;
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={!noRate && draft.rating === n}
                    aria-label={`${n} ${n === 1 ? "heart" : "hearts"}`}
                    onClick={() => {
                      setNoRate(false);
                      set("rating", n as Review["rating"]);
                    }}
                    className="squish grid size-14 place-items-center rounded-2xl bg-white hover:bg-[#ffe3e9] md:size-16"
                  >
                    <svg key={on ? `on${draft.rating}` : "off"} viewBox="0 0 24 24" width="34" height="34" className={cx(on && "pop")} aria-hidden>
                      <path d="M12 21 C 4 15, 1 10, 4 6 C 7 2.5, 10.5 4, 12 7 C 13.5 4, 17 2.5, 20 6 C 23 10, 20 15, 12 21 Z" fill={on ? "#ff6b8b" : "#fff"} stroke="#2d1b12" strokeWidth="1.8" />
                    </svg>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-pressed={noRate}
              onClick={() => {
                setNoRate(true);
                set("rating", undefined);
              }}
              className={cx("squish mt-4 inline-flex h-11 items-center gap-2 rounded-full border-2 px-4 font-play text-[15.5px]", noRate ? "border-[#2d1b12] bg-[#2d1b12] text-[#fff6e9]" : "border-[#2d1b12]/25 bg-white hover:border-[#2d1b12]")}
            >
              {noRate && <Check size={15} strokeWidth={3} aria-hidden />} i'd rather not rate
            </button>
          </div>
        )}

        {err && (
          <p id="c3-step-err" role="alert" className="mt-4 rounded-2xl bg-white px-4 py-2.5 text-[14.5px] font-bold text-[#c2264a]">
            {err}
          </p>
        )}
      </section>

      <div className="sticky bottom-3 z-30 mt-6 flex items-center justify-between gap-3 rounded-full bg-[#fff6e9]/90 p-1.5 backdrop-blur-sm">
        <Button tone="white" onClick={() => (step ? goto(step - 1) : leave())}>
          <ArrowLeft size={17} aria-hidden /> {step ? "back" : existing ? "stop" : "cancel"}
        </Button>
        <Button tone={step === STEPS.length - 1 ? "strawberry" : "espresso"} sticker size="lg" onClick={next}>
          {step === STEPS.length - 1 ? (
            <>
              <Send size={18} aria-hidden /> {existing ? "save changes" : "send it with luv"}
            </>
          ) : (
            <>
              {step === 3 && !draft.photos.length ? "skip photos" : "next"} <ArrowRight size={18} aria-hidden />
            </>
          )}
        </Button>
      </div>

      <ConfirmDialog open={confirmLeave} onClose={() => setConfirmLeave(false)} onConfirm={() => nav(to(`cafe/${cafe.id}`))} title="toss this draft?" body="your words will float away. no hard feelings." confirmLabel="yes, toss it" sticker="cup" />
      {existing && (
        <ConfirmDialog
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => {
            remove(existing);
            nav(to(`cafe/${cafe.id}`));
          }}
          title="delete your note?"
          body={`your luv letter for ${cafe.name} will be gone. you can undo from the little bubble right after.`}
          confirmLabel="yes, delete it"
        />
      )}
    </PageWrap>
  );
}

const CONFETTI = ["#ff6b8b", "#7cc36b", "#f2b35a", "#6f7cff"];

function Success({ cafe, review, edited }: { cafe: Cafe; review: Review; edited: boolean }) {
  const { meId } = useStore();
  return (
    <PageWrap className="max-w-[640px]!">
      <section className="rise relative mt-6 overflow-hidden rounded-[36px] border-2 border-[#2d1b12] bg-[#ffb3c3] px-6 py-12 text-center shadow-[6px_6px_0_#2d1b12]" aria-labelledby="c3-yay">
        <div className="relative mx-auto grid size-32 place-items-center">
          <span className="burst absolute inset-0" aria-hidden>
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ ["--a" as string]: `${i * 30}deg`, backgroundColor: CONFETTI[i % 4], width: 12, height: 12, margin: -6, animationDelay: `${120 + (i % 3) * 60}ms` }} />
            ))}
          </span>
          <span className="slap" style={{ ["--tilt" as string]: "-8deg" }}>
            <Sticker id="heart" size={110} />
          </span>
        </div>
        <h1 id="c3-yay" className="mt-4 font-play text-[38px] leading-tight font-bold md:text-[46px]">
          {edited ? "note updated!" : "your luv letter is out!"}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-[17px]">
          {cafe.name} just got a little more loved. your note about the <b>{review.favoriteDrink}</b> is on the cafe page and your profile.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Link to={to(`cafe/${cafe.id}`)} className={btnClass("espresso", { size: "lg" })}>
            see it on {cafe.name}
          </Link>
          <Link to={to(meId === review.userId ? "me" : "")} className={btnClass("white", { size: "lg", sticker: true })}>
            visit your profile
          </Link>
        </div>
        <Sticker id="sparkle" size={48} tilt={12} className="float absolute top-6 left-6" />
        <Sticker id="cup" size={52} tilt={-14} className="absolute right-6 bottom-6" />
      </section>
    </PageWrap>
  );
}
