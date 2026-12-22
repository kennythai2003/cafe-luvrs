import { Coffee } from "lucide-react";
import { Link } from "react-router-dom";
import { btn, cx, to } from "../theme";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[520px] flex-col items-center py-16 text-center">
      <p className="font-mono text-[12px] text-(--peri)">404 · not on the guest list</p>
      <div className="my-5 grid h-16 w-16 place-items-center rounded-2xl bg-(--s2) text-(--ember)">
        <Coffee size={28} aria-hidden />
      </div>
      <h1 className="text-[26px] font-extrabold tracking-tight">this table is empty</h1>
      <p className="mt-2 text-[15px] text-(--mute)">the page you're after isn't part of the club. your friends are probably back on the feed.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to={to()} className={cx(btn.base, btn.md, btn.primary)}>
          back to the feed
        </Link>
        <Link to={to("search")} className={cx(btn.base, btn.md, btn.ghost)}>
          search cafes
        </Link>
      </div>
    </div>
  );
}
