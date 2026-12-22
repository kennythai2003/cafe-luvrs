// the two things you do with a page: keep it (save) and file it under a chapter (collections).
import { useState } from "react";
import { Bookmark, BookmarkCheck, Check, FolderPlus, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useCollections } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe } from "../../../types";
import { roman, to } from "../theme";
import { Dialog } from "./Dialog";
import { Button, btn } from "./ui";

// "keep this page": saving presses an ink stamp, with an undo slip
export function KeepButton({ cafe, compact = false, className = "" }: { cafe: Cafe; compact?: boolean; className?: string }) {
  const { isSaved, toggleSave } = useStore();
  const { toast } = useToasts();
  const [press, setPress] = useState(0);
  const kept = isSaved(cafe.id);

  const onClick = () => {
    const now = toggleSave(cafe.id);
    setPress((n) => n + 1);
    toast(now ? `kept ${cafe.name} in your bookmarks` : `${cafe.name} taken out of your bookmarks`, {
      tone: now ? "success" : "info",
      action: { label: "undo", onClick: () => toggleSave(cafe.id) },
    });
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={kept}
        aria-label={kept ? `kept: ${cafe.name}. remove from bookmarks` : `keep ${cafe.name}`}
        className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors ${
          kept ? "border-(--seal) bg-(--seal) text-(--paper-hi) hover:bg-[#9e2c23]" : "border-(--ink-2)/30 text-(--ink-2) hover:border-(--ink-2) hover:bg-(--paper-lo)"
        } ${className}`}
      >
        <span key={press} className={press ? "cj-stamp-press" : ""}>
          {kept ? <BookmarkCheck size={17} aria-hidden /> : <Bookmark size={17} aria-hidden />}
        </span>
      </button>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-pressed={kept} className={`${btn(kept ? "seal" : "line")} ${className}`}>
      <span key={press} className={`inline-flex items-center gap-2 ${press ? "cj-stamp-press" : ""}`}>
        {kept ? <BookmarkCheck size={17} aria-hidden /> : <Bookmark size={17} aria-hidden />}
        {kept ? "kept" : "keep this page"}
      </span>
    </button>
  );
}

// "file under...": toggle this cafe in your chapters, or start a new one
export function FileUnderButton({ cafe, className = "" }: { cafe: Cafe; className?: string }) {
  const [open, setOpen] = useState(false);
  const mine = useCollections();
  const count = mine.filter((c) => c.cafeIds.includes(cafe.id)).length;
  return (
    <>
      <Button variant="line" onClick={() => setOpen(true)} className={className} aria-haspopup="dialog">
        <FolderPlus size={17} aria-hidden />
        file under…
        {count > 0 && <span className="font-hand text-[18px] leading-none text-(--seal)">{count}</span>}
      </Button>
      <FileUnderDialog cafe={cafe} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function FileUnderDialog({ cafe, open, onClose }: { cafe: Cafe; open: boolean; onClose: () => void }) {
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
    toast(`started a new chapter, "${c.name}", with ${cafe.name} in it`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`file ${cafe.name} under…`}
      note="pick a chapter, or start a new one"
      footer={
        <>
          <Link to={to.saved} className={btn("ghost", "sm")}>
            see all chapters
          </Link>
          <Button size="sm" onClick={onClose}>
            done
          </Button>
        </>
      }
    >
      {mine.length === 0 ? (
        <p className="mb-4 font-journal italic text-(--muted)">no chapters yet. your first one starts below.</p>
      ) : (
        <ul className="mb-5 divide-y divide-(--rule)">
          {mine.map((c, i) => {
            const on = c.cafeIds.includes(cafe.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    const now = toggleInCollection(c.id, cafe.id);
                    toast(now ? `filed under "${c.name}"` : `taken out of "${c.name}"`, { tone: now ? "success" : "info", action: { label: "undo", onClick: () => toggleInCollection(c.id, cafe.id) } });
                  }}
                  className="group flex w-full items-center gap-3 rounded-md px-1 py-3 text-left hover:bg-(--paper-lo)"
                >
                  <span className="w-7 font-journal text-[14px] italic text-(--seal)">{roman(i + 1)}.</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-journal text-[17px] text-(--ink)">{c.name}</span>
                    <span className="text-[13px] text-(--faint)">
                      {c.cafeIds.length} {c.cafeIds.length === 1 ? "page" : "pages"} · {c.isPublic ? "public" : "private"}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className={`grid h-7 w-7 place-items-center rounded-[4px] border-[1.5px] transition-colors ${on ? "border-(--seal) bg-(--seal) text-(--paper-hi)" : "border-(--ink-2)/35 text-transparent group-hover:border-(--ink-2)"}`}
                  >
                    <Check size={15} strokeWidth={3} />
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
        className="rounded-lg bg-(--paper-lo) p-3"
      >
        <label htmlFor="cj-new-chapter" className="font-hand text-[19px] text-(--muted)">
          a new chapter
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="cj-new-chapter"
            data-autofocus={mine.length === 0 ? "" : undefined}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErr("");
            }}
            maxLength={40}
            placeholder="e.g. rainy day cafes"
            className="cj-line-input min-w-0 flex-1 font-journal text-[16px]"
            aria-invalid={Boolean(err)}
            aria-describedby={err ? "cj-new-chapter-err" : undefined}
          />
          <Button type="submit" size="sm" variant="ink">
            <Plus size={15} aria-hidden /> start
          </Button>
        </div>
        {err && (
          <p id="cj-new-chapter-err" className="mt-1 font-hand text-[18px] text-(--seal)">
            {err}
          </p>
        )}
      </form>
    </Dialog>
  );
}
