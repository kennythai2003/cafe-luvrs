// cafe detail: a scrapbook header (tilted photo stack), then the scoop, what to order, when to go,
// the deets and luvr notes.
import { useState, type KeyboardEvent } from "react";
import { Accessibility, ArrowLeft, ChevronDown, Copy, Croissant, Images, MapPin, Milk, PawPrint, PenLine, Plug, Toilet, Trees, Wifi, type LucideIcon } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { useCafe } from "../../../hooks/useCafes";
import { useCafeReviews, useCafeSummary } from "../../../hooks/useSelectors";
import { DAY_SHORT, fmtTime, money } from "../../../lib/format";
import { useToasts } from "../../../store/Toasts";
import type { Amenity, Cafe, MenuItem } from "../../../types";
import { StickerCluster } from "../components/CafeCard";
import { AddToListButton } from "../components/lists";
import { Lightbox } from "../components/Lightbox";
import { ReviewBubble } from "../components/ReviewBubble";
import { SaveHeart } from "../components/SaveHeart";
import { SlapStickerButton } from "../components/SlapSticker";
import { Avatar, EmptyState, OpenBadge, PageWrap, SectionHead, Tag, btnClass } from "../components/ui";
import { Sticker, type StickerId } from "../stickers";
import { AMENITY_LABEL, ATMOS_FLAVOUR, FLAVOUR, FLAVOURS, STICKER_EDGE, cx, flavourOf, to } from "../theme";
import NotFound from "./NotFound";

const AMENITY_ICON: Record<Amenity, LucideIcon> = {
  wifi: Wifi,
  outlets: Plug,
  "outdoor seating": Trees,
  "pet friendly": PawPrint,
  "oat milk": Milk,
  pastries: Croissant,
  accessible: Accessibility,
  restroom: Toilet,
};

export default function CafePage() {
  const { cafeId } = useParams();
  const { cafe, loading, notFound } = useCafe(cafeId);
  if (loading) return <CafeSkeleton />;
  if (notFound || !cafe) return <NotFound what="cafe" />;
  return <CafeDetail cafe={cafe} />;
}

function CafeSkeleton() {
  return (
    <PageWrap>
      <div className="grid gap-8 md:grid-cols-2" aria-busy="true" aria-label="loading cafe">
        <div className="skeleton aspect-[4/3] rounded-3xl" />
        <div className="space-y-4 pt-4">
          <div className="skeleton h-6 w-28 rounded-full" />
          <div className="skeleton h-14 w-4/5 rounded-2xl" />
          <div className="skeleton h-5 w-3/5 rounded-full" />
          <div className="flex gap-2">
            <div className="skeleton h-9 w-24 rounded-full" />
            <div className="skeleton h-9 w-28 rounded-full" />
            <div className="skeleton h-9 w-20 rounded-full" />
          </div>
          <div className="flex gap-2 pt-4">
            <div className="skeleton h-12 w-32 rounded-full" />
            <div className="skeleton h-12 w-36 rounded-full" />
          </div>
        </div>
      </div>
    </PageWrap>
  );
}

const SECTIONS = [
  { id: "scoop", label: "the scoop" },
  { id: "order", label: "what to order" },
  { id: "when", label: "when to go" },
  { id: "deets", label: "the deets" },
  { id: "notes", label: "luvr notes" },
];

