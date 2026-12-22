import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Img } from "../../../components/Img";
import { CAFES, useCafeReviews } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import type { Cafe } from "../../../types";
import { input, press, to } from "../theme";
import { Sheet } from "./Sheet";

function PickRow({ cafe, onPick }: { cafe: Cafe; onPick: (c: Cafe) => void }) {
  const { mine } = useCafeReviews(cafe.id);
  return (
    <li>
      <button type="button" onClick={() => onPick(cafe)} className={`-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-[#f2f1ef] ${press}`}>
        <Img src={cafe.photos[0].url} w={88} h={88} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" placeholder="#ecebe9" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[20px] leading-tight">{cafe.name}</span>
          <span className="block text-[12px] text-[#6b6b6b]">
            {cafe.neighborhood}, {cafe.city}
          </span>
        </span>
        {mine && <span className="shrink-0 text-[12px] text-[#1f6f4a]">edit yours</span>}
      </button>
    </li>
  );
}

// the global "review" action: pick a cafe first, then open its composer
export function ReviewPicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const { state, meId } = useStore();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const reviewed = new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId));
    // saved-but-not-reviewed first: those are the likeliest next reviews
    const ranked = [...CAFES].sort((a, b) => Number(Boolean(state.saved[b.id]) && !reviewed.has(b.id)) - Number(Boolean(state.saved[a.id]) && !reviewed.has(a.id)));
    return s ? ranked.filter((c) => `${c.name} ${c.neighborhood} ${c.city}`.includes(s)) : ranked;
  }, [q, state.saved, state.reviews, meId]);

  return (
    <Sheet open={open} onClose={onClose} title="write a review" description="which cafe are you sharing?">
      <div className="relative">
        <Search size={16} strokeWidth={1.75} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a3a3a3]" aria-hidden />
        <label htmlFor="c2-pick" className="sr-only">
          find a cafe
        </label>
        <input id="c2-pick" data-autofocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="find a cafe" className={`${input} pl-10`} />
      </div>
      <ul className="mt-3">
        {list.map((c) => (
          <PickRow
            key={c.id}
            cafe={c}
            onPick={(cafe) => {
              onClose();
              nav(to(`cafe/${cafe.id}/review`));
            }}
          />
        ))}
        {!list.length && <li className="py-8 text-center text-[14px] text-[#6b6b6b]">no cafe matches “{q}”</li>}
      </ul>
    </Sheet>
  );
}
