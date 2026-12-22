// bottom sheets shared by several phone screens: add to list, the review cafe picker, list name /
// privacy editor, people lists and the city menu.
import { Check, Lock, Plus, Search, X } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Sheet } from "../../../components/app";
import { Img } from "../../../components/Img";
import { CAFES, useCollections } from "../../../hooks/useSelectors";
import { plural } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe, Collection, User } from "../../../types";
import { useSaveToggle } from "../components/useSaveToggle";
import { to } from "../theme";
import { PersonRow } from "./rows";
import { CheckDot, Group, Row, SheetHead, Switch } from "./ui";
import { cx, fieldCls, pbtn } from "./theme";

const bottomPad = "pb-[calc(16px+var(--app-safe-bottom))]";

// ---------------------------------------------------------------- add to list
export function AddToListSheet({ cafe, open, onClose }: { cafe: Cafe; open: boolean; onClose: () => void }) {
  const { isSaved, toggleInCollection, createCollection } = useStore();
  const toggleSave = useSaveToggle();
  const { toast } = useToasts();
  const lists = useCollections();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const create = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim().toLowerCase();
    if (!n) return;
    createCollection({ name: n, description: "", emoji: "", isPublic: true, cafeIds: [cafe.id] });
    toast(`created ${n} with ${cafe.name}`);
    setName("");
    setCreating(false);
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="add to list"
      header={
        <SheetHead
          title="add to list"
          sub={cafe.name}
          trailing={
            <button type="button" onClick={onClose} className={cx(pbtn.text, "px-3 font-semibold")}>
              done
            </button>
          }
        />
      }
    >
      <div className={cx("space-y-4 pt-2", bottomPad)}>
        <Group inset={16}>
          <Row title="wishlist" sub="cafes you want to try · private" trailing={<CheckDot on={isSaved(cafe.id)} />} onClick={() => toggleSave(cafe)} ariaLabel={`wishlist${isSaved(cafe.id) ? ", added" : ""}`} />
          {lists.map((c) => {
            const on = c.cafeIds.includes(cafe.id);
            return (
              <Row
                key={c.id}
                title={
                  <span className="flex items-center gap-1.5">
                    {c.name}
                    {!c.isPublic && <Lock size={12} strokeWidth={2} className="text-[#a3a3a3]" aria-label="private" />}
                  </span>
                }
                sub={plural(c.cafeIds.length, "cafe")}
                trailing={<CheckDot on={on} />}
                ariaLabel={`${c.name}${on ? ", added" : ""}`}
                onClick={() => {
                  const now = toggleInCollection(c.id, cafe.id);
                  toast(now ? `added to ${c.name}` : `removed from ${c.name}`, { action: { label: "undo", onClick: () => toggleInCollection(c.id, cafe.id) } });
                }}
              />
            );
          })}
          {creating ? (
            <form onSubmit={create} className="flex items-center gap-2 px-3 py-2.5">
              <label htmlFor="c2p-new-list" className="sr-only">
                new list name
              </label>
              <input id="c2p-new-list" autoFocus value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g. sunday mornings" enterKeyHint="done" autoComplete="off" className={cx(fieldCls, "h-11")} />
              <button type="submit" disabled={!name.trim()} className={cx(pbtn.small, "h-11 bg-[#1f6f4a] text-white")}>
                create
              </button>
              <button type="button" onClick={() => setCreating(false)} aria-label="cancel new list" className="c2p-press grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#6b6b6b]">
                <X size={18} aria-hidden />
              </button>
            </form>
          ) : (
            <Row icon={<Plus size={20} strokeWidth={1.75} className="text-[#1f6f4a]" />} title="new list" tone="accent" onClick={() => setCreating(true)} />
          )}
        </Group>
        <p className="px-5 text-[12px] text-[#8a8a8a]">new lists are public. make one private from its “…” menu.</p>
      </div>
    </Sheet>
  );
}