function CafeDetail({ cafe }: { cafe: Cafe }) {
  const summary = useCafeSummary(cafe.id);
  const { all, mine } = useCafeReviews(cafe.id);
  const f = FLAVOUR[flavourOf(cafe.id)];
  const friends = [...summary.friendReviewers, ...summary.friendSavers.filter((u) => !summary.friendReviewers.some((r) => r.id === u.id))];

  return (
    <div className="space-y-14 md:space-y-20">
      <PageWrap>
        <Link to={to("search")} className={cx(btnClass("ghost", { size: "sm" }), "-ml-2 mb-3")}>
          <ArrowLeft size={16} aria-hidden /> all cafes
        </Link>
        <header className="grid gap-8 md:grid-cols-[1fr_1.05fr] md:items-center lg:gap-14">
          <PhotoStack cafe={cafe} />
          <div className="relative">
            <StickerCluster cafeId={cafe.id} size={58} className="mb-3" />
            <div className="flex flex-wrap items-center gap-2">
              <OpenBadge cafe={cafe} />
              <Tag flavour="caramel">
                <MapPin size={13} aria-hidden /> {cafe.neighborhood}, {cafe.city}
              </Tag>
              <Tag flavour="caramel">{"$".repeat(cafe.price ?? 0)}</Tag>
            </div>
            <h1 className="mt-3 font-play text-[46px] leading-[0.95] font-bold tracking-tight md:text-[60px] lg:text-[72px]">{cafe.name}</h1>
            <p className="mt-3 font-play text-[20px] font-medium" style={{ color: "#2d1b12" }}>
              <span className="rounded-lg px-1.5 [box-decoration-break:clone]" style={{ backgroundColor: f.mid }}>
                {cafe.tagline}
              </span>
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="vibes">
              {cafe.atmosphere.map((a) => (
                <li key={a}>
                  <span className="inline-flex h-9 items-center rounded-full border-2 border-[#2d1b12] px-3.5 font-play text-[15px] font-medium" style={{ backgroundColor: FLAVOUR[ATMOS_FLAVOUR[a]].tint }}>
                    {a}
                  </span>
                </li>
              ))}
              {summary.vibes.slice(0, 3).map((v) => (
                <li key={v}>
                  <span className="inline-flex h-9 items-center rounded-full border-2 border-dashed border-[#2d1b12]/35 bg-white px-3.5 font-play text-[15px]">“{v}”</span>
                </li>
              ))}
            </ul>
            {friends.length > 0 && (
              <p className="mt-5 flex items-center gap-3 text-[14.5px]">
                <span className="flex -space-x-2">
                  {friends.slice(0, 4).map((u) => (
                    <Avatar key={u.id} user={u} size={32} />
                  ))}
                </span>
                <span>
                  <b>{friends.slice(0, 2).map((u) => u.name.split(" ")[0]).join(" & ")}</b>
                  {friends.length > 2 ? ` + ${friends.length - 2} more` : ""} from your crew luv this
                </span>
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-2.5">
              <SaveHeart cafe={cafe} variant="pill" />
              <AddToListButton cafe={cafe} />
              <SlapStickerButton cafe={cafe} align="right" />
            </div>
            <p className="mt-3 text-[13px] opacity-60">{summary.saveCount} luvrs have this in their stash</p>
          </div>
        </header>
      </PageWrap>

      <nav aria-label="on this page" className="sticky top-[92px] z-30 hidden md:block">
        <PageWrap>
          <ul className="flex flex-wrap justify-center gap-1.5">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#c3-${s.id}`} className="squish inline-flex h-10 items-center rounded-full border-2 border-[#2d1b12] px-4 font-play text-[15px] font-medium hover:shadow-[2px_2px_0_#2d1b12]" style={{ backgroundColor: FLAVOUR[FLAVOURS[i % 4]].tint }}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </PageWrap>
      </nav>

      <PageWrap className="space-y-14 md:space-y-20">
        <section id="c3-scoop" aria-labelledby="c3-scoop-h" className="scroll-mt-40 grid gap-6 md:grid-cols-[1.3fr_1fr]">
          <div className={cx("rounded-[32px] bg-[#fffdf8] p-6 md:p-8", STICKER_EDGE)}>
            <SectionHead id="c3-scoop-h" title="the scoop" sticker="sparkle" />
            <p className="text-[18px] leading-relaxed md:text-[19px]">{cafe.description}</p>
            {cafe.tags.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="tags">
                {cafe.tags.map((t) => (
                  <li key={t}>
                    <Link to={`${to("search")}?q=${encodeURIComponent(t)}`} className="squish inline-flex rounded-full bg-[#2d1b12]/[0.06] px-3 py-1 text-[13.5px] font-bold hover:bg-[#2d1b12]/[0.12]">
                      #{t}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-[32px] p-6 md:p-8" style={{ backgroundColor: f.tint }}>
            <h3 className="font-play text-[20px] font-bold">luvrs keep ordering</h3>
            {summary.topDrinks.length ? (
              <ol className="mt-4 space-y-2.5">
                {summary.topDrinks.map((d, i) => (
                  <li key={d} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 font-play text-[16px] font-medium">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full font-bold" style={{ backgroundColor: FLAVOUR[FLAVOURS[i]].ink }}>
                      {i + 1}
                    </span>
                    {d}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-[15px] opacity-70">no favourites yet. your order could be the first!</p>
            )}
            {summary.avgRating !== null && (
              <p className="mt-4 text-[13.5px] opacity-65">
                {summary.ratedCount} of {summary.reviewCount} luvrs chose to rate it, avg {summary.avgRating.toFixed(1)} hearts
              </p>
            )}
          </div>
        </section>

        <WhatToOrder cafe={cafe} />
        <WhenToGo cafe={cafe} />
        <TheDeets cafe={cafe} />

        <section id="c3-notes" aria-labelledby="c3-notes-h" className="scroll-mt-40">
          <SectionHead
            id="c3-notes-h"
            title="luvr notes"
            kicker={`${all.length} ${all.length === 1 ? "note" : "notes"} from the community`}
            sticker="heart"
            action={
              <Link to={to(`cafe/${cafe.id}/review`)} className={cx(btnClass("strawberry", { sticker: true }), "hidden sm:inline-flex")}>
                <PenLine size={17} aria-hidden /> {mine ? "edit your note" : "write a luv letter"}
              </Link>
            }
          />
          <Link to={to(`cafe/${cafe.id}/review`)} className={cx(btnClass("strawberry", { sticker: true }), "mb-6 w-full sm:hidden")}>
            <PenLine size={17} aria-hidden /> {mine ? "edit your note" : "write a luv letter"}
          </Link>
          {all.length ? (
            <div className="grid gap-x-6 gap-y-12 pt-4 md:grid-cols-2">
              {all.map((r) => (
                <ReviewBubble key={r.id} review={r} />
              ))}
            </div>
          ) : (
            <EmptyState sticker="cup" title="no luvr notes yet" body={`be the first to tell everyone what to sip at ${cafe.name}.`}>
              <Link to={to(`cafe/${cafe.id}/review`)} className={btnClass("espresso")}>
                write the first one
              </Link>
            </EmptyState>
          )}
        </section>
      </PageWrap>
    </div>
  );
}

// scrapbook stack: click (or enter / arrow keys) cycles the top photo; a separate button opens the gallery
function PhotoStack({ cafe }: { cafe: Cafe }) {
  const [top, setTop] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const n = cafe.photos.length;
  const tilts = [-3, 4, -7];
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setTop((t) => (t + 1) % n);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setTop((t) => (t - 1 + n) % n);
    }
  };
  const layers = Array.from({ length: Math.min(3, n) }, (_, k) => cafe.photos[(top + k) % n]);

  return (
    <div className="relative px-4 pt-4 pb-10 md:px-6">
      <div className="relative aspect-[4/3]">
        {layers
          .map((p, k) => ({ p, k }))
          .reverse()
          .map(({ p, k }) =>
            k === 0 ? (
              <button
                key={p.id}
                type="button"
                onClick={() => setTop((t) => (t + 1) % n)}
                onKeyDown={onKey}
                aria-label={`photo ${top + 1} of ${n}: ${p.alt}. press to see the next one`}
                className="rise absolute inset-0 z-10 overflow-hidden rounded-[28px] border-2 border-[#2d1b12] bg-white p-2.5 pb-10 shadow-[5px_5px_0_#2d1b12]"
                style={{ rotate: `${tilts[0]}deg` }}
              >
                <Img src={p.url} w={900} h={680} alt="" className="h-full w-full rounded-[20px] object-cover" />
                <span className="absolute right-4 bottom-2.5 left-4 truncate text-left font-play text-[14px] font-medium opacity-70">{p.alt}</span>
              </button>
            ) : (
              <div key={p.id} aria-hidden className="absolute inset-0 rounded-[28px] border-2 border-[#2d1b12] bg-white p-2.5 pb-10 transition-transform duration-500" style={{ rotate: `${tilts[k]}deg`, translate: `${k * 10}px ${k * 4}px` }}>
                <Img src={p.url} w={500} h={380} alt="" className="h-full w-full rounded-[20px] object-cover" />
              </div>
            ),
          )}
        <span className="absolute -top-5 -left-3 z-20" aria-hidden>
          <Sticker id={(["sun", "heart", "leaf", "croissant"] as StickerId[])[top % 4]} size={62} tilt={-14} />
        </span>
      </div>
      <div className="absolute right-6 -bottom-1 left-6 z-20 flex items-center justify-between">
        <span className="flex gap-1.5" aria-hidden>
          {cafe.photos.map((p, i) => (
            <span key={p.id} className={cx("h-2.5 rounded-full border-2 border-[#2d1b12] transition-all duration-300", i === top ? "w-6 bg-[#ff6b8b]" : "w-2.5 bg-white")} />
          ))}
        </span>
        <button type="button" onClick={() => setLightbox(top)} className={btnClass("white", { size: "sm", sticker: true })}>
          <Images size={16} aria-hidden /> all {n} photos
        </button>
      </div>
      {lightbox !== null && <Lightbox photos={cafe.photos} start={lightbox} onClose={() => setLightbox(null)} title={cafe.name} />}
    </div>
  );
}

function WhatToOrder({ cafe }: { cafe: Cafe }) {
  const [open, setOpen] = useState<string | null>(null);
  const items = cafe.menu.flatMap((s) => s.items.map((i) => ({ ...i, section: s.title })));
  const sigs = items.filter((i) => i.signature);
  const picks: Array<MenuItem & { section: string }> = sigs.length >= 3 ? sigs : [...sigs, ...items.filter((i) => !i.signature && i.note)].slice(0, 3);
  const stickerFor = (s: string): StickerId => (/bak|pastr|sweet|food/.test(s) ? "croissant" : /matcha|tea|not coffee|hojicha/.test(s) ? "leaf" : "cup");

  return (
    <section id="c3-order" aria-labelledby="c3-order-h" className="scroll-mt-40">
      <SectionHead id="c3-order-h" title="what to order" kicker="the stars of the menu" sticker="croissant" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map((m, i) => {
          const fl = FLAVOUR[FLAVOURS[(i + 1) % 4]];
          return (
            <li key={m.name} className="lift wiggle-parent relative rounded-3xl p-5" style={{ backgroundColor: fl.ink, rotate: `${i % 2 ? 1.2 : -1.2}deg` }}>
              <Sticker id={stickerFor(m.section)} size={54} tilt={-10} />
              <p className="mt-3 font-play text-[22px] leading-tight font-bold" style={{ color: fl.ink === "#6f7cff" ? "#fff" : undefined }}>
                {m.name}
              </p>
              {m.note && <p className="mt-1 text-[14.5px]" style={{ color: fl.ink === "#6f7cff" ? "#fff" : undefined }}>{m.note}</p>}
              <span className="absolute top-4 right-4 rounded-full bg-white px-3 py-1 font-play text-[15px] font-semibold">{money(m.price)}</span>
              {m.signature && <span className="mt-3 inline-block rounded-full bg-[#2d1b12] px-2.5 py-0.5 text-[12px] font-extrabold text-[#fff6e9]">house signature</span>}
            </li>
          );
        })}
      </ul>

      <div className="mt-6 overflow-hidden rounded-3xl border-2 border-[#2d1b12] bg-[#fffdf8]">
        <h3 className="sr-only">full menu</h3>
        {cafe.menu.map((s, i) => {
          const isOpen = open === s.title;
          const panel = `c3-menu-${i}`;
          return (
            <div key={s.title} className={cx(i > 0 && "border-t-2 border-[#2d1b12]/10")}>
              <h4>
                <button type="button" aria-expanded={isOpen} aria-controls={panel} onClick={() => setOpen(isOpen ? null : s.title)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-play text-[18px] font-semibold hover:bg-[#fdecd0]/60">
                  <span className="flex items-center gap-3">
                    <span className="size-3 rounded-full" style={{ backgroundColor: FLAVOUR[FLAVOURS[i % 4]].ink }} aria-hidden />
                    {s.title}
                    <span className="font-round text-[13px] font-bold opacity-50">{s.items.length}</span>
                  </span>
                  <ChevronDown size={20} className={cx("transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]", isOpen && "rotate-180")} aria-hidden />
                </button>
              </h4>
              <div id={panel} hidden={!isOpen} className="px-5 pb-4">
                <ul className="divide-y-2 divide-dashed divide-[#2d1b12]/10">
                  {s.items.map((m) => (
                    <li key={m.name} className="flex items-baseline justify-between gap-4 py-2.5">
                      <span>
                        <span className="font-bold">{m.name}</span>
                        {m.signature && <span className="ml-2 text-[12px] font-extrabold text-[#e04a6b]">♥ signature</span>}
                        {m.note && <span className="block text-[14px] opacity-65">{m.note}</span>}
                      </span>
                      <span className="shrink-0 font-play font-semibold">{money(m.price)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function WhenToGo({ cafe }: { cafe: Cafe }) {
  const today = new Date().getDay();
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <section id="c3-when" aria-labelledby="c3-when-h" className="scroll-mt-40">
      <SectionHead id="c3-when-h" title="when to go" kicker={`today is ${DAY_SHORT[today]}`} sticker="sun" />
      <ol className="grid grid-cols-7 gap-1.5 sm:gap-3">
        {order.map((d) => {
          const h = cafe.hours[d];
          const isToday = d === today;
          return (
            <li
              key={d}
              aria-current={isToday ? "date" : undefined}
              className={cx("flex flex-col items-center rounded-2xl px-0.5 py-3 text-center sm:rounded-3xl sm:py-5", isToday ? "border-2 border-[#2d1b12] bg-[#f2b35a] shadow-[3px_3px_0_#2d1b12]" : h ? "bg-white" : "bg-[#2d1b12]/[0.05]")}
              style={isToday ? { rotate: "-2deg" } : undefined}
            >
              <span className={cx("font-play text-[15px] font-bold sm:text-[18px]", !h && "opacity-45")}>{DAY_SHORT[d]}</span>
              {isToday && <span className="mt-0.5 text-[10px] font-extrabold sm:text-[11px]">today</span>}
              {h ? (
                <span className="mt-2 text-[11px] leading-tight font-bold sm:text-[14px]">
                  {fmtTime(h.open)}
                  <span className="block opacity-50" aria-hidden>
                    ↓
                  </span>
                  <span className="sr-only"> to </span>
                  {fmtTime(h.close)}
                </span>
              ) : (
                <span className="mt-2 text-[11px] font-bold opacity-50 sm:text-[14px]">napping</span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function TheDeets({ cafe }: { cafe: Cafe }) {
  const { toast } = useToasts();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cafe.address);
      toast("address copied. go get that coffee!");
    } catch {
      toast("couldn't reach your clipboard, here it is: " + cafe.address, { tone: "error", ms: 5000 });
    }
  };
  return (
    <section id="c3-deets" aria-labelledby="c3-deets-h" className="scroll-mt-40">
      <SectionHead id="c3-deets-h" title="the deets" sticker="cat" />
      <div className="grid gap-4 md:grid-cols-[1fr_1.3fr]">
        <div className="rounded-3xl bg-[#e5e7ff] p-6">
          <p className="flex items-start gap-2 font-play text-[19px] leading-snug font-semibold">
            <MapPin size={20} className="mt-1 shrink-0" aria-hidden />
            {cafe.address}
          </p>
          <p className="mt-1 pl-7 text-[14.5px] opacity-70">in {cafe.neighborhood}</p>
          <button type="button" onClick={copy} className={cx(btnClass("white", { sticker: true, size: "sm" }), "mt-4 ml-7")}>
            <Copy size={15} aria-hidden /> copy address
          </button>
          <dl className="mt-6 grid grid-cols-2 gap-3 text-[14.5px]">
            {cafe.roaster && (
              <div className="col-span-2 rounded-2xl bg-white/70 p-3">
                <dt className="text-[12.5px] font-extrabold opacity-55">beans from</dt>
                <dd className="font-bold">{cafe.roaster}</dd>
              </div>
            )}
            {cafe.founded && (
              <div className="rounded-2xl bg-white/70 p-3">
                <dt className="text-[12.5px] font-extrabold opacity-55">brewing since</dt>
                <dd className="font-bold">{cafe.founded}</dd>
              </div>
            )}
            <div className="rounded-2xl bg-white/70 p-3">
              <dt className="text-[12.5px] font-extrabold opacity-55">price</dt>
              <dd className="font-bold">{["", "easy on the wallet", "a little treat", "a splurge"][cafe.price ?? 0]}</dd>
            </div>
          </dl>
        </div>
        <div className="rounded-3xl bg-[#fffdf8] p-6 shadow-[0_0_0_2px_rgba(45,27,18,0.08)]">
          <h3 className="font-play text-[19px] font-bold">good to know</h3>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {cafe.amenities.map((a, i) => {
              const Icon = AMENITY_ICON[a];
              const fl = FLAVOUR[FLAVOURS[i % 4]];
              return (
                <li key={a} className="flex items-center gap-2.5 rounded-2xl p-2.5 font-bold" style={{ backgroundColor: fl.tint }}>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-[#2d1b12]" style={{ backgroundColor: fl.ink }}>
                    <Icon size={17} aria-hidden />
                  </span>
                  <span className="text-[14px] leading-tight">{AMENITY_LABEL[a]}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
