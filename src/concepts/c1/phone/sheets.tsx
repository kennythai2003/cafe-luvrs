// bottom sheets shared by several screens: pick a cafe to write about, file a cafe under
// chapters, and the chapter form (new / rename).
import { createContext, useContext, useState } from "react";
import { Check, Lock, Plus, Search as SearchIcon, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Img } from "../../../components/Img";
import { CAFES, useCollections } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe, Collection } from "../../../types";
import { roman, to } from "../theme";
import { PaperSheet, cx, pbtn } from "./ui";

// ---------------------------------------------------------------- the pen (write an entry)
interface PenCtx {
  openWrite: () => void;
}
export const Pen = createContext<PenCtx>({ openWrite: () => {} });
export const usePen = () => useContext(Pen);

/** "write an entry": which cafe is the page about? then the composer slides up */
export function WriteSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const { state, meId } = useStore();
  const written = new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId));
  const needle = q.trim().toLowerCase();
  const list = CAFES.filter((c) => !needle || `${c.name} ${c.neighborhood} ${c.city}`.toLowerCase().includes(needle));
  const go = (id: string) => {
    onClose();
    setQ("");
    nav(to.review(id));
  };
  return (
    <PaperSheet open={open} onClose={onClose} title="write an entry" note="which cafe is this page about?" full>
      <div className="sticky top-0 z-10 bg-(--paper-hi) px-4 pt-3 pb-2">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (list.length === 1) go(list[0].id);
            else (document.activeElement as HTMLElement | null)?.blur();
          }}
          className="flex h-12 items-center gap-2 rounded-xl bg-(--paper-lo) px-3"
        >
          <SearchIcon size={18} aria-hidden className="shrink-0 text-(--muted)" />
          <label htmlFor="cjp-write-q" className="sr-only">
            find a cafe
          </label>
          <input
            id="cjp-write-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="a cafe or neighborhood…"
            enterKeyHint="search"
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent font-journal text-[17px] text-(--ink) outline-none placeholder:italic placeholder:text-[#ad9a83] [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="clear" className="-mr-2 grid h-11 w-11 place-items-center rounded-full text-(--muted) active:bg-(--paper)">
              <X size={16} aria-hidden />
            </button>
          )}
        </form>
      </div>
      <ul className="px-2 pb-[calc(16px+var(--app-safe-bottom))]">
        {list.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => go(c.id)} className="cjp-row flex min-h-[64px] w-full items-center gap-3 rounded-xl px-2 py-2 text-left">
              <Img src={c.photos[0].url} w={110} h={110} alt="" className="cj-photo h-12 w-12 shrink-0 rounded-[4px] object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-journal text-[17px] text-(--ink)">{c.name}</span>
                <span className="block truncate text-[13.5px] text-(--faint)">
                  {c.neighborhood}, {c.city}
                </span>
              </span>
              {written.has(c.id) && <span className="shrink-0 font-hand text-[19px] text-(--seal)">edit yours</span>}
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="px-4 py-10 text-center font-journal text-[17px] italic text-(--muted)">no cafe by that name in the journal yet</li>}
      </ul>
    </PaperSheet>
  );
}

