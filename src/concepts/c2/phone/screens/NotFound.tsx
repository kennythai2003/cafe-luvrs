import { Link } from "react-router-dom";
import { AppBar, BottomSpacer, Screen } from "../../../../components/app";
import { to } from "../../theme";
import { cx, pbtn } from "../theme";

export function NotFoundScreen({ what = "page" }: { what?: string }) {
  return (
    <Screen>
      <AppBar back={to()} title="" />
      <div className="c2p-in flex min-h-[calc(100dvh-var(--app-bar-h)-var(--app-safe-top)-var(--app-bottom))] flex-col justify-center px-6 pb-16">
        <p className="text-[13px] text-[#6b6b6b]">404</p>
        <h1 className="mt-2 font-display text-[48px] leading-[0.95] tracking-[-0.02em]">
          this {what} <em>isn’t</em> on the menu.
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#6b6b6b]">it may have moved, or the link was mistyped. there is plenty of good coffee elsewhere.</p>
        <div className="mt-8 flex flex-col gap-2">
          <Link to={to()} className={cx(pbtn.dark, "w-full")}>
            back home
          </Link>
          <Link to={to("search")} className={cx(pbtn.ghost, "w-full")}>
            search cafes
          </Link>
        </div>
      </div>
      <BottomSpacer />
    </Screen>
  );
}
