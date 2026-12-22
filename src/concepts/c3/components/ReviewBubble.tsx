// a "luvr note": a speech-bubble review with a favourite-drink sticker, optional hearts and photos
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import { timeAgo } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Review } from "../../../types";
import { Sticker, tiltFor } from "../stickers";
import { FLAVOUR, flavourOf, to } from "../theme";
import { Lightbox } from "./Lightbox";
import { ConfirmDialog } from "./overlay";
import { Avatar, Hearts, btnClass } from "./ui";

export function useDeleteReview() {
  const { deleteReview, restoreReview } = useStore();
  const { toast } = useToasts();
  return (r: Review) => {
    deleteReview(r.id);
    toast("note deleted. it's okay, feelings change", {
      tone: "info",
      action: { label: "undo", onClick: () => restoreReview(r) },
      ms: 5000,
    });
  };
}

export function ReviewBubble({ review, show = "user" }: { review: Review; show?: "user" | "cafe" }) {
  const { meId } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const remove = useDeleteReview();
  const user = getUser(review.userId)!;
  const cafe = getCafe(review.cafeId)!;
  const mine = review.userId === meId;
  const f = FLAVOUR[flavourOf(review.id)];
  const tilt = tiltFor(review.id, 5);

  return (
    <article className="flex flex-col">
      <div className="bubble-tail relative rounded-3xl border-2 border-[#2d1b12] p-5" style={{ backgroundColor: mine ? "#fffdf8" : f.tint }}>
        <div className="absolute -top-5 right-4 inline-flex max-w-[75%] items-center gap-1.5 rounded-full border-2 border-[#2d1b12] py-1 pr-3 pl-1 font-play text-[14px] font-semibold shadow-[2px_2px_0_#2d1b12]" style={{ backgroundColor: f.ink, rotate: `${tilt}deg`, color: f.ink === "#6f7cff" ? "#fff" : undefined }}>
          <Sticker id="cup" size={26} />
          <span className="truncate">
            <span className="sr-only">favourite drink: </span>
            {review.favoriteDrink}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
          {review.rating ? <Hearts value={review.rating} /> : <span className="text-[12.5px] font-bold opacity-55">no rating, just luv</span>}
          {review.vibes.slice(0, 3).map((v) => (
            <span key={v} className="rounded-full bg-white/80 px-2 py-0.5 text-[12px] font-bold">
              {v}
            </span>
          ))}
        </div>
        <p className="mt-3 text-[16px] leading-relaxed">{review.text}</p>
        {review.atmosphereNote && <p className="mt-2 text-[14.5px] opacity-75">the vibe: {review.atmosphereNote}</p>}
        {review.recommendation && (
          <p className="mt-3 rounded-2xl bg-white/80 px-3 py-2 text-[14.5px]">
            <b className="font-play">pro tip:</b> {review.recommendation}
          </p>
        )}
        {review.photos.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {review.photos.map((p, i) => (
              <li key={p.id}>
                <button type="button" onClick={() => setLightbox(i)} aria-label={`open photo: ${p.alt}`} className="lift block overflow-hidden rounded-2xl border-2 border-[#2d1b12]" style={{ rotate: `${i % 2 ? 2 : -2}deg` }}>
                  <Img src={p.url} w={200} h={200} alt="" className="size-20 object-cover md:size-24" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 pl-2">
        {show === "user" ? (
          <Link to={to(mine ? "me" : `people/${user.id}`)} className="squish inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1 hover:bg-[#2d1b12]/[0.06]">
            <Avatar user={user} size={34} ring="#2d1b12" />
            <span className="font-play text-[15px] font-semibold">{mine ? "you" : user.name}</span>
          </Link>
        ) : (
          <Link to={to(`cafe/${cafe.id}`)} className="squish inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1 hover:bg-[#2d1b12]/[0.06]">
            <Img src={cafe.photos[0].url} w={80} h={80} alt="" className="size-[34px] rounded-full border-2 border-[#2d1b12] object-cover" />
            <span className="font-play text-[15px] font-semibold">{cafe.name}</span>
          </Link>
        )}
        <span className="text-[13px] opacity-55">
          {timeAgo(review.createdAt)}
          {review.updatedAt ? " · edited" : ""}
        </span>
        {mine && (
          <span className="ml-auto flex gap-1">
            <Link to={to(`cafe/${review.cafeId}/review`)} className={btnClass("ghost", { size: "sm" })}>
              <Pencil size={15} aria-hidden /> edit
            </Link>
            <button type="button" onClick={() => setConfirm(true)} className={`${btnClass("ghost", { size: "sm" })} text-[#c2264a] hover:bg-[#ffe3e9]`}>
              <Trash2 size={15} aria-hidden /> delete
            </button>
          </span>
        )}
      </div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={() => remove(review)} title="delete this note?" body={`your luv letter for ${cafe.name} will disappear from the cafe and your profile. you can undo right after.`} confirmLabel="yes, delete it" />
      {lightbox !== null && <Lightbox photos={review.photos} start={lightbox} onClose={() => setLightbox(null)} title={`${mine ? "your" : `${user.name}'s`} photos`} />}
    </article>
  );
}
