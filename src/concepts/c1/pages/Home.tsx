// today's issue: masthead, entry of the day, notes from friends, this week's pages, your ink.
import { ArrowRight, PenLine } from "lucide-react";
import { Link } from "react-router-dom";
import { ArtCanvas } from "../../../art";
import { Img } from "../../../components/Img";
import { CAFES, getCafe, getUser, useCommunityCollections, useFeed, useSuggestedPeople, useTasteProfile } from "../../../hooks/useSelectors";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { ActivityItem, Review } from "../../../types";
import { CafeRow } from "../components/cafes";
import { MarginNote } from "../components/entries";
import { Avatar, Button, ChapterHead, Hand, LinkButton } from "../components/ui";
import { useJournal } from "../layout";
import { ART, firstSentence, issueLine, roman, to } from "../theme";

const TILTS = [-1.2, 0.8, -0.4, 1.1];
const isReview = (a: ActivityItem): a is Extract<ActivityItem, { kind: "review" }> => a.kind === "review";

export default function Home() {
  const issue = issueLine();
  const { openWrite } = useJournal();
  const everyone = useFeed({ everyone: true });
  const friends = useFeed();

  // the entry of the day: the newest review with a photo and enough words for a spread
  const feature = everyone.filter(isReview).find((a) => a.review.photos.length > 0 && a.review.text.length > 90)?.review;
  const notes = friends.filter(isReview).filter((a) => a.review.id !== feature?.id).slice(0, 4);
  const margins = friends.filter((a) => a.kind !== "review").slice(0, 5);

  return (
    <div className="mx-auto max-w-[1240px] px-4 md:px-8">
      {/* masthead */}
      <section aria-labelledby="cj-issue" className="grid items-end gap-6 pt-8 md:grid-cols-12 md:pt-12">
        <div className="md:col-span-7">
          <p className="font-hand text-[22px] leading-none text-(--seal)">
            vol. {issue.vol} · no. {issue.no} · {issue.month}
          </p>
          <h1 id="cj-issue" className="mt-3 font-journal text-[52px] leading-[0.92] font-[380] tracking-[-0.03em] text-(--ink) sm:text-[72px] lg:text-[96px]">
            the {issue.weekday}
            <br />
            <em className="font-[300]">coffee journal</em>
          </h1>
          <p className="mt-5 max-w-[46ch] font-journal text-[18px] leading-relaxed text-(--ink-2)/85">
            a diary of cups shared by people who love coffee. not a ranking: just what we drank, where we sat, and what we'd tell a friend.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button onClick={openWrite} aria-haspopup="dialog">
              <PenLine size={16} aria-hidden /> write an entry
            </Button>
            <LinkButton to={to.search()} variant="line">
              open the index
            </LinkButton>
          </div>
        </div>
        <div className="relative md:col-span-5">
          <ArtCanvas piece={ART.cup} animate label="an ink painting of a steaming coffee cup" className="mx-auto w-full max-w-[460px]" />
          <Hand className="absolute right-2 bottom-1 rotate-[-4deg] text-[20px]">today's first cup</Hand>
        </div>
      </section>
      <div className="cj-double-rule mt-6" />

      {/* entry of the day */}
      {feature && <FeatureSpread review={feature} />}

      {/* notes from friends */}
      <section aria-labelledby="cj-notes" className="mt-20">
        <ChapterHead no={2} id="cj-notes" title="notes from friends" aside="pinned in the margins" />
        {notes.length === 0 ? (
          <FollowSomeone />
        ) : (
          <div className="grid gap-x-6 gap-y-8 lg:grid-cols-[1fr_260px]">
            <div className="grid gap-6 pt-3 sm:grid-cols-2">
              {notes.map((n, i) => (
                <MarginNote key={n.id} review={n.review} tilt={TILTS[i % TILTS.length]} />
              ))}
            </div>
            <aside aria-label="also in the margins" className="border-(--rule) lg:border-l lg:pl-6">
              <p className="font-journal text-[13px] tracking-[0.12em] text-(--muted)">also scribbled</p>
              <ul className="mt-3 space-y-3.5">
                {margins.map((a) => {
                  const u = getUser(a.userId)!;
                  return (
                    <li key={a.id} className="font-hand text-[20px] leading-[1.15] text-(--ink-2)">
                      <Link to={to.person(u.id)} className="text-(--ink) hover:text-(--seal)">
                        {u.name.split(" ")[0]}
                      </Link>{" "}
                      {a.kind === "save" ? (
                        <>
                          kept{" "}
                          <Link to={to.cafe(a.cafeId)} className="text-(--seal) hover:underline">
                            {getCafe(a.cafeId)?.name}
                          </Link>
                        </>
                      ) : a.kind === "collection" ? (
                        <>
                          started a chapter,{" "}
                          <Link to={to.collection(a.collection.id)} className="text-(--seal) hover:underline">
                            "{a.collection.name}"
                          </Link>
                        </>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <ShelvesFromOthers />
            </aside>
          </div>
        )}
      </section>

      {/* this week's pages */}
      <section aria-labelledby="cj-pages" className="mt-24">
        <ChapterHead
          no={3}
          id="cj-pages"
          title="this week's pages"
          aside="six cafes worth a morning"
          action={
            <Link to={to.search()} className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-journal text-[15px] text-(--ink-2) hover:text-(--seal)">
              all {CAFES.length} in the index <ArrowRight size={15} aria-hidden />
            </Link>
          }
        />
        <div className="space-y-16 md:space-y-24">
          {CAFES.slice(0, 6).map((c, i) => (
            <div key={c.id}>
              <CafeRow cafe={c} index={i} />
              {i === 2 && <ArtCanvas piece={ART.sprig} className="mx-auto mt-16 w-40 opacity-80 md:mt-20" />}
            </div>
          ))}
        </div>
      </section>

      <YourInk />
    </div>
  );
}

function FeatureSpread({ review }: { review: Review }) {
  const author = getUser(review.userId)!;
  const cafe = getCafe(review.cafeId)!;
  const photo = review.photos[0];
  return (
    <section aria-labelledby="cj-feature" className="mt-14">
      <ChapterHead no={1} id="cj-feature" title="entry of the day" aside={`by ${author.name.split(" ")[0]}`} />
      <article className="grid gap-8 lg:grid-cols-12">
        <figure className="lg:col-span-7">
          <Link to={to.cafe(cafe.id)} className="block overflow-hidden" tabIndex={-1} aria-hidden>
            <Img src={photo.url} w={1100} h={820} alt="" className="cj-photo aspect-[4/3] w-full object-cover" />
          </Link>
          <figcaption className="mt-2 font-journal text-[13px] italic text-(--muted)">
            plate i. {photo.alt}, at {cafe.name}.
          </figcaption>
        </figure>
        <div className="flex flex-col lg:col-span-5 lg:pt-4">
          <p className="font-journal text-[13px] tracking-[0.12em] text-(--muted)">
            {cafe.neighborhood} · {cafe.city}
          </p>
          <h3 id="cj-feature-cafe" className="mt-1 font-journal text-[34px] leading-tight text-(--ink)">
            <Link to={to.cafe(cafe.id)} className="hover:text-(--seal)">
              {cafe.name}
            </Link>
          </h3>
          <blockquote className="relative mt-6 pl-6">
            <span aria-hidden className="absolute -top-4 left-0 font-journal text-[64px] leading-none text-(--seal)">
              “
            </span>
            <p className="font-journal text-[26px] leading-[1.25] font-[340] italic text-(--ink) md:text-[30px]">{firstSentence(review.text)}</p>
          </blockquote>
          <div className="mt-6 flex items-center gap-3">
            <Avatar user={author} size={44} />
            <div>
              <Link to={to.person(author.id)} className="font-journal text-[16px] text-(--ink) hover:text-(--seal)">
                {author.name}
              </Link>
              <p className="font-hand text-[21px] leading-none text-(--muted)">usually: {author.usualOrder}</p>
            </div>
          </div>
          <p className="mt-6 font-hand text-[25px] leading-tight text-(--ink-2)">
            drank <span className="cj-underline">{review.favoriteDrink}</span>
          </p>
          {review.recommendation && <p className="mt-2 font-journal text-[16px] italic text-(--ink-2)/85">“{review.recommendation}”</p>}
          <div className="mt-auto pt-6">
            <Link to={to.cafe(cafe.id)} className="inline-flex items-center gap-1.5 rounded-full py-1 font-journal text-[16px] text-(--seal) hover:underline">
              turn to {cafe.name} <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </article>
    </section>
  );
}

function FollowSomeone() {
  const people = useSuggestedPeople().slice(0, 3);
  const { toggleFollow } = useStore();
  const { toast } = useToasts();
  return (
    <div className="cj-card p-6 text-center">
      <p className="font-journal text-[20px] italic text-(--ink)">your margins are empty.</p>
      <p className="mt-1 text-[15px] text-(--muted)">follow a few coffee people and their notes will show up here.</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-4">
        {people.map(({ user }) => (
          <li key={user.id} className="flex items-center gap-2">
            <Avatar user={user} size={32} />
            <Link to={to.person(user.id)} className="font-journal text-[15px] hover:text-(--seal)">
              {user.name}
            </Link>
            <Button
              size="sm"
              variant="line"
              onClick={() => {
                toggleFollow(user.id);
                toast(`you're now reading ${user.name}`, { action: { label: "undo", onClick: () => toggleFollow(user.id) } });
              }}
            >
              follow
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ShelvesFromOthers() {
  const cols = useCommunityCollections().slice(0, 3);
  if (!cols.length) return null;
  return (
    <div className="mt-8">
      <p className="font-journal text-[13px] tracking-[0.12em] text-(--muted)">chapters from others</p>
      <ul className="mt-2">
        {cols.map((c) => (
          <li key={c.id}>
            <Link to={to.collection(c.id)} className="flex items-baseline rounded-sm py-1.5 font-journal text-[15px] text-(--ink-2) hover:text-(--seal)">
              <span className="truncate">{c.name}</span>
              <span aria-hidden className="cj-leader" />
              <span className="text-[13px] text-(--faint)">{c.cafeIds.length}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// the "your ink" strip: how much of the journal you've filled
function YourInk() {
  const t = useTasteProfile();
  const stats = [
    { n: t.cafesVisited, label: "cafes visited" },
    { n: t.savedCount, label: "pages kept" },
    { n: t.reviewCount, label: "entries written" },
  ];
  return (
    <section aria-labelledby="cj-ink" className="mt-24 border-y border-(--ink-2)/70 py-7">
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <div className="md:w-56">
          <h2 id="cj-ink" className="font-journal text-[22px] text-(--ink)">
            <span className="mr-2 text-[15px] italic text-(--seal)">{roman(4)}.</span>your ink
          </h2>
          <Hand className="text-[19px]">so far this volume</Hand>
        </div>
        <dl className="grid flex-1 grid-cols-3 divide-x divide-(--rule)">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse px-3 text-center md:px-6">
              <dt className="mt-1 text-[13px] text-(--muted)">{s.label}</dt>
              <dd className="font-journal text-[40px] leading-none font-[360] text-(--ink) md:text-[52px]">{s.n}</dd>
            </div>
          ))}
        </dl>
        <Link to={to.me} className="inline-flex items-center gap-1 self-start rounded-full py-1 font-journal text-[15px] text-(--ink-2) hover:text-(--seal) md:self-center">
          the author page <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
