import { Link } from "react-router-dom";
import { useStore } from "../../../store/AppStore";
import type { User } from "../../../types";
import { useTasteMatch } from "../local";
import { cx, to } from "../theme";
import { Avatar, Dialog, FollowButton, Handle } from "./ui";

/** a "taste match" pill: periwinkle, because it's about people */
export function MatchPill({ pct, className }: { pct: number; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full bg-[rgb(122_162_255/.14)] px-2 py-0.5 font-mono text-[11.5px] font-medium text-(--peri)", className)} title="taste match with you">
      {pct}%<span className="sr-only"> taste match</span>
      <span aria-hidden className="font-club text-[11px] font-semibold">match</span>
    </span>
  );
}

export function PersonRow({ user, showReasons = true, onNavigate, dense }: { user: User; showReasons?: boolean; onNavigate?: () => void; dense?: boolean }) {
  const { meId } = useStore();
  const match = useTasteMatch()(user.id);
  const isMe = user.id === meId;
  return (
    <div className={cx("flex items-center gap-3", dense ? "py-2" : "py-2.5")}>
      <Link to={isMe ? to("me") : to(`people/${user.id}`)} onClick={onNavigate} className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl">
        <Avatar user={user} size={dense ? 36 : 42} />
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <span className="truncate text-[14px] font-semibold group-hover:text-(--peri)">{isMe ? "you" : user.name}</span>
            {!isMe && !dense && <MatchPill pct={match.pct} className="shrink-0" />}
          </span>
          <Handle user={user} className="block truncate" />
          {!isMe && dense && <MatchPill pct={match.pct} className="mt-1" />}
          {showReasons && !dense && !isMe && match.sharedTags.length > 0 && <span className="mt-0.5 block truncate text-[12.5px] text-(--mute)">you both like {match.sharedTags.slice(0, 2).join(" + ")}</span>}
        </span>
      </Link>
      <FollowButton userId={user.id} className="shrink-0" compact={dense} />
    </div>
  );
}

export function PeopleDialog({ open, onClose, title, users }: { open: boolean; onClose: () => void; title: string; users: User[] }) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      {users.length ? (
        <ul className="-my-1 divide-y divide-(--line)">
          {users.map((u) => (
            <li key={u.id}>
              <PersonRow user={u} showReasons={false} onNavigate={onClose} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-6 text-center text-[14px] text-(--mute)">nobody here yet.</p>
      )}
    </Dialog>
  );
}
