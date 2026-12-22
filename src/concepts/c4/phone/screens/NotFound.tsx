// an empty picture frame: the concept's not-found voice, as a phone screen
import { Link } from "react-router-dom";
import { AppBar, BottomSpacer, Screen } from "../../../../components/app";
import { base, to } from "../../theme";
import { EmptyFrame, pb } from "../ui";

const LINES = {
  page: "this room of the gallery doesn't exist.",
  cafe: "we couldn't find that cafe on any wall.",
  collection: "this collection was taken down, or it's private.",
  person: "no one by that name has hung anything here.",
};

export default function NotFoundScreen({ what = "page" }: { what?: keyof typeof LINES }) {
  return (
    <Screen>
      <AppBar title="untitled" back={base} />
      <div className="pt-10">
        <p className="text-center text-[11px] font-bold tracking-[0.18em] text-(--violet)">untitled, empty frame</p>
        <EmptyFrame title="nothing hangs here" body={LINES[what]}>
          <Link to={to.home()} className={pb.primary}>
            back to the wall
          </Link>
          <Link to={to.search()} className={pb.ghost}>
            search cafes
          </Link>
        </EmptyFrame>
      </div>
      <BottomSpacer />
    </Screen>
  );
}
