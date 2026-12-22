// a lost-cat not-found state, used for unknown routes and missing cafes / lists / people
import { Link } from "react-router-dom";
import { PageWrap, btnClass } from "../components/ui";
import { Sticker } from "../stickers";
import { to } from "../theme";

export default function NotFound({ what }: { what?: "cafe" | "list" | "person" }) {
  return (
    <PageWrap>
      <section className="rise mx-auto mt-6 flex max-w-xl flex-col items-center rounded-[36px] border-2 border-[#2d1b12] bg-[#e5e7ff] px-6 py-14 text-center shadow-[6px_6px_0_#2d1b12]" aria-labelledby="c3-404">
        <div className="relative">
          <Sticker id="cat" size={120} tilt={-8} className="float" />
          <Sticker id="cup" size={54} tilt={18} className="absolute -right-8 bottom-0" />
        </div>
        <p className="mt-4 font-play text-[16px] font-semibold opacity-60">404, spilled</p>
        <h1 id="c3-404" className="mt-1 font-play text-[36px] leading-tight font-bold md:text-[44px]">
          {what ? `we can't find that ${what}` : "this page wandered off"}
        </h1>
        <p className="mt-2 max-w-sm text-[16.5px] opacity-75">our cat checked under every saucer. it might have moved, or it never existed.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to={to()} className={btnClass("espresso", { size: "lg" })}>
            back home
          </Link>
          <Link to={to("search")} className={btnClass("white", { size: "lg", sticker: true })}>
            search cafes
          </Link>
        </div>
      </section>
    </PageWrap>
  );
}
