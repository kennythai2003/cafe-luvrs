// follow / unfollow with a fun state: "follow" → a pop into "luvrs now", hover hints "unfollow?"
import { useState } from "react";
import { Heart, UserPlus } from "lucide-react";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { User } from "../../../types";
import { cx } from "../theme";

export function FollowButton({ user, size = "md" }: { user: User; size?: "sm" | "md" }) {
  const { isFollowing, toggleFollow } = useStore();
  const { toast } = useToasts();
  const on = isFollowing(user.id);
  const [pop, setPop] = useState(0);
  const first = user.name.split(" ")[0];

  const click = () => {
    const now = toggleFollow(user.id);
    if (now) setPop((p) => p + 1);
    toast(now ? `you and ${first} are coffee luvrs now` : `unfollowed ${first}`, { tone: now ? "success" : "info", action: { label: "undo", onClick: () => toggleFollow(user.id) } });
  };

  return (
    <button
      type="button"
      onClick={click}
      aria-pressed={on}
      aria-label={on ? `following ${user.name}. press to unfollow` : `follow ${user.name}`}
      className={cx(
        "group squish press-shadow inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#2d1b12] font-play font-semibold shadow-[3px_3px_0_#2d1b12]",
        size === "sm" ? "h-10 min-w-[112px] px-4 text-[14.5px]" : "h-12 min-w-[150px] px-5 text-[16px]",
        on ? "bg-[#b9e2ab] hover:bg-[#ffe3e9]" : "bg-[#6f7cff] text-white hover:bg-[#818cff]",
      )}
    >
      {on ? (
        <>
          <Heart key={pop} size={17} fill="#ff6b8b" className={cx(pop > 0 && "pop")} aria-hidden />
          <span className="group-hover:hidden">luvrs now</span>
          <span className="hidden group-hover:inline">unfollow?</span>
        </>
      ) : (
        <>
          <UserPlus size={17} aria-hidden /> follow
        </>
      )}
    </button>
  );
}