// ---------------------------------------------------------------- review picker (the centre "+")
function PickRow({ cafe, reviewed, onPick }: { cafe: Cafe; reviewed: boolean; onPick: (c: Cafe) => void }) {
  return (
    <button type="button" onClick={() => onPick(cafe)} className="app-pressable flex w-full items-center gap-3 px-4 py-2.5 text-left">
      <Img src={cafe.photos[0].url} w={96} h={96} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" placeholder="#ecebe9" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[20px] leading-tight">{cafe.name}</span>
        <span className="block truncate text-[13px] text-[#6b6b6b]">
          {cafe.neighborhood}, {cafe.city}
        </span>
      </span>
      {reviewed && <span className="shrink-0 rounded-full bg-[#e8f1ec] px-2.5 py-1 text-[12px] font-medium text-[#1f6f4a]">edit yours</span>}
    </button>
  );
}

export function ReviewPickerSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const { state, meId } = useStore();
  const { next, rest } = useMemo(() => {
    const s = q.trim().toLowerCase();
    const reviewed = new Set(state.reviews.filter((r) => r.userId === meId).map((r) => r.cafeId));
    const hit = (c: Cafe) => !s || `${c.name} ${c.neighborhood} ${c.city}`.includes(s);
    const all = CAFES.filter(hit);
    // saved-but-unreviewed first: the likeliest next review
    const next = all.filter((c) => state.saved[c.id] && !reviewed.has(c.id));
    return { next, rest: all.filter((c) => !next.includes(c)).map((c) => ({ cafe: c, reviewed: reviewed.has(c.id) })) };
  }, [q, state.saved, state.reviews, meId]);

  const pick = (cafe: Cafe) => {
    onClose();
    setQ("");
    nav(to(`cafe/${cafe.id}/review`));
  };

  return (
    <Sheet open={open} onClose={onClose} full title="write a review" header={<SheetHead title="write a review" sub="which cafe are you sharing?" onClose={onClose} />}>
      <div className={cx("pt-1", bottomPad)}>
        <div className="px-4 pb-3">
          <label className="relative block">
            <span className="sr-only">find a cafe</span>
            <Search size={18} strokeWidth={1.75} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a8a8a]" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="find a cafe" enterKeyHint="search" autoComplete="off" className={cx(fieldCls, "h-11 border-transparent bg-[#efeeec] pl-10")} />
          </label>
        </div>
        {next.length > 0 && (
          <Group title="on your wishlist, not reviewed yet" className="mb-5">
            {next.map((c) => (
              <PickRow key={c.id} cafe={c} reviewed={false} onPick={pick} />
            ))}
          </Group>
        )}
        {rest.length > 0 && (
          <Group title="all cafes">
            {rest.map(({ cafe, reviewed }) => (
              <PickRow key={cafe.id} cafe={cafe} reviewed={reviewed} onPick={pick} />
            ))}
          </Group>
        )}
        {!next.length && !rest.length && <p className="px-8 py-12 text-center text-[15px] text-[#6b6b6b]">no cafe matches “{q}”.</p>}
      </div>
    </Sheet>
  );
}

