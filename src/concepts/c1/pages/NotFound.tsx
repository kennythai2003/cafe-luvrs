// a torn-out page
import { ArtCanvas } from "../../../art";
import { EmptyPage, LinkButton } from "../components/ui";
import { ART, to } from "../theme";

export default function NotFound({ what = "this page" }: { what?: string }) {
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-12 md:px-8">
      <EmptyPage
        art={<ArtCanvas piece={ART.cafe} label="an ink painting of a small cafe" />}
        title={`${what} seems to have been torn out.`}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <LinkButton to={to.home}>back to today's issue</LinkButton>
            <LinkButton to={to.search()} variant="line">
              look it up in the index
            </LinkButton>
          </div>
        }
      >
        it may have moved, or it was never written. the rest of the journal is still here.
      </EmptyPage>
    </div>
  );
}
