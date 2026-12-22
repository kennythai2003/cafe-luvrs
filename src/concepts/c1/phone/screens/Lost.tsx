// a torn-out page, as a phone screen
import { Link } from "react-router-dom";
import { ArtCanvas } from "../../../../art";
import { AppBar } from "../../../../components/app";
import { ART, to } from "../../theme";
import { Blank, pbtn } from "../ui";

export default function Lost({ what = "this page" }: { what?: string }) {
  return (
    <>
      <AppBar back={to.home} title="torn out" />
      <Blank
        art={<ArtCanvas piece={ART.cafe} label="an ink painting of a small cafe" />}
        title={`${what} seems to have been torn out.`}
        action={
          <>
            <Link to={to.home} className={pbtn("ink", "w-full max-w-[280px]")}>
              back to today
            </Link>
            <Link to={to.search()} className={pbtn("line", "w-full max-w-[280px]")}>
              look it up in the index
            </Link>
          </>
        }
      >
        it may have moved, or it was never written. the rest of the journal is still here.
      </Blank>
    </>
  );
}
