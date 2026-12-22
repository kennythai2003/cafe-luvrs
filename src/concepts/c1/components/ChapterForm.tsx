// create / rename a chapter (collection): title, a line about it, public or private.
import { useState } from "react";
import type { Collection } from "../../../types";
import { Dialog } from "./Dialog";
import { Button } from "./ui";

export function ChapterForm({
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
  onSubmit: (d: { name: string; description: string; isPublic: boolean }) => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      {/* remount the fields each time the dialog opens so they start from `initial` */}
      {open && <ChapterFields initial={initial} taken={taken} submitLabel={submitLabel} onCancel={onClose} onSubmit={onSubmit} />}
    </Dialog>
  );
}

function ChapterFields({
  initial,
  taken,
  submitLabel,
  onCancel,
  onSubmit,
}: {
  initial?: Pick<Collection, "name" | "description" | "isPublic">;
  taken: string[];
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (d: { name: string; description: string; isPublic: boolean }) => void;
}) {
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
      className="space-y-5"
    >
      <div>
        <label htmlFor="cj-ch-name" className="font-hand text-[19px] text-(--muted)">
          title
        </label>
        <input
          id="cj-ch-name"
          data-autofocus
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErr("");
          }}
          maxLength={40}
          placeholder="e.g. rainy sundays"
          className="cj-line-input font-journal text-[20px]"
          aria-invalid={Boolean(err)}
          aria-describedby={err ? "cj-ch-err" : undefined}
        />
        {err && (
          <p id="cj-ch-err" className="mt-1 font-hand text-[18px] text-(--seal)">
            {err}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="cj-ch-desc" className="font-hand text-[19px] text-(--muted)">
          a line about it <span className="text-(--faint)">(optional)</span>
        </label>
        <input id="cj-ch-desc" value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={90} placeholder="what ties these cafes together?" className="cj-line-input font-journal text-[16px] italic" />
      </div>
      <label className="flex cursor-pointer items-center gap-3">
        <input type="checkbox" checked={isPublic} onChange={(e) => setPublic(e.target.checked)} className="h-4 w-4 accent-(--seal)" />
        <span className="font-journal text-[15px] text-(--ink-2)">public: others can read this chapter on your author page</span>
      </label>
      <div className="flex justify-end gap-2 border-t border-(--rule) pt-4">
        <Button size="sm" variant="ghost" onClick={onCancel}>
          cancel
        </Button>
        <Button size="sm" type="submit">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
