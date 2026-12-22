import { Bookmark, ChevronRight, Clock, Copy, ListPlus, MapPin, PenLine, Share } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ActionBar, AppBar, BarButton, Screen, Segmented } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { useCafe } from "../../../../hooks/useCafes";
import { useCafeReviews, useCafeSummary } from "../../../../hooks/useSelectors";
import { DAY_NAMES, fmtHours, money, openState, plural, priceLabel } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import type { Cafe, Photo } from "../../../../types";
import { useSaveToggle } from "../../components/useSaveToggle";
import { Avatar, OpenState, RatingChip } from "../../components/ui";
import { to } from "../../theme";
import { ReviewItem } from "../rows";
import { AddToListSheet, PeopleSheet } from "../sheets";
import { takeReviewsNext } from "../state";
import { barTitle, cx, pbtn } from "../theme";
import { Empty, Group, Row, copyText } from "../ui";
import { NotFoundScreen } from "./NotFound";

type Tab = "overview" | "menu" | "reviews";
const PHOTO_H = 380;
const STICKY_TOP = "calc(var(--app-safe-top) + var(--app-bar-h))";

// ---------------------------------------------------------------- photo pager
function Pager({ photos, name }: { photos: Photo[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const on = () => setI(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);
  const go = (k: number) => track.current?.scrollTo({ left: k * track.current.clientWidth, behavior: "smooth" });
  return (
    <div className="relative bg-[#ecebe9]" role="region" aria-roledescription="carousel" aria-label={`photos of ${name}`}>
      <div ref={track} className="c2p-pager flex overflow-x-auto" style={{ height: PHOTO_H }}>
        {photos.map((p, k) => (
          <figure key={p.id + k} className="relative h-full w-full shrink-0" aria-roledescription="slide" aria-label={`${k + 1} of ${photos.length}`}>
            <Img src={p.url} w={800} h={PHOTO_H * 2} alt={p.alt} className="h-full w-full object-cover" placeholder="#ecebe9" loading={k === 0 ? "eager" : "lazy"} />
          </figure>
        ))}
      </div>
      {/* a soft top scrim so the frosted bar buttons always read */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/25 to-transparent" aria-hidden />
      {photos.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center" aria-hidden>
          <div className="flex items-center gap-0.5 rounded-full bg-black/25 px-1.5 backdrop-blur-sm">
            {photos.map((p, k) => (
              <button key={p.id + k} type="button" tabIndex={-1} onClick={() => go(k)} className="grid h-6 w-4 place-items-center">
                <span className={cx("block h-1.5 rounded-full bg-white transition-all duration-200", k === i ? "w-3.5 opacity-100" : "w-1.5 opacity-55")} />
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        photo {i + 1} of {photos.length}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- overview
function Overview({ cafe }: { cafe: Cafe }) {
  const { toast } = useToasts();
  const summary = useCafeSummary(cafe.id);
  const [hoursOpen, setHoursOpen] = useState(false);
  const today = new Date().getDay();
  const st = openState(cafe);
  return (
    <div className="space-y-7 pt-5">
      <p className="px-5 font-display text-[21px] leading-[1.35] tracking-[-0.005em]">{cafe.description}</p>

      {summary.topDrinks.length > 0 && (
        <Group title="what people order">
          {summary.topDrinks.map((d, i) => (
            <Row key={d} icon={<span className="font-display text-[18px] tabular-nums text-[#a3a3a3]">{i + 1}</span>} title={<span className="font-display text-[20px] italic">{d}</span>} />
          ))}
        </Group>
      )}

      <Group title="visit" inset={52}>
        <Row
          icon={<MapPin size={19} strokeWidth={1.75} />}
          title={<address className="not-italic">{cafe.address}</address>}
          sub={`${cafe.neighborhood}, ${cafe.city}`}
          trailing={
            <button
              type="button"
              aria-label="copy address"
              onClick={async () => toast((await copyText(cafe.address)) ? "address copied" : "couldn’t reach the clipboard", { tone: "info" })}
              className="c2p-press -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#1f6f4a] active:bg-[#e8f1ec]"
            >
              <Copy size={18} strokeWidth={1.75} aria-hidden />
            </button>
          }
        />
        <div>
          <button type="button" onClick={() => setHoursOpen((v) => !v)} aria-expanded={hoursOpen} aria-controls="c2p-hours" className="app-pressable flex min-h-[52px] w-full items-center gap-3 px-4 text-left">
            <span className="grid w-6 shrink-0 place-items-center text-[#6b6b6b]">
              <Clock size={19} strokeWidth={1.75} aria-hidden />
            </span>
            <span className="min-w-0 flex-1 py-3">
              <span className={cx("block text-[16px]", st.open ? "text-[#1f6f4a]" : "text-[#111]")}>{st.label}</span>
              {cafe.hours.length > 0 && <span className="block text-[13px] text-[#6b6b6b]">today · {fmtHours(cafe.hours[today])}</span>}
            </span>
            <ChevronRight size={18} strokeWidth={2} className="c2p-chev shrink-0 text-[#c4c2bf]" aria-hidden />
          </button>
          {hoursOpen && cafe.hours.length > 0 && (
            <ul id="c2p-hours" className="c2p-in pb-3 pl-[52px] pr-4">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <li key={d} className={cx("flex justify-between py-1.5 text-[15px] tabular-nums", d === today ? "font-semibold text-[#111]" : "text-[#6b6b6b]")} aria-current={d === today ? "date" : undefined}>
                  <span>{DAY_NAMES[d]}</span>
                  <span>{fmtHours(cafe.hours[d])}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {cafe.website && (
          <a href={cafe.website} target="_blank" rel="noreferrer" className="block">
            <Row title="website" trailing={<ChevronRight size={18} strokeWidth={2} className="text-[#c4c2bf]" aria-hidden />} />
          </a>
        )}
        {cafe.phone && (
          <a href={`tel:${cafe.phone}`} className="block">
            <Row title="call" trailing={<span className="text-[15px] text-[#6b6b6b]">{cafe.phone}</span>} />
          </a>
        )}
      </Group>

      {cafe.amenities.length > 0 && (
      <Group title="amenities">
        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 px-4 py-4">
          {cafe.amenities.map((a) => (
            <span key={a} className="flex items-center gap-2 text-[15px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1f6f4a]" aria-hidden />
              {a}
            </span>
          ))}
        </div>
      </Group>
      )}

      <Group title="details">
        {cafe.coffeeTypes.length > 0 && <Row title="coffee" trailing={<span className="text-right text-[15px] text-[#6b6b6b]">{cafe.coffeeTypes.join(", ")}</span>} />}
        {cafe.atmosphere.length > 0 && <Row title="room" trailing={<span className="max-w-[60%] text-right text-[15px] text-[#6b6b6b]">{cafe.atmosphere.join(", ")}</span>} />}
        {cafe.roaster && <Row title="roaster" trailing={<span className="text-[15px] text-[#6b6b6b]">{cafe.roaster}</span>} />}
        {cafe.founded && <Row title="since" trailing={<span className="text-[15px] tabular-nums text-[#6b6b6b]">{cafe.founded}</span>} />}
        <Row title="saved by" trailing={<span className="text-[15px] tabular-nums text-[#6b6b6b]">{summary.saveCount} people</span>} />
      </Group>

      {cafe.tags.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5">
          {cafe.tags.map((t) => (
            <Link key={t} to={to(`search?q=${encodeURIComponent(t)}`)} className="c2p-press inline-flex h-9 shrink-0 items-center rounded-full border border-[#e7e5e4] bg-white px-3.5 text-[14px] text-[#6b6b6b] active:bg-[#f2f1ef]">
              #{t.replace(/\s/g, "")}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- menu
function Menu({ cafe }: { cafe: Cafe }) {
  if (!cafe.menu.length) return <Empty title="no menu yet" body="nobody has added what this place serves." />;
  return (
    <div className="space-y-7 pt-5">
      <p className="flex items-center gap-2 px-5 text-[13px] text-[#6b6b6b]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#1f6f4a]" aria-hidden /> house signature
      </p>
      {cafe.menu.map((s) => (
        <Group key={s.title} title={<span className="font-display text-[22px] italic text-[#111]">{s.title}</span>}>
          {s.items.map((it) => (
            <div key={it.name} className="flex items-baseline justify-between gap-4 px-4 py-3">
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-[16px]">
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
              <span className="shrink-0 text-[16px] tabular-nums">{money(it.price)}</span>
            </div>
          ))}
        </Group>
      ))}
      <p className="px-5 text-[12px] text-[#a3a3a3]">prices as listed by the cafe; they may change.</p>
    </div>
  );
}

// ---------------------------------------------------------------- reviews
function Reviews({ cafe }: { cafe: Cafe }) {
  const { all, mine } = useCafeReviews(cafe.id);
  const summary = useCafeSummary(cafe.id);
  const others = all.filter((r) => r !== mine);
  return (
    <div className="pt-3">
      <p className="flex min-h-11 items-center gap-2 px-5 text-[14px] text-[#6b6b6b]">
        {plural(summary.reviewCount, "review")}
        {summary.avgRating !== null && (
          <>
            <span aria-hidden>·</span>
            <span className="text-[#a3a3a3]">{summary.ratedCount} chose to rate</span>
            <RatingChip value={Math.round(summary.avgRating * 10) / 10} />
          </>
        )}
      </p>
      {mine && (
        <div className="mx-4 mb-2 overflow-hidden rounded-[14px] border border-[#e7e5e4] bg-white">
          <p className="px-5 pt-4 text-[13px] text-[#1f6f4a]">your review</p>
          <ReviewItem review={mine} />
        </div>
      )}
      <div>
        {others.map((r) => (
          <ReviewItem key={r.id} review={r} />
        ))}
      </div>
      {all.length === 0 && (
        <Empty
          title="no reviews yet"
          body={`be the first to share what you drank at ${cafe.name}. a rating is optional.`}
          action={
            <Link to={to(`cafe/${cafe.id}/review`)} className={pbtn.primary}>
              write the first review
            </Link>
          }
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- loading
function CafeSkeleton() {
  return (
    <Screen>
      <AppBar overMedia back={to("search")} />
      <div aria-busy="true" aria-label="loading cafe">
        <div className="skeleton" style={{ height: PHOTO_H }} />
        <div className="space-y-3 px-5 pt-6">
          <div className="skeleton h-3 w-32 rounded" />
          <div className="skeleton h-12 w-3/4 rounded-lg" />
          <div className="skeleton h-4 w-2/3 rounded" />
          <div className="skeleton mt-6 h-9 w-full rounded-xl" />
          <div className="skeleton mt-6 h-4 w-full rounded" />
          <div className="skeleton h-4 w-11/12 rounded" />
          <div className="skeleton h-4 w-4/6 rounded" />
        </div>
      </div>
    </Screen>
  );
}

// ---------------------------------------------------------------- screen
export function CafeScreen() {
  const { cafeId } = useParams();
  const { cafe, loading } = useCafe(cafeId);
  if (loading) return <CafeSkeleton />;
  if (!cafe) return <NotFoundScreen what="cafe" />;
  return <CafeDetail cafe={cafe} />;
}

function CafeDetail({ cafe }: { cafe: Cafe }) {
  const [params, setParams] = useSearchParams();
  const tab = (["overview", "menu", "reviews"].includes(params.get("tab") ?? "") ? params.get("tab") : "overview") as Tab;
  const { isSaved } = useStore();
  const toggleSave = useSaveToggle();
  const { toast } = useToasts();
  const reviews = useCafeReviews(cafe.id);
  const summary = useCafeSummary(cafe.id);
  const [listOpen, setListOpen] = useState(false);
  const [friendsOpen, setFriendsOpen] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const saved = isSaved(cafe.id);

  // switching tabs from further down keeps the segmented control pinned under the bar
  const setTab = (t: Tab) => {
    setParams(t === "overview" ? {} : { tab: t }, { replace: true });
    const el = sentinel.current;
    if (!el) return;
    const bar = el.nextElementSibling ? parseFloat(getComputedStyle(el.nextElementSibling).top) || 0 : 0;
    const top = el.getBoundingClientRect().top + window.scrollY - bar;
    if (window.scrollY > top) window.scrollTo({ top });
  };

  // coming back from posting a review: open on the reviews tab once
  useEffect(() => {
    if (takeReviewsNext(cafe.id)) setParams({ tab: "reviews" }, { replace: true });
  }, [cafe.id, setParams]);

  const friends = [...summary.friendReviewers, ...summary.friendSavers.filter((u) => !summary.friendReviewers.some((r) => r.id === u.id))];
  const share = async () => toast((await copyText(window.location.href)) ? "link copied (demo share)" : "couldn’t reach the clipboard", { tone: "info" });

  return (
    <Screen>
      <AppBar
        overMedia
        solidAfter={PHOTO_H - 90}
        back={to("search")}
        title={cafe.name}
        titleClassName={barTitle}
        actions={
          <>
            <BarButton label="share, demo: copies a link" onClick={share}>
              <Share size={19} strokeWidth={1.9} aria-hidden />
            </BarButton>
            <BarButton label={saved ? `remove ${cafe.name} from wishlist` : `save ${cafe.name} to wishlist`} pressed={saved} onClick={() => toggleSave(cafe)}>
              <Bookmark key={String(saved)} size={19} strokeWidth={1.9} className={saved ? "c2p-pop fill-current" : ""} aria-hidden />
            </BarButton>
          </>
        }
      />

      <Pager photos={cafe.photos} name={cafe.name} />

      <header className="px-5 pt-5">
        <p className="text-[13px] text-[#6b6b6b]">
          {cafe.neighborhood}, {cafe.city}
        </p>
        <h1 className="mt-1 font-display text-[48px] leading-[0.95] tracking-[-0.025em]">{cafe.name}</h1>
        <p className="mt-2 font-display text-[19px] italic leading-snug text-[#6b6b6b]">{cafe.tagline}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-[#6b6b6b]">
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
          <button type="button" onClick={() => setTab("reviews")} className="c2p-press -my-2 inline-flex min-h-11 items-center text-[#111] underline decoration-[#d6d3d1] underline-offset-4">
            {plural(reviews.all.length, "review")}
          </button>
        </p>
      </header>

      {friends.length > 0 && (
        <button type="button" onClick={() => setFriendsOpen(true)} aria-haspopup="dialog" className="app-pressable mt-3 flex w-full items-center gap-3 px-5 py-2.5 text-left">
          <span className="flex -space-x-2">
            {friends.slice(0, 4).map((u) => (
              <span key={u.id} className="rounded-full ring-2 ring-[#fafaf9]">
                <Avatar user={u} size={28} />
              </span>
            ))}
          </span>
          <span className="min-w-0 flex-1 truncate text-[14px] text-[#6b6b6b]">
            <span className="font-semibold text-[#111]">
              {friends
                .slice(0, 2)
                .map((u) => u.name.split(" ")[0])
                .join(" and ")}
            </span>
            {friends.length > 2 && ` and ${friends.length - 2} more`} {friends.length === 1 ? "loves" : "love"} it here
          </span>
          <ChevronRight size={18} strokeWidth={2} className="shrink-0 text-[#c4c2bf]" aria-hidden />
        </button>
      )}

      {/* sticky segmented control: pins under the app bar once you scroll past the header */}
      <div ref={sentinel} className="mt-4" aria-hidden />
      <div className="sticky z-40 border-b border-[#e7e5e4] bg-[#fafaf9]/95 px-4 py-2 backdrop-blur-md" style={{ top: STICKY_TOP }}>
        <Segmented<Tab>
          label="cafe sections"
          value={tab}
          onChange={setTab}
          options={[
            { value: "overview", label: "overview" },
            { value: "menu", label: "menu" },
            { value: "reviews", label: `reviews ${reviews.all.length || ""}`.trim() },
          ]}
        />
      </div>
      <div key={tab} className="c2p-in min-h-[60dvh] pb-6">
        {tab === "overview" && <Overview cafe={cafe} />}
        {tab === "menu" && <Menu cafe={cafe} />}
        {tab === "reviews" && <Reviews cafe={cafe} />}
      </div>

      <ActionBar>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? "saved to wishlist, tap to remove" : "save to wishlist"}
            onClick={() => toggleSave(cafe)}
            className={cx("c2p-press grid h-12 w-12 shrink-0 place-items-center rounded-full border", saved ? "border-[#111] bg-[#111] text-white" : "border-[#e7e5e4] bg-white text-[#111]")}
          >
            <Bookmark key={String(saved)} size={20} strokeWidth={1.8} className={saved ? "c2p-pop fill-current" : ""} aria-hidden />
          </button>
          <button type="button" onClick={() => setListOpen(true)} aria-haspopup="dialog" className={cx(pbtn.ghost, "shrink-0 px-4")}>
            <ListPlus size={18} strokeWidth={1.8} aria-hidden /> add to list
          </button>
          <Link to={to(`cafe/${cafe.id}/review`)} className={cx(pbtn.primary, "min-w-0 flex-1 px-3")}>
            <PenLine size={17} strokeWidth={1.9} aria-hidden /> <span className="truncate">{reviews.mine ? "edit review" : "review"}</span>
          </Link>
        </div>
      </ActionBar>

      <AddToListSheet cafe={cafe} open={listOpen} onClose={() => setListOpen(false)} />
      <PeopleSheet open={friendsOpen} onClose={() => setFriendsOpen(false)} title="friends who love it" people={friends} />
    </Screen>
  );
}
