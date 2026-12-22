import { Link } from "react-router-dom";
import { Dabs } from "../components/Dabs";
import { btn } from "../components/Dialog";
import { to } from "../theme";

// an empty picture frame: the concept's not-found voice
export default function NotFound({ what = "page" }: { what?: "page" | "cafe" | "collection" | "person" }) {
  const line = {
    page: "this room of the gallery doesn't exist.",
    cafe: "we couldn't find that cafe on any wall.",
    collection: "this collection was taken down, or it's private.",
    person: "no one by that name has hung anything here.",
  }[what];
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 pt-28 pb-10 text-center md:pt-36">
      <div className="grid aspect-[4/3] w-64 place-items-center bg-[#2d2a45] p-3">
        <div className="grid h-full w-full place-items-center border border-dashed border-(--linen)/30 bg-(--linen-2)">
          <Dabs set="rose" count={5} size={64} />
        </div>
      </div>
      <p className="mt-4 font-manrope text-[12px] font-semibold tracking-[0.18em] text-(--violet)">untitled, empty frame</p>
      <h1 className="mt-2 font-paint text-[44px] leading-tight font-medium italic">nothing hangs here</h1>
      <p className="mt-2 font-manrope text-[15px] text-(--ink-2)">{line}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to={to.home()} className={btn.primary}>
          back to the wall
        </Link>
        <Link to={to.search()} className={btn.ghost}>
          search cafes
        </Link>
      </div>
    </section>
  );
}
