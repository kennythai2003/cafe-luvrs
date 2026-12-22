// "share a visit": the tab bar's centre button opens a cafe picker sheet, then the photo-first
// composer (cafe/:cafeId/review). The cafe you are looking at, if any, is offered first.
import { Check, ChevronRight, Search } from "lucide-react";
import { createContext, useCallback, useContext, useId, useMemo, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sheet } from "../../../components/app";
import { Img } from "../../../components/Img";
import { CAFES, getCafe } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import type { Cafe } from "../../../types";
import { base, to } from "../theme";
import { SheetTitle } from "./ui";

interface Ctx {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}
const ShareCtx = createContext<Ctx | null>(null);

export function useShareVisit() {
  const v = useContext(ShareCtx);
  if (!v) throw new Error("useShareVisit outside ShareVisitProvider");
  return v;
}

export function ShareVisitProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ isOpen, open, close }), [isOpen, open, close]);
  return <ShareCtx.Provider value={value}>{children}</ShareCtx.Provider>;
}

/** navigate to the composer, remembering we came from a cafe so "share" can simply go back */
export function useOpenComposer() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  return useCallback(
    (cafeId: string) => nav(to.review(cafeId), { state: { fromCafe: pathname === to.cafe(cafeId) } }),
    [nav, pathname],
  );
}

export function ShareVisitSheet() {
  const { isOpen, close } = useShareVisit();
  const { state, meId } = useStore();
  const { pathname } = useLocation();
  const openComposer = useOpenComposer();
  const [q, setQ] = useState("");
  const id = useId();

  const here = useMemo(() => {
    const m = pathname.match(new RegExp(`^${base}/cafe/([^/]+)`));
    return m ? getCafe(m[1]) : undefined;
  }, [pathname]);
  const visited = useMemo(() => new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId)), [state.reviews, meId]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const xs = s ? CAFES.filter((c) => `${c.name} ${c.neighborhood} ${c.city}`.includes(s)) : CAFES;
    return here && !s ? [here, ...xs.filter((c) => c.id !== here.id)] : xs;
  }, [q, here]);

  const pick = (c: Cafe) => {
    close();
    setQ("");
    openComposer(c.id);
  };

  return (
    <Sheet
      open={isOpen}
      onClose={() => {
        close();
        setQ("");
      }}
      full
      title="share a visit"
      header={
        <div>
          <SheetTitle title="share a visit" kicker="step one: where were you?" />
          <div className="px-4 pb-3">
            <label htmlFor={id} className="sr-only">
              find the cafe
            </label>
            <div className="flex h-11 items-center gap-2 rounded-xl bg-(--linen-2) px-3">
              <Search size={17} className="text-(--violet)" aria-hidden />
              <input
                id={id}
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="a cafe or a neighborhood"
                className="min-w-0 flex-1 bg-transparent text-[16px] placeholder:text-(--ink-2)/65 focus:outline-none"
              />
            </div>
          </div>
        </div>
      }
    >
      <ul className="px-2 pb-[calc(12px+var(--app-safe-bottom))]">
        {list.length === 0 && <li className="px-4 py-10 text-center font-paint text-[22px] italic text-(--ink-2)">no cafe by that name, yet</li>}
        {list.map((c, i) => {
          const been = visited.has(c.id);
          return (
            <li key={c.id}>
              <button type="button" onClick={() => pick(c)} className="app-pressable flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left">
                <Img src={c.photos[0].url} w={120} h={120} alt="" className="h-14 w-14 shrink-0 rounded-[3px] object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-paint text-[20px] leading-tight font-semibold italic">{c.name}</span>
                  <span className="block truncate text-[12px] text-(--ink-2)">
                    {here?.id === c.id && i === 0 ? "the cafe you're looking at · " : ""}
                    {c.neighborhood}, {c.city}
                  </span>
                </span>
                {been ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-(--gold)/60 px-2 py-1 text-[11px] font-semibold">
                    <Check size={12} aria-hidden /> edit yours
                  </span>
                ) : (
                  <ChevronRight size={18} className="text-(--ink-2)/60" aria-hidden />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