// ---------------------------------------------------------------- create / rename a list
export function ListNameSheet({ open, onClose, collection, onCreated }: { open: boolean; onClose: () => void; collection?: Collection | null; onCreated?: (c: Collection) => void }) {
  const { createCollection, updateCollection } = useStore();
  const { toast } = useToasts();
  const [name, setName] = useState(collection?.name ?? "");
  const [desc, setDesc] = useState(collection?.description ?? "");
  const [isPublic, setPublic] = useState(collection?.isPublic ?? true);
  const [touched, setTouched] = useState(false);
  const editing = Boolean(collection);
  const err = touched && !name.trim() ? "give your list a name" : "";

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    const n = name.trim().toLowerCase();
    if (!n) return;
    if (collection) {
      updateCollection(collection.id, { name: n, description: desc.trim().toLowerCase(), isPublic });
      toast("list updated");
      onClose();
    } else {
      const c = createCollection({ name: n, description: desc.trim().toLowerCase(), emoji: "", isPublic });
      toast(`created ${n}`);
      onClose();
      onCreated?.(c);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? "rename list" : "new list"}
      header={
        <SheetHead
          title={editing ? "rename list" : "new list"}
          leading={
            <button type="button" onClick={onClose} className={cx(pbtn.text, "px-3 text-[#111]")}>
              cancel
            </button>
          }
          trailing={
            <button type="submit" form="c2p-list-form" className={cx(pbtn.text, "px-3 font-semibold")}>
              {editing ? "save" : "create"}
            </button>
          }
        />
      }
    >
      <form id="c2p-list-form" onSubmit={submit} noValidate className={cx("space-y-5 pt-2", bottomPad)}>
        <div className="px-4">
          <label htmlFor="c2p-list-name" className="px-1 text-[13px] text-[#6b6b6b]">
            name
          </label>
          <input
            id="c2p-list-name"
            data-autofocus
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. sunday mornings"
            enterKeyHint="done"
            autoComplete="off"
            aria-invalid={Boolean(err)}
            aria-describedby={err ? "c2p-list-err" : undefined}
            className={cx(fieldCls, "mt-1.5 h-14 font-display text-[22px]")}
          />
          {err && (
            <p id="c2p-list-err" role="alert" className="mt-2 px-1 text-[13px] text-[#9b2c2c]">
              {err}
            </p>
          )}
          <label htmlFor="c2p-list-desc" className="mt-4 block px-1 text-[13px] text-[#6b6b6b]">
            description · optional
          </label>
          <input id="c2p-list-desc" value={desc} maxLength={120} onChange={(e) => setDesc(e.target.value)} placeholder="what ties these cafes together?" enterKeyHint="done" autoComplete="off" className={cx(fieldCls, "mt-1.5")} />
        </div>
        <Group footer={isPublic ? "anyone can see it on your profile." : "only you can see it."}>
          <Row title={<span id="c2p-list-public">public</span>} trailing={<Switch on={isPublic} onChange={setPublic} labelledBy="c2p-list-public" />} />
        </Group>
        <div className="px-4">
          <button type="submit" className={cx(pbtn.dark, "w-full")}>
            {editing ? "save changes" : "create list"}
          </button>
        </div>
      </form>
    </Sheet>
  );
}

// ---------------------------------------------------------------- people
export function PeopleSheet({ open, onClose, title, people }: { open: boolean; onClose: () => void; title: string; people: User[] }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} header={<SheetHead title={title} sub={plural(people.length, "person", "people")} onClose={onClose} />}>
      <ul className={cx("c2p-group pt-1", bottomPad)} style={{ ["--c2p-inset" as string]: "76px" }}>
        {people.map((u) => (
          <PersonRow key={u.id} user={u} onNavigate={onClose} />
        ))}
        {!people.length && <li className="px-8 py-12 text-center text-[15px] text-[#6b6b6b]">nobody here yet.</li>}
      </ul>
    </Sheet>
  );
}

// ---------------------------------------------------------------- city menu
export function CitySheet({ open, onClose, value, onPick, cities, allLabel }: { open: boolean; onClose: () => void; value: string; onPick: (city: string) => void; cities: readonly string[]; allLabel?: string }) {
  const options = [...(allLabel ? [{ v: "", l: allLabel }] : []), ...cities.map((c) => ({ v: c, l: c }))];
  return (
    <Sheet open={open} onClose={onClose} title="city" header={<SheetHead title="city" onClose={onClose} />}>
      <div className={cx("pt-1", bottomPad)}>
        <Group>
          {options.map((o) => (
            <Row
              key={o.v || "all"}
              title={o.l}
              ariaLabel={`${o.l}${o.v === value ? ", selected" : ""}`}
              trailing={o.v === value ? <Check size={20} strokeWidth={2.5} className="text-[#1f6f4a]" aria-hidden /> : undefined}
              onClick={() => {
                onPick(o.v);
                onClose();
              }}
            />
          ))}
        </Group>
      </div>
    </Sheet>
  );
}
