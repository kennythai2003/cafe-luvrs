import { Link } from "react-router-dom";
import { Page } from "../layout";
import { btn, label, to } from "../theme";

export function NotFoundPage({ what = "page" }: { what?: string }) {
  return (
    <Page>
      <div className="grid min-h-[60vh] grid-cols-12 items-center gap-6">
        <div className="col-span-12 md:col-span-8">
          <p className={label}>404</p>
          <h1 className="mt-3 font-journal text-[47px] leading-[0.95] tracking-[-0.02em] md:text-[81px]">
            this {what} <em>isn’t</em> on the menu.
          </h1>
          <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-(--muted)">it may have moved, or the link was mistyped. there is plenty of good coffee elsewhere.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <Link to={to()} className={btn.primary}>
              back home
            </Link>
            <Link to={to("search")} className={btn.ghost}>
              search cafes
            </Link>
          </div>
        </div>
      </div>
    </Page>
  );
}
