// the big "+" opens this: pick which cafe your luv letter is for
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import { Img } from "../../../components/Img";
import { CAFES } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { FLAVOUR, flavourOf, to } from "../theme";
import { Dialog } from "./overlay";

export function CafePickerSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const { state, meId } = useStore();
  const reviewed = useMemo(() => new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId)), [state.reviews, meId]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return CAFES.filter((c) => !s || `${c.name} ${c.neighborhood} ${c.city}`.includes(s));
  }, [q]);

  return (
    <Dialog open={open} onClose={onClose} title="write a luv letter" sticker="heart" wide>
      <p className="text-[15px] text-[#2d1b12]/70">which cafe stole your heart?</p>
      <label htmlFor="c3-pick-q" className="sr-only">
        find a cafe
      </label>
      <div className="relative mt-3">
        <Search size={18} className="absolute top-1/2 left-4 -translate-y-1/2 opacity-50" aria-hidden />
        <input
          id="c3-pick-q"
          data-autofocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="find a cafe by name or area"
          className="h-12 w-full rounded-full border-2 border-[#2d1b12] bg-white pr-4 pl-11 text-[16px] outline-none placeholder:text-[#2d1b12]/40 focus-visible:shadow-[3px_3px_0_#6f7cff]"
        />
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {list.map((c) => (
          <li key={c.id}>
            <Link
              to={to(`cafe/${c.id}/review`)}
              onClick={onClose}
              className="lift flex items-center gap-3 rounded-2xl p-2 pr-3"
              style={{ backgroundColor: FLAVOUR[flavourOf(c.id)].tint }}
            >
              <Img src={c.photos[0].url} w={120} h={120} alt="" className="size-14 rounded-xl border-2 border-[#2d1b12] object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-play text-[16px] font-semibold">{c.name}</span>
                <span className="block truncate text-[13px] opacity-65">
                  {c.neighborhood}, {c.city}
                </span>
              </span>
              {reviewed.has(c.id) && <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11.5px] font-extrabold">edit yours</span>}
            </Link>
          </li>
        ))}
      </ul>
      {!list.length && <p className="py-8 text-center font-play text-[17px]">no cafe called “{q}” yet. try a neighborhood?</p>}
    </Dialog>
  );
}
