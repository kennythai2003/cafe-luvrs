// discover: a compact bar with the wordmark, a segmented wall filter, the painted terrace as a
// framed hero that paints itself once, a snapping shelf of moods and a two-column wall of photos.
import { Search } from "lucide-react";
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { AppBar, BarButton, BottomSpacer, PullToRefresh, Screen, Segmented } from "../../../../components/app";
import { ArtCanvas, brokenTerrace } from "../../../../art";
import { Img } from "../../../../components/Img";
import { CAFES } from "../../../../hooks/useSelectors";
import { useToasts } from "../../../../store/Toasts";
import { Dab, Dabs } from "../../components/Dabs";
import { MOODS, dabFor, to } from "../../theme";
import { useWallItems, type WallMode } from "../data";
import { Masonry } from "../Masonry";
import { SectionHead, Wordmark } from "../ui";

// the terrace paints itself stroke by stroke the first time only; after that it hangs finished
const PAINTED = "cafe-luvrs:c4p:terrace-painted";
function usePaintOnce() {
  const [first] = useState(() => {
    try {
      return !localStorage.getItem(PAINTED);
    } catch {
      return false;
    }
  });
  const done = useCallback(() => {
    try {
      localStorage.setItem(PAINTED, "1");
    } catch {
      /* private mode: it will simply paint again next time */
    }
  }, []);
  return { animate: first, done };
}

function Hero() {
  const { animate, done } = usePaintOnce();
  return (
    <figure className="mx-4 mt-3">
      <div className="rounded-[4px] bg-[#2d2a45] p-2 shadow-[0_24px_44px_-26px_rgba(36,33,58,.8)]">
        <ArtCanvas piece={brokenTerrace} animate={animate} onDone={done} label="an impressionist oil painting of a cafe terrace in the morning, in dabs of orange, violet and gold" className="w-full bg-(--linen-2)" />
      </div>
      <figcaption className="mt-2.5 flex items-start gap-3 px-1">
        <div className="min-w-0 flex-1">
          <p className="font-paint text-[22px] leading-tight font-semibold italic">look first, then go.</p>
          <p className="text-[12px] text-(--ink-2)">the terrace, morning · oil on linen, painted in code by anidoodle</p>
        </div>
        <Link to={to.search()} className="p-press mt-0.5 inline-flex h-11 shrink-0 items-center rounded-full bg-(--ink) px-4 text-[13px] font-semibold text-(--linen) active:bg-(--violet)">
          browse
        </Link>
      </figcaption>
    </figure>
  );
}

function MoodShelf() {
  return (
    <section className="mt-9" aria-labelledby="c4p-moods">
      <SectionHead id="c4p-moods" title="by mood" kicker="the feeling of a room" set="sun" />
      <ul className="app-shelf mt-3.5 pb-1">
        {MOODS.map((m) => {
          const n = CAFES.filter((c) => c.atmosphere.includes(m.mood)).length;
          return (
            <li key={m.mood} className="w-[142px]">
              <Link to={to.search(`vibe=${encodeURIComponent(m.mood)}`)} className="p-photo p-press block">
                <span className="block overflow-hidden rounded-[3px] bg-(--linen-2)">
                  <Img src={m.photo.url} w={300} h={380} alt="" className="aspect-[3/4] w-full object-cover" />
                </span>
                <span className="mt-2 flex items-center gap-1.5 px-0.5">
                  <Dab color={dabFor(m.mood)} />
                  <span className="truncate font-paint text-[18px] leading-tight font-semibold italic">{m.mood}</span>
                </span>
                <span className="block px-0.5 text-[11px] text-(--ink-2)">{n} cafes</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const MODES: Array<{ value: WallMode; label: string }> = [
  { value: "for you", label: "for you" },
  { value: "rooms", label: "rooms" },
  { value: "from visitors", label: "from visitors" },
];

export default function DiscoverScreen() {
  const [mode, setMode] = useState<WallMode>("for you");
  const [seed, setSeed] = useState(0);
  const items = useWallItems(mode, seed);
  const { toast } = useToasts();
  const refresh = useCallback(() => {
    setSeed((s) => s + 1);
    toast("the wall has been rehung", { tone: "info", ms: 2400 });
  }, [toast]);

  return (
    <Screen>
      <AppBar leading={<Wordmark />} actions={<BarButton label="search cafes" to={to.search()}><Search size={22} aria-hidden /></BarButton>} />
      <PullToRefresh onRefresh={refresh} label="rehanging the wall">
        <div className="p-sticky px-4 pt-1 pb-2.5">
          <Segmented label="show on the wall" value={mode} onChange={setMode} options={MODES} />
        </div>
        {mode === "for you" && (
          <>
            <Hero />
            <MoodShelf />
          </>
        )}
        <section className="mt-8" aria-labelledby="c4p-wall">
          <SectionHead
            id="c4p-wall"
            title={mode === "rooms" ? "the rooms" : mode === "from visitors" ? "from visitors" : "the wall"}
            kicker={`${items.length} photos · pull down to rehang`}
            set="dusk"
          />
          <div className="mt-3.5">
            {items.length ? (
              <Masonry key={`${mode}-${seed}`} items={items} label="photos" />
            ) : (
              <p className="px-6 py-10 text-center font-paint text-[22px] italic text-(--ink-2)">
                <Dabs set="rose" count={4} size={40} className="mx-auto mb-3" />
                no visitor photos yet
              </p>
            )}
          </div>
        </section>
        <BottomSpacer />
      </PullToRefresh>
    </Screen>
  );
}
