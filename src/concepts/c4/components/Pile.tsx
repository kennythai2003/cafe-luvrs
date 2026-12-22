import { Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { getCafe, getUser } from "../../../hooks/useSelectors";
import { plural } from "../../../lib/format";
import type { Collection } from "../../../types";
import { to } from "../theme";
import { Dabs } from "./Dabs";

// A collection drawn as a pile of prints: up to three cafe photos, slightly rotated, which fan out
// on hover. Empty collections show a stack of blank linen cards with a dab.
export function PileArt({ collection, className = "" }: { collection: Collection; className?: string }) {
  const photos = collection.cafeIds
    .map((id) => getCafe(id)?.photos[0])
    .filter(Boolean)
    .slice(0, 3);
  const rot = ["-rotate-6", "rotate-[5deg]", "rotate-0"];
  return (
    <div className={`pile relative aspect-[4/5] ${className}`} aria-hidden>
      {[0, 1, 2].map((i) => {
        const p = photos[photos.length - 1 - i] ?? photos[0];
        return (
          <div key={i} className={`absolute inset-[6%] ${rot[i]} bg-white p-[5%] pb-[14%] shadow-[0_8px_22px_-10px_rgba(36,33,58,.5)]`}>
            {p ? (
              <Img src={p.url} w={360} h={400} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center bg-(--linen-2)">
                {i === 2 && <Dabs set="sun" count={4} size={40} />}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Pile({ collection, showOwner = true }: { collection: Collection; showOwner?: boolean }) {
  const owner = getUser(collection.ownerId);
  return (
    <Link to={to.collection(collection.id)} className="pile-host group block rounded-md p-1 outline-offset-4">
      <PileArt collection={collection} />
      <div className="mt-2 px-1 text-center">
        <p className="font-paint text-[21px] leading-tight font-medium italic group-hover:text-(--violet)">
          {collection.name}
          {!collection.isPublic && <Lock size={13} className="ml-1.5 inline -translate-y-0.5 text-(--ink-2)" aria-label="private" />}
        </p>
        <p className="mt-0.5 font-manrope text-[12px] text-(--ink-2)">
          {plural(collection.cafeIds.length, "cafe")}
          {showOwner && owner && ` · ${owner.id === "u-me" ? "yours" : owner.name}`}
        </p>
      </div>
    </Link>
  );
}