// ---------------------------------------------------------------- file under…
export function FileUnderSheet({ cafe, open, onClose }: { cafe: Cafe; open: boolean; onClose: () => void }) {
  const mine = useCollections();
  const { toggleInCollection, createCollection } = useStore();
  const { toast } = useToasts();
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  const create = () => {
    const n = name.trim().toLowerCase();
    if (!n) return setErr("give the chapter a name first");
    if (mine.some((c) => c.name === n)) return setErr("you already have a chapter by that name");
    const c = createCollection({ name: n, description: "", emoji: "☕", isPublic: true, cafeIds: [cafe.id] });
    setName("");
    setErr("");
    (document.activeElement as HTMLElement | null)?.blur();
    toast(`new chapter "${c.name}", with ${cafe.name} filed in it`);
  };

  return (
    <PaperSheet
      open={open}
      onClose={onClose}
      title="file under…"
      note={`${cafe.name}: pick its chapters`}
      footer={
        <button type="button" className={pbtn("ink", "w-full")} onClick={onClose}>
          done
        </button>
      }
    >
      {mine.length === 0 ? (
        <p className="px-5 pt-4 font-journal text-[16px] italic text-(--muted)">no chapters yet. your first one starts below.</p>
      ) : (
        <ul className="px-2 pt-2">
          {mine.map((c, i) => {
            const on = c.cafeIds.includes(cafe.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => {
                    const now = toggleInCollection(c.id, cafe.id);
                    toast(now ? `filed under "${c.name}"` : `taken out of "${c.name}"`, { tone: now ? "success" : "info", action: { label: "undo", onClick: () => toggleInCollection(c.id, cafe.id) } });
                  }}
                  className="cjp-row flex min-h-[60px] w-full items-center gap-3 rounded-xl px-3 text-left"
                >
                  <span className="w-7 shrink-0 font-journal text-[14px] italic text-(--seal)">{roman(i + 1)}.</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 font-journal text-[17px] text-(--ink)">
                      <span className="truncate">{c.name}</span>
                      {!c.isPublic && <Lock size={12} aria-label="private" className="shrink-0 text-(--faint)" />}
                    </span>
                    <span className="text-[13px] text-(--faint)">
                      {c.cafeIds.length} {c.cafeIds.length === 1 ? "page" : "pages"}
                    </span>
                  </span>
                  <span className="cjp-check" data-on={on} aria-hidden>
                    <Check size={16} strokeWidth={3} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          create();
        }}
        className="mx-4 mt-3 mb-4 rounded-xl bg-(--paper-lo) p-3"
      >
        <label htmlFor="cjp-new-chapter" className="font-hand text-[20px] text-(--muted)">
          a new chapter
        </label>
        <div className="mt-1 flex items-center gap-2">
          <input
            id="cjp-new-chapter"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErr("");
            }}
            maxLength={40}
            enterKeyHint="done"
            autoComplete="off"
            placeholder="e.g. rainy day cafes"
            className="cj-line-input h-11 min-w-0 flex-1 font-journal text-[17px]"
            aria-invalid={Boolean(err)}
            aria-describedby={err ? "cjp-new-chapter-err" : undefined}
          />
          <button type="submit" className={pbtn("line", "h-11 px-4")}>
            <Plus size={16} aria-hidden /> start
          </button>
        </div>
        {err && (
          <p id="cjp-new-chapter-err" className="mt-1 font-hand text-[19px] text-(--seal)">
            {err}
          </p>
        )}
      </form>
    </PaperSheet>
  );
}

// ---------------------------------------------------------------- chapter form
export interface ChapterData {
  name: string;
  description: string;
  isPublic: boolean;
}

export function ChapterSheet({
  open,
  onClose,
  title,
  submitLabel,
  initial,
  taken,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  submitLabel: string;
  initial?: Pick<Collection, "name" | "description" | "isPublic">;
  taken: string[];
  onSubmit: (d: ChapterData) => void;
}) {
  return (
    <PaperSheet open={open} onClose={onClose} title={title} note="a chapter groups cafes the way you think about them">
      {/* remount each time so the fields start from `initial` */}
      {open && <ChapterFields initial={initial} taken={taken} submitLabel={submitLabel} onSubmit={onSubmit} />}
    </PaperSheet>
  );
}

function ChapterFields({ initial, taken, submitLabel, onSubmit }: { initial?: Pick<Collection, "name" | "description" | "isPublic">; taken: string[]; submitLabel: string; onSubmit: (d: ChapterData) => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [desc, setDesc] = useState(initial?.description ?? "");
  const [isPublic, setPublic] = useState(initial?.isPublic ?? true);
  const [err, setErr] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const n = name.trim().toLowerCase();
        if (!n) return setErr("every chapter needs a title");
        if (taken.includes(n)) return setErr("there's already a chapter with that title");
        onSubmit({ name: n, description: desc.trim().toLowerCase(), isPublic });
      }}
      className="space-y-5 px-5 pt-4 pb-[calc(16px+var(--app-safe-bottom))]"
    >
      <div>
        <label htmlFor="cjp-ch-name" className="font-hand text-[20px] text-(--muted)">
          title
        </label>
        <input
          id="cjp-ch-name"
          data-autofocus
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErr("");
          }}
          maxLength={40}
          enterKeyHint="next"
          autoComplete="off"
          placeholder="e.g. rainy sundays"
          className="cj-line-input h-12 font-journal text-[21px]"
          aria-invalid={Boolean(err)}
          aria-describedby={err ? "cjp-ch-err" : undefined}
        />
        {err && (
          <p id="cjp-ch-err" className="mt-1 font-hand text-[19px] text-(--seal)">
            {err}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="cjp-ch-desc" className="font-hand text-[20px] text-(--muted)">
          a line about it <span className="text-(--faint)">(optional)</span>
        </label>
        <input
          id="cjp-ch-desc"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          maxLength={90}
          enterKeyHint="done"
          autoComplete="off"
          placeholder="what ties these cafes together?"
          className="cj-line-input h-12 font-journal text-[17px] italic"
        />
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={isPublic}
        onClick={() => setPublic((p) => !p)}
        className="cjp-row -mx-2 flex min-h-[56px] w-[calc(100%+16px)] items-center gap-3 rounded-xl px-2 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-journal text-[16px] text-(--ink)">{isPublic ? "public" : "private"}</span>
          <span className="block text-[13.5px] text-(--muted)">{isPublic ? "others can read it on your author page" : "only you can see this chapter"}</span>
        </span>
        <span aria-hidden className={cx("relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors", isPublic ? "bg-(--seal)" : "bg-(--rule)")}>
          <span className={cx("absolute top-[3px] h-6 w-6 rounded-full bg-(--paper-hi) shadow transition-[left]", isPublic ? "left-[23px]" : "left-[3px]")} />
        </span>
      </button>
      <button type="submit" className={pbtn("ink", "w-full")}>
        {submitLabel}
      </button>
    </form>
  );
}
