// a cafe as a journal spread: photo plate, drop-cap intro, the details sidebar, printed menu card,
// entries from people, and a photo strip.
import { Copy, Link2, MapPin, PenLine } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ArtCanvas } from "../../../art";
import { Img } from "../../../components/Img";
import { useCafe } from "../../../hooks/useCafes";
import { useCafeReviews, useCafeSummary } from "../../../hooks/useSelectors";
import { DAY_NAMES, fmtHours, money, openState, priceLabel } from "../../../lib/format";
import { AMENITIES } from "../../../lib/search";
import { useToasts } from "../../../store/Toasts";
import type { Cafe as CafeT } from "../../../types";
import { FileUnderButton, KeepButton } from "../components/actions";
import { JournalEntry } from "../components/entries";
import { Avatar, Button, ChapterHead, EmptyPage, Hand, InkDots, LinkButton, Skeleton, Stamp } from "../components/ui";
import { ART, roman, to } from "../theme";
import NotFound from "./NotFound";

const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};

export default function Cafe() {
  const { cafeId } = useParams();
  const { cafe, loading } = useCafe(cafeId);
  if (loading) return <CafeSkeleton />;
  if (!cafe) return <NotFound what="this page" />;
  return <Spread cafe={cafe} />;
}

function Spread({ cafe }: { cafe: CafeT }) {
  const s = useCafeSummary(cafe.id);
  const { all, mine } = useCafeReviews(cafe.id);
  const { toast } = useToasts();
  const open = openState(cafe);
  const strip = [...cafe.photos.slice(1), ...all.flatMap((r) => r.photos)].filter((p, i, xs) => xs.findIndex((x) => x.id === p.id) === i).slice(0, 8);

  return (
    <article className="mx-auto max-w-[1240px] px-4 pt-8 md:px-8 md:pt-12">
      {/* title block */}
      <header className="grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <p className="font-journal text-[13px] tracking-[0.12em] text-(--muted)">
            <Link to={to.search(`city=${encodeURIComponent(cafe.city)}`)} className="hover:text-(--seal)">
              {cafe.city}
            </Link>{" "}
            · {cafe.neighborhood}
            {cafe.founded && <> · since {cafe.founded}</>}
          </p>
          <h1 className="mt-2 font-journal text-[48px] leading-[0.95] font-[380] tracking-[-0.03em] text-(--ink) sm:text-[64px] lg:text-[84px]">{cafe.name}</h1>
          <p className="mt-3 font-journal text-[21px] italic text-(--ink-2)/85">{cafe.tagline}</p>
        </div>
        <div className="flex flex-wrap gap-2 md:col-span-4 md:justify-end">
          <KeepButton cafe={cafe} />
          <FileUnderButton cafe={cafe} />
        </div>
      </header>

      {/* photo plate */}
      <figure className="mt-8">
        <Img src={cafe.photos[0].url} w={1600} h={820} alt={cafe.photos[0].alt} className="cj-photo aspect-[4/3] w-full object-cover sm:aspect-[2/1]" />
        <figcaption className="mt-2 flex flex-wrap justify-between gap-2 font-journal text-[13px] italic text-(--muted)">
          <span>plate i. {cafe.photos[0].alt}.</span>
          <span>{s.saveCount} people keep this page</span>
        </figcaption>
      </figure>

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        {/* main column */}
        <div className="min-w-0 lg:col-span-8">
          <p className="cj-dropcap font-journal text-[19px] leading-[1.7] text-(--ink-2) md:text-[21px]">{cafe.description}</p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="font-journal text-[13px] tracking-[0.12em] text-(--muted)">what people drink here</p>
              {s.topDrinks.length ? (
                <ul className="mt-2 space-y-0.5">
                  {s.topDrinks.map((d) => (
                    <li key={d} className="font-hand text-[25px] leading-tight text-(--ink-2)">
                      {d}
                    </li>
                  ))}
                </ul>
              ) : (
                <Hand className="mt-2 block text-[21px]">nobody's written it down yet</Hand>
              )}
            </div>
            <div hidden={!cafe.atmosphere.length && !s.vibes.length}>
              <p className="font-journal text-[13px] tracking-[0.12em] text-(--muted)">the feeling</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {[...cafe.atmosphere, ...s.vibes.filter((v) => !cafe.atmosphere.includes(v as never))].slice(0, 7).map((v, i) => (
                  <li key={v} className={i % 2 ? "rotate-1" : "-rotate-1"}>
                    <Stamp tone={i < cafe.atmosphere.length ? "ink" : "seal"}>{v}</Stamp>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {(s.friendReviewers.length > 0 || s.friendSavers.length > 0) && (
            <div className="mt-8 flex items-center gap-3 border-y border-(--rule) py-4">
              <span className="flex -space-x-2">
                {[...s.friendReviewers, ...s.friendSavers]
                  .filter((u, i, xs) => xs.findIndex((x) => x.id === u.id) === i)
                  .slice(0, 4)
                  .map((u) => (
                    <Avatar key={u.id} user={u} size={32} />
                  ))}
              </span>
              <p className="font-journal text-[15px] text-(--ink-2)">
                {s.friendReviewers.length > 0 && <>{s.friendReviewers.map((u) => u.name.split(" ")[0]).join(", ")} wrote about it. </>}
                {s.friendSavers.length > 0 && <>{s.friendSavers.map((u) => u.name.split(" ")[0]).join(", ")} kept it.</>}
              </p>
            </div>
          )}

          {cafe.menu.length > 0 && <MenuCard cafe={cafe} />}

          {/* entries */}
          <section aria-labelledby="cj-entries" className="mt-16">
            <ChapterHead
              id="cj-entries"
              title="entries"
              aside={all.length ? `${all.length} written here` : undefined}
              action={
                <LinkButton to={to.review(cafe.id)} size="sm" variant={mine ? "line" : "ink"}>
                  <PenLine size={15} aria-hidden /> {mine ? "edit your entry" : "write an entry"}
                </LinkButton>
              }
            />
            {all.length === 0 ? (
              <EmptyPage art={<ArtCanvas piece={ART.beans} />} title="a blank page, waiting." action={<LinkButton to={to.review(cafe.id)}>be the first to write</LinkButton>}>
                tell people what you drank and how the room felt.
              </EmptyPage>
            ) : (
              <div className="-mt-6">
                {all.map((r) => (
                  <JournalEntry key={r.id} review={r} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* the details */}
        <aside aria-labelledby="cj-details" className="lg:col-span-4">
          <div className="cj-card p-6 lg:sticky lg:top-24">
            <h2 id="cj-details" className="font-journal text-[22px] text-(--ink)">
              the details
            </h2>
            <dl className="mt-4 space-y-5 text-[15px]">
              <div>
                <dt className="font-hand text-[19px] text-(--muted)">where</dt>
                <dd className="mt-0.5 flex items-start gap-2 font-journal text-(--ink-2)">
                  <MapPin size={16} aria-hidden className="mt-1 shrink-0 text-(--seal)" />
                  <span>{cafe.address}</span>
                </dd>
                <dd className="mt-2 flex flex-wrap gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="-ml-2"
                    onClick={async () => toast((await copy(cafe.address)) ? "address copied to your clipboard" : "couldn't reach the clipboard", { tone: "info" })}
                  >
                    <Copy size={14} aria-hidden /> copy address
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      const ok = await copy(window.location.href);
                      toast(ok ? "demo: link to this page copied" : "demo: sharing arrives with the app", { tone: "info" });
                    }}
                  >
                    <Link2 size={14} aria-hidden /> share (demo)
                  </Button>
                </dd>
              </div>
              <div>
                <dt className="flex items-baseline justify-between font-hand text-[19px] text-(--muted)">
                  hours <span className={`font-journal text-[13px] ${open.open ? "text-(--seal)" : "text-(--faint)"}`}>{open.label}</span>
                </dt>
                <dd className="mt-1">
                  <table hidden={!cafe.hours.length} className="w-full font-journal text-[14px]">
                    <caption className="sr-only">opening hours</caption>
                    <tbody>
                      {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                        const today = d === new Date().getDay();
                        return (
                          <tr key={d} className={today ? "text-(--ink)" : "text-(--ink-2)/75"} aria-current={today ? "date" : undefined}>
                            <th scope="row" className="py-[3px] text-left font-normal">
                              <span className={today ? "cj-underline" : ""}>{DAY_NAMES[d]}</span>
                              {today && <span className="ml-1.5 font-hand text-[16px] text-(--seal)">today</span>}
                            </th>
                            <td className="py-[3px] text-right tabular-nums">{fmtHours(cafe.hours[d])}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </dd>
              </div>
              <div className="flex gap-8">
                <div hidden={!cafe.price}>
                  <dt className="font-hand text-[19px] text-(--muted)">price</dt>
                  <dd className="font-journal text-(--ink-2)">{priceLabel(cafe.price)}</dd>
                </div>
                {s.avgRating != null && (
                  <div>
                    <dt className="font-hand text-[19px] text-(--muted)">ink</dt>
                    <dd className="flex items-center gap-2 font-journal text-[13px] text-(--faint)">
                      <InkDots value={s.avgRating} /> from {s.ratedCount} who rated
                    </dd>
                  </div>
                )}
              </div>
              {(cafe.website || cafe.phone) && (
                <div>
                  <dt className="font-hand text-[19px] text-(--muted)">find them</dt>
                  <dd className="flex flex-wrap gap-x-4 font-journal text-(--ink-2)">
                    {cafe.website && (
                      <a href={cafe.website} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-(--seal)">
                        website
                      </a>
                    )}
                    {cafe.phone && <a href={`tel:${cafe.phone}`}>{cafe.phone}</a>}
                  </dd>
                </div>
              )}
              {cafe.roaster && (
                <div>
                  <dt className="font-hand text-[19px] text-(--muted)">beans</dt>
                  <dd className="font-journal text-(--ink-2)">{cafe.roaster}</dd>
                </div>
              )}
              <div hidden={!cafe.amenities.length}>
                <dt className="font-hand text-[19px] text-(--muted)">checked off</dt>
                <dd>
                  <ul className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1">
                    {AMENITIES.map((a) => {
                      const has = cafe.amenities.includes(a);
                      return (
                        <li key={a} className={`flex items-center gap-2 font-journal text-[14px] ${has ? "text-(--ink-2)" : "text-(--faint) line-through decoration-(--faint)/50"}`}>
                          <span aria-hidden className={`w-4 font-hand text-[20px] leading-none ${has ? "text-(--seal)" : ""}`}>
                            {has ? "✓" : "–"}
                          </span>
                          <span>
                            {a}
                            <span className="sr-only">{has ? ": yes" : ": no"}</span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      {strip.length > 0 && (
        <section aria-labelledby="cj-strip" className="mt-20">
          <ChapterHead id="cj-strip" title="the contact sheet" aside="photos from the room" />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {strip.map((p, i) => (
              <li key={p.id}>
                <figure>
                  <Img src={p.url} w={500} h={500} alt={p.alt} className="cj-photo aspect-square w-full object-cover" />
                  <figcaption className="mt-1 font-journal text-[12px] italic text-(--faint)">plate {roman(i + 2)}.</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

// the menu, set like a printed card with dotted leaders
function MenuCard({ cafe }: { cafe: CafeT }) {
  return (
    <section aria-labelledby="cj-menu" className="mt-14 border border-(--ink-2)/60 bg-(--paper-hi) p-1.5">
      <div className="border border-(--ink-2)/30 px-5 py-7 md:px-10">
        <h2 id="cj-menu" className="text-center font-journal text-[13px] tracking-[0.3em] text-(--muted)">
          the menu
        </h2>
        <p className="mt-1 text-center font-journal text-[28px] italic text-(--ink)">{cafe.name}</p>
        <div className="mt-6 grid gap-x-10 gap-y-7 md:grid-cols-2">
          {cafe.menu.map((sec) => (
            <div key={sec.title}>
              <h3 className="mb-2 border-b border-(--rule) pb-1 font-journal text-[15px] tracking-[0.14em] text-(--seal)">{sec.title}</h3>
              <ul className="space-y-2">
                {sec.items.map((it) => (
                  <li key={it.name}>
                    <div className="flex items-baseline font-journal text-[16px] text-(--ink-2)">
                      <span>
                        {it.name}
                        {it.signature && <span className="ml-1.5 font-hand text-[17px] text-(--seal)">house fave</span>}
                      </span>
                      <span aria-hidden className="cj-leader" />
                      <span className="tabular-nums">{money(it.price)}</span>
                    </div>
                    {it.note && <p className="text-[13px] italic text-(--faint)">{it.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CafeSkeleton() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-8 md:px-8 md:pt-12" aria-busy="true" aria-label="opening the page">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="mt-4 h-14 w-3/4 md:h-20" />
      <Skeleton className="mt-4 h-5 w-1/2" />
      <Skeleton className="mt-8 aspect-[4/3] w-full sm:aspect-[2/1]" />
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className={`h-4 ${i === 5 ? "w-2/3" : "w-full"}`} />
          ))}
        </div>
        <Skeleton className="h-80 lg:col-span-4" />
      </div>
    </div>
  );
}
