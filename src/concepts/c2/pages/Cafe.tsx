import { Copy, ListPlus, PenLine, Share } from "lucide-react";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useCafe } from "../../../hooks/useCafes";
import { useCafeReviews, useCafeSummary } from "../../../hooks/useSelectors";
import { DAY_NAMES, fmtHours, money, plural, priceLabel } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe } from "../../../types";
import { Carousel } from "../components/Carousel";
import { ReviewRow } from "../components/ReviewRow";
import { AddToListSheet, SaveButton } from "../components/Save";
import { Avatar, BackLink, Empty, OpenState, RatingChip, UnderlineTabs } from "../components/ui";
import { Page } from "../layout";
import { btn, label, link, to, userHref } from "../theme";
import { NotFoundPage } from "./NotFound";

type Tab = "overview" | "menu" | "reviews";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function Skeleton() {
  return (
    <Page>
      <div aria-busy="true" aria-label="loading cafe">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton -mx-4 mt-6 aspect-[4/3] sm:-mx-6 sm:aspect-[16/9] md:mx-0 md:rounded-[20px] lg:aspect-[21/9]" />
        <div className="mt-8 grid grid-cols-12 gap-6">
          <div className="col-span-12 space-y-4 md:col-span-8">
            <div className="skeleton h-3 w-32 rounded" />
            <div className="skeleton h-16 w-3/4 rounded-lg" />
            <div className="skeleton h-4 w-1/2 rounded" />
          </div>
        </div>
        <div className="mt-12 grid grid-cols-12 gap-6">
          <div className="col-span-12 space-y-3 md:col-span-7">
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-4 w-11/12 rounded" />
            <div className="skeleton h-4 w-4/6 rounded" />
          </div>
          <div className="col-span-12 space-y-3 md:col-span-5">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="skeleton h-4 w-full rounded" />
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}

function Overview({ cafe }: { cafe: Cafe }) {
  const { toast } = useToasts();
  const summary = useCafeSummary(cafe.id);
  const today = new Date().getDay();
  return (
    <div className="grid grid-cols-12 gap-x-10 gap-y-12">
      <div className="col-span-12 md:col-span-7">
        <p className="font-display text-[26px] leading-[1.3] tracking-[-0.005em] md:text-[30px]">{cafe.description}</p>
        {summary.topDrinks.length > 0 && (
          <div className="mt-10 border-t border-[#e7e5e4] pt-5">
            <p className={label}>what people order</p>
            <ol className="mt-3 space-y-1">
              {summary.topDrinks.map((d, i) => (
                <li key={d} className="flex items-baseline gap-4">
                  <span className="w-5 font-display text-[18px] tabular-nums text-[#a3a3a3]">{i + 1}</span>
                  <span className="font-display text-[22px] italic">{d}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
        {summary.vibes.length > 0 && (
          <div className="mt-8 border-t border-[#e7e5e4] pt-5">
            <p className={label}>in their words</p>
            <p className="mt-2 text-[15px] text-[#3a3a3a]">{summary.vibes.join(" · ")}</p>
          </div>
        )}
        <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-[#e7e5e4] pt-5 text-[14px] sm:grid-cols-3">
          {cafe.coffeeTypes.length > 0 && (
            <div>
              <dt className={label}>coffee</dt>
              <dd className="mt-1">{cafe.coffeeTypes.join(", ")}</dd>
            </div>
          )}
          {cafe.atmosphere.length > 0 && (
            <div>
              <dt className={label}>room</dt>
              <dd className="mt-1">{cafe.atmosphere.join(", ")}</dd>
            </div>
          )}
          {cafe.roaster && (
            <div>
              <dt className={label}>roaster</dt>
              <dd className="mt-1">{cafe.roaster}</dd>
            </div>
          )}
          {cafe.founded && (
            <div>
              <dt className={label}>since</dt>
              <dd className="mt-1 tabular-nums">{cafe.founded}</dd>
            </div>
          )}
          <div>
            <dt className={label}>saved by</dt>
            <dd className="mt-1 tabular-nums">{summary.saveCount} people</dd>
          </div>
        </dl>
      </div>

      {/* info table */}
      <aside className="col-span-12 md:col-span-5" aria-label="visit info">
        <dl className="divide-y divide-[#e7e5e4] border-y border-[#e7e5e4] text-[14px]">
          <div className="py-4">
            <dt className={label}>address</dt>
            <dd className="mt-1.5 flex items-start justify-between gap-4">
              <address className="not-italic leading-relaxed">{cafe.address}</address>
              <button
                type="button"
                className={`${btn.quiet} -mr-3 -mt-1.5 shrink-0`}
                onClick={async () => toast((await copy(cafe.address)) ? "address copied to clipboard" : "couldn’t reach the clipboard", { tone: "info" })}
              >
                <Copy size={14} strokeWidth={1.75} aria-hidden /> copy address
              </button>
            </dd>
          </div>
          <div className="py-4">
            <dt className="flex items-center justify-between">
              <span className={label}>hours</span>
              <OpenState cafe={cafe} className="text-[12px]" />
            </dt>
            <dd className="mt-2">
              <ul hidden={!cafe.hours.length}>
                {/* week starts monday; today in black + medium, the rest grey */}
                {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                  <li key={d} className={`flex justify-between py-1 tabular-nums ${d === today ? "font-medium text-[#111]" : "text-[#6b6b6b]"}`} aria-current={d === today ? "date" : undefined}>
                    <span>
                      {DAY_NAMES[d]}
                      {d === today && <span className="ml-2 text-[11px] font-normal text-[#1f6f4a]">today</span>}
                    </span>
                    <span>{fmtHours(cafe.hours[d])}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          {(cafe.website || cafe.phone) && (
            <div className="py-4">
              <dt className={label}>contact</dt>
              <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {cafe.website && (
                  <a href={cafe.website} target="_blank" rel="noreferrer" className={link}>
                    website
                  </a>
                )}
                {cafe.phone && (
                  <a href={`tel:${cafe.phone}`} className={link}>
                    {cafe.phone}
                  </a>
                )}
              </dd>
            </div>
          )}
          <div className="py-4" hidden={!cafe.amenities.length}>
            <dt className={label}>amenities</dt>
            <dd className="mt-2">
              <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
                {cafe.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-[#111]" aria-hidden />
                    {a}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          <div className="py-4" hidden={!cafe.tags.length}>
            <dt className={label}>tags</dt>
            <dd className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
              {cafe.tags.map((t) => (
                <Link key={t} to={to(`search?q=${encodeURIComponent(t)}`)} className={`text-[#6b6b6b] hover:text-[#111] ${link}`}>
                  #{t.replace(/\s/g, "")}
                </Link>
              ))}
            </dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}

function Menu({ cafe }: { cafe: Cafe }) {
  if (!cafe.menu.length) return <Empty title="no menu yet" body="nobody has added what this place serves." />;
  return (
    <div className="grid grid-cols-12 gap-x-10">
      <div className="col-span-12 md:col-span-10 lg:col-span-8">
        <p className="mb-8 flex items-center gap-2 text-[13px] text-[#6b6b6b]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1f6f4a]" aria-hidden /> house signature
        </p>
        <div className="grid gap-12 md:grid-cols-2 md:gap-x-12">
          {cafe.menu.map((s) => (
            <section key={s.title} aria-label={s.title}>
              <h3 className="border-b border-[#111] pb-2 font-display text-[24px] italic">{s.title}</h3>
              <ul className="divide-y divide-[#e7e5e4]">
                {s.items.map((it) => (
                  <li key={it.name} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-[15px]">
                        {it.name}
                        {it.signature && (
                          <>
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1f6f4a]" aria-hidden />
                            <span className="sr-only">(signature)</span>
                          </>
                        )}
                      </span>
                      {it.note && <span className="mt-0.5 block text-[13px] text-[#6b6b6b]">{it.note}</span>}
                    </span>
                    <span className="shrink-0 tabular-nums text-[15px]">{money(it.price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="mt-10 text-[12px] text-[#a3a3a3]">prices as listed by the cafe; they may change.</p>
      </div>
    </div>
  );
}

function Reviews({ cafe }: { cafe: Cafe }) {
  const { all, mine } = useCafeReviews(cafe.id);
  const summary = useCafeSummary(cafe.id);
  const others = all.filter((r) => r !== mine);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e7e5e4] pb-5">
        <p className="text-[14px] text-[#6b6b6b]">
          {plural(summary.reviewCount, "review")}
          {summary.avgRating !== null && (
            <>
              {" "}
              · <span className="text-[#a3a3a3]">{summary.ratedCount} chose to rate</span> <RatingChip value={Math.round(summary.avgRating * 10) / 10} />
            </>
          )}
        </p>
        <Link to={to(`cafe/${cafe.id}/review`)} className={mine ? btn.ghost : btn.accent}>
          <PenLine size={15} strokeWidth={1.8} aria-hidden /> {mine ? "edit your review" : "write a review"}
        </Link>
      </div>
      {mine && (
        <div className="bg-[#f4f3f1] px-4 md:-mx-6 md:px-6">
          <p className={`${label} pt-5`}>your review</p>
          <ReviewRow review={mine} />
        </div>
      )}
      {others.map((r) => (
        <ReviewRow key={r.id} review={r} />
      ))}
      {all.length === 0 && (
        <div className="mt-8">
          <Empty
            title="no reviews yet"
            body={`be the first to share what you drank at ${cafe.name}. a rating is optional; the drink and the room matter more.`}
            action={
              <Link to={to(`cafe/${cafe.id}/review`)} className={btn.accent}>
                write the first review
              </Link>
            }
          />
        </div>
      )}
    </div>
  );
}

export function CafePage() {
  const { cafeId } = useParams();
  const { cafe, loading } = useCafe(cafeId);
  const [params, setParams] = useSearchParams();
  const tab = (["overview", "menu", "reviews"].includes(params.get("tab") ?? "") ? params.get("tab") : "overview") as Tab;
  const setTab = (t: Tab) => setParams(t === "overview" ? {} : { tab: t }, { replace: true });
  const [listOpen, setListOpen] = useState(false);
  const { meId } = useStore();
  const { toast } = useToasts();
  const reviews = useCafeReviews(cafe?.id);
  const summary = useCafeSummary(cafe?.id);

  if (loading) return <Skeleton />;
  if (!cafe) return <NotFoundPage what="cafe" />;

  const friends = [...summary.friendReviewers, ...summary.friendSavers.filter((u) => !summary.friendReviewers.some((r) => r.id === u.id))];

  return (
    <Page>
      <BackLink href={to("search")}>all cafes</BackLink>

      <div className="-mx-4 mt-3 sm:-mx-6 md:mx-0">
        <Carousel photos={cafe.photos} name={cafe.name} />
      </div>

      <header className="mt-8 grid grid-cols-12 gap-x-6 gap-y-6 md:mt-12">
        <div className="col-span-12 lg:col-span-8">
          <p className={label}>
            {cafe.neighborhood}, {cafe.city}
          </p>
          <h1 className="mt-3 font-display text-[56px] leading-[0.92] tracking-[-0.025em] sm:text-[80px] lg:text-[104px]">{cafe.name}</h1>
          <p className="mt-4 font-display text-[22px] italic text-[#6b6b6b] md:text-[26px]">{cafe.tagline}</p>
          <p className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] text-[#6b6b6b]">
            <OpenState cafe={cafe} />
            <span aria-hidden>·</span>
            {cafe.price && (
              <>
                <span aria-label={`price ${cafe.price} of 3`}>{priceLabel(cafe.price)}</span>
                <span aria-hidden>·</span>
              </>
            )}
            {cafe.coffeeTypes.length > 0 && (
              <>
                <span>{cafe.coffeeTypes.slice(0, 2).join(", ")}</span>
                <span aria-hidden>·</span>
              </>
            )}
            <button type="button" onClick={() => setTab("reviews")} className={`text-[#6b6b6b] hover:text-[#111] ${link}`}>
              {plural(reviews.all.length, "review")}
            </button>
          </p>
        </div>
        <div className="col-span-12 flex flex-wrap items-end gap-2 lg:col-span-4 lg:justify-end">
          <SaveButton cafe={cafe} variant="full" />
          <button type="button" className={btn.ghost} onClick={() => setListOpen(true)} aria-haspopup="dialog">
            <ListPlus size={16} strokeWidth={1.75} aria-hidden /> add to list
          </button>
          <Link to={to(`cafe/${cafe.id}/review`)} className={btn.ghost}>
            <PenLine size={15} strokeWidth={1.75} aria-hidden /> {reviews.mine ? "edit review" : "review"}
          </Link>
          <button
            type="button"
            className={btn.icon}
            aria-label="share (demo: copies a link)"
            title="share (demo: copies a link)"
            onClick={async () => toast((await copy(window.location.href)) ? "link copied (demo share)" : "couldn’t reach the clipboard", { tone: "info" })}
          >
            <Share size={17} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      </header>

      {friends.length > 0 && (
        <div className="mt-8 flex items-center gap-3 border-t border-[#e7e5e4] pt-5 text-[13px] text-[#6b6b6b]">
          <span className="flex -space-x-2">
            {friends.slice(0, 4).map((u) => (
              <Link key={u.id} to={userHref(u.id, meId)} aria-label={u.name} className="rounded-full ring-2 ring-[#fafaf9] transition-transform duration-150 hover:-translate-y-0.5">
                <Avatar user={u} size={28} />
              </Link>
            ))}
          </span>
          <span>
            {friends
              .slice(0, 2)
              .map((u) => u.name.split(" ")[0])
              .join(" and ")}
            {friends.length > 2 && ` and ${friends.length - 2} more`} {friends.length === 1 ? "loves" : "love"} it here
          </span>
        </div>
      )}

      <div className="mt-10">
        <UnderlineTabs
          label="cafe sections"
          idBase="c2-cafe"
          value={tab}
          onChange={setTab}
          options={[
            { value: "overview", label: "overview" },
            { value: "menu", label: "menu" },
            { value: "reviews", label: "reviews", count: reviews.all.length },
          ]}
        />
      </div>
      <div id="c2-cafe-panel" role="tabpanel" aria-labelledby={`c2-cafe-tab-${tab}`} key={tab} className="c2-rise pt-10">
        {tab === "overview" && <Overview cafe={cafe} />}
        {tab === "menu" && <Menu cafe={cafe} />}
        {tab === "reviews" && <Reviews cafe={cafe} />}
      </div>

      <AddToListSheet cafe={cafe} open={listOpen} onClose={() => setListOpen(false)} />
    </Page>
  );
}
