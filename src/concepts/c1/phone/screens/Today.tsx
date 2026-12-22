// today: the dated issue, an ink painting hero, a shelf of entries of the day, this week's
// pages and your ink. pull down to reshuffle the featured entries.
import { useCallback, useMemo, useState } from "react";
import { PenLine } from "lucide-react";
import { Link } from "react-router-dom";
import { ArtCanvas } from "../../../../art";
import { AppBar, BottomSpacer, PullToRefresh } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { CAFES, getCafe, getUser, useFeed, useTasteProfile } from "../../../../hooks/useSelectors";
import { openState, priceLabel, timeAgo } from "../../../../lib/format";
import { useToasts } from "../../../../store/Toasts";
import type { ActivityItem, Review } from "../../../../types";
import { Avatar } from "../../components/ui";
import { ART, firstSentence, issueLine, to } from "../../theme";
import { usePen } from "../sheets";
import { Group, MoreLink, Row, SectionHead, pbtn } from "../ui";

const isReview = (a: ActivityItem): a is Extract<ActivityItem, { kind: "review" }> => a.kind === "review";

// a small seeded shuffle, so a refresh deals the same entries in a new order
const shuffle = <T,>(xs: T[], seed: number) => {
  if (!seed) return xs;
  const out = [...xs];
  let s = seed * 9301 + 49297;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export default function Today() {
  const issue = issueLine();
  const { toast } = useToasts();
  const [seed, setSeed] = useState(0);
  const everyone = useFeed({ everyone: true });
  const pool = useMemo(() => everyone.filter(isReview).filter((a) => a.review.photos.length > 0).map((a) => a.review), [everyone]);
  const featured = useMemo(() => shuffle(pool, seed).slice(0, 6), [pool, seed]);

  const reshuffle = useCallback(() => {
    setSeed((s) => s + 1);
    toast("a fresh slip: today's entries were reshuffled", { tone: "info" });
  }, [toast]);

  return (
    <>
      <AppBar
        large
        title="today"
        below={
          <p className="px-5 pb-4 font-hand text-[21px] leading-none text-(--seal)">
            vol. {issue.vol} · no. {issue.no} · a {issue.weekday} in {issue.month}
          </p>
        }
      />
      <PullToRefresh onRefresh={reshuffle} label="reshuffling the entries">
        <Hero />

        <section aria-labelledby="cjp-eotd" className="mt-9">
          <SectionHead id="cjp-eotd" title="entry of the day" aside="from people who love coffee" />
          <ul className="app-shelf pb-2" aria-label="entries of the day">
            {featured.map((r) => (
              <li key={r.id} className="w-[80vw] max-w-[320px]">
                <EntryCard review={r} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cjp-week" className="mt-9">
          <SectionHead id="cjp-week" title="this week's pages" aside="six cafes worth a morning" action={<MoreLink to={to.search()}>all {CAFES.length}</MoreLink>} />
          <Group>
            {CAFES.slice(0, 6).map((c) => {
              const o = openState(c);
              return (
                <Row key={c.id} to={to.cafe(c.id)}>
                  <Img src={c.photos[0].url} w={120} h={120} alt="" className="cj-photo h-14 w-14 shrink-0 rounded-[4px] object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-journal text-[17px] leading-tight text-(--ink)">{c.name}</span>
                    <span className="block truncate text-[13.5px] text-(--muted)">
                      {c.neighborhood} · {priceLabel(c.price)}
                    </span>
                    <span className={`mt-0.5 flex items-center gap-1.5 text-[13px] ${o.open ? "text-(--ink-2)" : "text-(--faint)"}`}>
                      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${o.open ? "bg-(--seal)" : "bg-(--faint)"}`} />
                      {o.label}
                    </span>
                  </span>
                </Row>
              );
            })}
          </Group>
        </section>

        <YourInk />
        <BottomSpacer />
      </PullToRefresh>
    </>
  );
}

function Hero() {
  const { openWrite } = usePen();
  return (
    <section aria-label="today's first cup" className="cj-card mx-4 overflow-hidden rounded-[16px]">
      <div className="relative bg-(--paper)">
        <ArtCanvas piece={ART.cup} animate label="an ink painting of a steaming coffee cup" className="mx-auto w-[86%]" />
        <span className="absolute right-4 bottom-2 rotate-[-5deg] font-hand text-[24px] text-(--muted)">today's first cup</span>
      </div>
      <div className="flex items-center gap-3 border-t border-(--rule) px-4 py-3">
        <p className="min-w-0 flex-1 font-journal text-[15px] italic leading-snug text-(--ink-2)/85">what did you drink, and where did you sit?</p>
        <button type="button" onClick={openWrite} className={pbtn("ink", "h-11 shrink-0 px-4 text-[15px]")} aria-haspopup="dialog">
          <PenLine size={16} aria-hidden /> write
        </button>
      </div>
    </section>
  );
}

function EntryCard({ review }: { review: Review }) {
  const author = getUser(review.userId);
  const cafe = getCafe(review.cafeId);
  if (!author || !cafe) return null;
  return (
    <Link to={to.cafe(cafe.id)} className="cjp-press cj-card flex h-full flex-col overflow-hidden rounded-[14px]">
      <Img src={review.photos[0].url} w={640} h={480} alt={review.photos[0].alt} className="cj-photo aspect-[4/3] w-full object-cover" />
      <div className="flex flex-1 flex-col p-4">
        <p className="truncate font-journal text-[12.5px] tracking-[0.12em] text-(--muted)">
          {cafe.name} · {cafe.neighborhood}
        </p>
        <blockquote className="relative mt-2 pl-4">
          <span aria-hidden className="absolute -top-1 left-0 font-journal text-[30px] leading-none text-(--seal)">
            “
          </span>
          <p className="line-clamp-3 font-journal text-[18px] leading-[1.3] font-[340] italic text-(--ink)">{firstSentence(review.text)}</p>
        </blockquote>
        <p className="mt-3 font-hand text-[22px] leading-tight text-(--ink-2)">
          <span className="text-(--muted)">drank </span>
          <span className="cj-underline">{review.favoriteDrink}</span>
        </p>
        <div className="mt-auto flex items-center gap-2 pt-3">
          <Avatar user={author} size={28} />
          <span className="min-w-0 flex-1 truncate font-journal text-[14px] text-(--ink-2)">{author.name}</span>
          <span className="shrink-0 text-[12.5px] text-(--faint)">{timeAgo(review.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}

function YourInk() {
  const t = useTasteProfile();
  const stats = [
    { n: t.cafesVisited, label: "cafes visited" },
    { n: t.savedCount, label: "pages kept" },
    { n: t.reviewCount, label: "entries" },
  ];
  return (
    <section aria-labelledby="cjp-ink" className="mt-9">
      <SectionHead id="cjp-ink" title="your ink" aside="so far this volume" />
      <div className="cj-card mx-4 overflow-hidden rounded-[14px]">
        <dl className="grid grid-cols-3 divide-x divide-(--rule) py-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse items-center px-2 text-center">
              <dt className="mt-1 text-[12.5px] text-(--muted)">{s.label}</dt>
              <dd className="font-journal text-[34px] leading-none font-[360] text-(--ink)">{s.n}</dd>
            </div>
          ))}
        </dl>
        <ul className="border-t border-(--rule)">
          <Row to={to.me}>
            <span className="font-journal text-[16px] text-(--ink-2)">your author page</span>
          </Row>
        </ul>
      </div>
    </section>
  );
}
