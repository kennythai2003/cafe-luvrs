// the journal's binding: a printed masthead nav (a table of contents sheet on mobile),
// the "write an entry" action, the page-turn wrapper and the paper-slip toaster.
import { useMemo, useState } from "react";
import { BookOpen, PenLine } from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { Img } from "../../components/Img";
import { CAFES } from "../../hooks/useSelectors";
import { useStore } from "../../store/AppStore";
import { Dialog } from "./components/Dialog";
import { Toaster } from "./components/Toaster";
import { Button } from "./components/ui";
import { issueLine, roman, to } from "./theme";
import "./journal.css";

interface JournalCtx {
  openWrite: () => void;
}
export const useJournal = () => useOutletContext<JournalCtx>();

const SECTIONS = [
  { href: to.home, label: "today's issue", hint: "entries, notes, pages", end: true },
  { href: to.search(), label: "the index", hint: "search every cafe", end: false },
  { href: to.saved, label: "bookmarks & chapters", hint: "what you kept", end: false },
  { href: to.me, label: "the author", hint: "your coffee identity", end: false },
];

export default function Layout() {
  const [contents, setContents] = useState(false);
  const [write, setWrite] = useState(false);
  const { pathname } = useLocation();
  const issue = issueLine();
  const ctx = useMemo<JournalCtx>(() => ({ openWrite: () => setWrite(true) }), []);

  return (
    <div className="cj min-h-[calc(100vh-36px)] overflow-x-clip">
      <a href="#cj-main" className="sr-only rounded-full bg-(--ink-2) px-4 py-2 text-(--paper-hi) focus:not-sr-only focus:fixed focus:top-12 focus:left-4 focus:z-[95]">
        skip to the page
      </a>
      <header className="sticky top-0 z-50 border-b border-(--rule) bg-(--paper)/95 backdrop-blur-[2px]">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-4 px-4 md:px-8">
          <Link to={to.home} className="group flex items-baseline gap-2 rounded-md" aria-label="cafe luvrs journal, today's issue">
            <span className="font-journal text-[24px] leading-none font-[480] whitespace-nowrap tracking-[-0.02em] text-(--ink) md:text-[26px]">cafe luvrs</span>
            <span className="hidden font-hand text-[20px] leading-none text-(--seal) sm:inline">journal</span>
          </Link>
          <nav aria-label="sections" className="ml-6 hidden lg:block">
            <ul className="flex items-center gap-1">
              {SECTIONS.map((s, i) => (
                <li key={s.href}>
                  <NavLink
                    to={s.href}
                    end={s.end}
                    className={({ isActive }) =>
                      `group inline-flex items-baseline gap-1.5 rounded-full px-3 py-1.5 font-journal text-[15px] transition-colors ${isActive ? "text-(--ink)" : "text-(--ink-2)/75 hover:text-(--ink)"}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="text-[12px] italic text-(--seal)/80">{roman(i + 1)}</span>
                        <span className={isActive ? "cj-underline" : ""}>{s.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden font-hand text-[19px] text-(--muted) xl:inline">
              vol. {issue.vol} · {issue.month}
            </span>
            {/* wrapped: the button's own inline-flex would override a bare `hidden` */}
            <span className="hidden sm:block">
              <Button variant="ink" size="sm" onClick={() => setWrite(true)} aria-haspopup="dialog">
                <PenLine size={15} aria-hidden /> write an entry
              </Button>
            </span>
            <Button variant="line" size="sm" onClick={() => setContents(true)} className="lg:hidden" aria-haspopup="dialog" aria-expanded={contents}>
              <BookOpen size={15} aria-hidden /> contents
            </Button>
          </div>
        </div>
      </header>

      <main id="cj-main" key={pathname} className="cj-turn">
        <Outlet context={ctx} />
      </main>

      <footer className="mt-24 border-t border-(--rule)">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-4 py-10 md:flex-row md:items-end md:px-8">
          <div>
            <p className="font-journal text-[20px] text-(--ink)">cafe luvrs journal</p>
            <p className="font-hand text-[19px] text-(--muted)">a diary of cups, shared by people who love coffee</p>
          </div>
          <p className="text-[13px] text-(--faint) md:ml-auto md:text-right">
            demo edition: everything you keep or write stays in this browser.
            <br />
            ink paintings drawn in code with anidoodle.
          </p>
        </div>
      </footer>

      {/* mobile table of contents */}
      <Dialog open={contents} onClose={() => setContents(false)} title="contents" note={`vol. ${issue.vol} · no. ${issue.no} · ${issue.month}`} variant="sheet">
        <nav aria-label="contents">
          <ol>
            {SECTIONS.map((s, i) => (
              <li key={s.href}>
                <NavLink
                  to={s.href}
                  end={s.end}
                  onClick={() => setContents(false)}
                  className={({ isActive }) => `flex items-baseline gap-2 rounded-md px-1 py-3 hover:bg-(--paper-lo) ${isActive ? "text-(--seal)" : "text-(--ink)"}`}
                >
                  <span className="w-7 font-journal text-[14px] italic text-(--seal)">{roman(i + 1)}.</span>
                  <span className="font-journal text-[20px]">{s.label}</span>
                  <span aria-hidden className="cj-leader" />
                  <span className="font-hand text-[18px] text-(--muted)">{s.hint}</span>
                </NavLink>
              </li>
            ))}
          </ol>
        </nav>
        <Button
          variant="ink"
          className="mt-4 w-full"
          onClick={() => {
            setContents(false);
            setWrite(true);
          }}
        >
          <PenLine size={16} aria-hidden /> write an entry
        </Button>
      </Dialog>

      <WriteEntryDialog open={write} onClose={() => setWrite(false)} />
      <Toaster />
      {/* floating pen on small screens, where the masthead button is hidden */}
      <button
        type="button"
        onClick={() => setWrite(true)}
        aria-label="write an entry"
        className="fixed right-4 bottom-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-(--ink-2) text-(--paper-hi) shadow-[0_10px_24px_-10px_rgba(43,29,22,.7)] transition-transform hover:bg-(--ink) active:scale-95 sm:hidden"
      >
        <PenLine size={20} aria-hidden />
      </button>
    </div>
  );
}

// choose which cafe the new entry is about
function WriteEntryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const { state, meId } = useStore();
  const written = new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId));
  const list = CAFES.filter((c) => !q.trim() || `${c.name} ${c.neighborhood} ${c.city}`.includes(q.trim().toLowerCase()));
  const go = (id: string) => {
    onClose();
    setQ("");
    nav(to.review(id));
  };
  return (
    <Dialog open={open} onClose={onClose} title="write an entry" note="which cafe is this page about?">
      <label htmlFor="cj-write-q" className="sr-only">
        find a cafe
      </label>
      <input id="cj-write-q" data-autofocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="type a cafe or neighborhood…" className="cj-line-input font-journal text-[17px]" />
      <ul className="mt-3">
        {list.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => go(c.id)} className="flex w-full items-center gap-3 rounded-md px-1 py-2.5 text-left hover:bg-(--paper-lo)">
              <Img src={c.photos[0].url} w={96} h={96} alt="" className="cj-photo h-11 w-11 shrink-0 object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-journal text-[17px] text-(--ink)">{c.name}</span>
                <span className="block truncate text-[13px] text-(--faint)">
                  {c.neighborhood}, {c.city}
                </span>
              </span>
              {written.has(c.id) && <span className="font-hand text-[18px] text-(--seal)">edit yours</span>}
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="py-6 text-center font-journal italic text-(--muted)">no cafe by that name in the journal yet</li>}
      </ul>
    </Dialog>
  );
}
