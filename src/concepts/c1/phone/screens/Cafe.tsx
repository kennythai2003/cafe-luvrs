// a cafe as a phone screen: a full-bleed photo plate you can swipe, the title block, and a
// segmented control for "the page / the menu / the entries" instead of one long spread.
// keep, file under… and write live in the bottom action bar.
import { useRef, useState } from "react";
import { Bookmark, BookmarkCheck, Copy, FolderPlus, MapPin, PenLine, Share } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArtCanvas } from "../../../../art";
import { ActionBar, AppBar, BarButton, Segmented, useHideTabBar } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { useCafe } from "../../../../hooks/useCafes";
import { useCafeReviews, useCafeSummary, useCollections } from "../../../../hooks/useSelectors";
import { DAY_NAMES, fmtHours, money, openState, priceLabel } from "../../../../lib/format";
import { AMENITIES } from "../../../../lib/search";
import { useToasts } from "../../../../store/Toasts";
import type { Cafe } from "../../../../types";
import { Avatar, Hand, InkDots, Skeleton, Stamp } from "../../components/ui";
import { ART, roman, to } from "../../theme";
import { EntryItem } from "../entries";
import { takeSection } from "../flash";
import { FileUnderSheet } from "../sheets";
import { Blank, copyText, cx, pbtn, useKeep } from "../ui";
import Lost from "./Lost";

type Section = "page" | "menu" | "entries";
const SECTIONS: Array<{ value: Section; label: string }> = [
  { value: "page", label: "the page" },
  { value: "menu", label: "the menu" },
  { value: "entries", label: "the entries" },
];
const PRICE_WORDS: Record<number, string> = { 1: "easy on the wallet", 2: "a treat", 3: "a splurge" };

export default function CafeScreen() {
  const { cafeId } = useParams();
  const { cafe, loading } = useCafe(cafeId);
  useHideTabBar();
  if (loading) return <CafeSkeleton />;
  if (!cafe) return <Lost what="this page" />;
  return <CafePage cafe={cafe} />;
}

function CafePage({ cafe }: { cafe: Cafe }) {
  const [params] = useSearchParams();
  const [section, setSection] = useState<Section>(() => {
    const initial = takeSection() ?? params.get("s");
    return initial === "menu" || initial === "entries" ? initial : "page";
  });
  const [filing, setFiling] = useState(false);
  const keep = useKeep(cafe);
  const s = useCafeSummary(cafe.id);
  const { all, mine } = useCafeReviews(cafe.id);
  const filed = useCollections().filter((c) => c.cafeIds.includes(cafe.id));
  const { toast } = useToasts();
  const top = useRef<HTMLDivElement>(null);

  const switchTo = (v: Section) => {
    setSection(v);
    // keep the segmented control in view, so the new section starts right under it
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 110) el.scrollIntoView({ block: "start" });
  };

  const share = async () => toast((await copyText(window.location.href)) ? "demo: a link to this page was copied" : "demo: sharing arrives with the real app", { tone: "info" });

  return (
    <>
      <AppBar
        overMedia
        solidAfter={300}
        back={to.home}
        title={cafe.name}
        actions={
          <>
            <BarButton label="share (demo: copies a link)" onClick={share}>
              <Share size={19} aria-hidden />
            </BarButton>
            <BarButton label={keep.kept ? `kept: take ${cafe.name} off your shelf` : `keep ${cafe.name}`} pressed={keep.kept} onClick={keep.toggle}>
              <span key={keep.press} className={keep.press ? "cj-stamp-press" : ""}>
                {keep.kept ? <BookmarkCheck size={20} aria-hidden fill="currentColor" fillOpacity={0.25} /> : <Bookmark size={20} aria-hidden />}
              </span>
            </BarButton>
          </>
        }
      />

      <PhotoPlate cafe={cafe} kept={keep.kept} press={keep.press} />

      {/* title block */}
      <header className="px-5 pt-5">
        <p className="font-journal text-[12.5px] tracking-[0.13em] text-(--muted)">
          {cafe.city} · {cafe.neighborhood}
          {cafe.founded && <> · since {cafe.founded}</>}
        </p>
        <h1 className="mt-1.5 font-journal text-[36px] leading-[0.98] font-[380] tracking-[-0.025em] text-(--ink)">{cafe.name}</h1>
        <p className="mt-2 font-journal text-[18px] italic leading-snug text-(--ink-2)/85">{cafe.tagline}</p>
        <OpenLine cafe={cafe} reviewCount={s.reviewCount} />
        {(s.friendReviewers.length > 0 || s.friendSavers.length > 0) && (
          <div className="mt-4 flex items-center gap-3">
            <span className="flex -space-x-2">
              {[...s.friendReviewers, ...s.friendSavers]
                .filter((u, i, xs) => xs.findIndex((x) => x.id === u.id) === i)
                .slice(0, 4)
                .map((u) => (
                  <Avatar key={u.id} user={u} size={28} />
                ))}
            </span>
            <p className="min-w-0 flex-1 text-[14px] leading-snug text-(--ink-2)">
              {s.friendReviewers.length > 0 && <>{s.friendReviewers.map((u) => u.name.split(" ")[0]).join(", ")} wrote about it. </>}
              {s.friendSavers.length > 0 && <>{s.friendSavers.map((u) => u.name.split(" ")[0]).join(", ")} kept it.</>}
            </p>
          </div>
        )}
      </header>

      <div ref={top} className="scroll-mt-[var(--cjp-top)]" />
      <div className="cjp-sticky mt-5 px-4 py-2">
        <Segmented
          label="sections of this page"
          value={section}
          onChange={switchTo}
          options={SECTIONS.map((o) => ({ value: o.value, label: o.value === "entries" && all.length ? `${o.label} · ${all.length}` : o.label }))}
        />
      </div>

      <div key={section} className="cj-fade min-h-[50dvh]">
        {section === "page" && <ThePage cafe={cafe} filedCount={filed.length} onFile={() => setFiling(true)} />}
        {section === "menu" && (cafe.menu.length ? <MenuCard cafe={cafe} /> : <Blank title="no menu yet.">nobody has copied it into the journal.</Blank>)}
        {section === "entries" && (
          <section aria-label="entries" className="pt-2">
            {all.length === 0 ? (
              <Blank
                art={<ArtCanvas piece={ART.beans} />}
                title="a blank page, waiting."
                action={
                  <Link to={to.review(cafe.id)} state={{ from: "cafe" }} className={pbtn("ink", "w-full max-w-[280px]")}>
                    be the first to write
                  </Link>
                }
              >
                tell people what you drank and how the room felt.
              </Blank>
            ) : (
              all.map((r) => <EntryItem key={r.id} review={r} />)
            )}
          </section>
        )}
      </div>

      <ActionBar>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={keep.toggle}
            aria-pressed={keep.kept}
            className={cx(
              "inline-flex h-12 shrink-0 items-center gap-1.5 rounded-full border px-4 font-journal text-[16px] transition-colors active:scale-[0.97]",
              keep.kept ? "border-(--seal) bg-(--seal) text-(--paper-hi)" : "border-(--ink-2)/40 text-(--ink-2) active:bg-(--paper-lo)",
            )}
          >
            <span key={keep.press} className={cx("inline-flex", keep.press > 0 && "cj-stamp-press")}>
              {keep.kept ? <BookmarkCheck size={18} aria-hidden /> : <Bookmark size={18} aria-hidden />}
            </span>
            {keep.kept ? "kept" : "keep"}
          </button>
          <button
            type="button"
            onClick={() => setFiling(true)}
            aria-haspopup="dialog"
            aria-label={filed.length ? `file under… (in ${filed.length} chapters)` : "file under…"}
            className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full border border-(--ink-2)/40 text-(--ink-2) active:scale-95 active:bg-(--paper-lo)"
          >
            <FolderPlus size={19} aria-hidden />
            {filed.length > 0 && <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-(--seal) px-1 font-journal text-[11px] text-(--paper-hi)">{filed.length}</span>}
          </button>
          <Link to={to.review(cafe.id)} state={{ from: "cafe" }} className={pbtn("ink", "min-w-0 flex-1 px-3")}>
            <PenLine size={17} aria-hidden className="shrink-0" />
            <span className="truncate">{mine ? "edit your entry" : "write an entry"}</span>
          </Link>
        </div>
      </ActionBar>

      <FileUnderSheet cafe={cafe} open={filing} onClose={() => setFiling(false)} />
    </>
  );
}

// ---------------------------------------------------------------- photo plate
function PhotoPlate({ cafe, kept, press }: { cafe: Cafe; kept: boolean; press: number }) {
  const [idx, setIdx] = useState(0);
  const n = cafe.photos.length;
  return (
    <figure className="relative">
      <ul
        className="cjp-pager h-[min(112vw,500px)] bg-(--paper-lo)"
        aria-label={`photos of ${cafe.name}, swipe for more`}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIdx(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
        }}
      >
        {cafe.photos.map((p, i) => (
          <li key={p.id} aria-label={`plate ${i + 1} of ${n}`}>
            <Img src={p.url} w={800} h={900} alt={p.alt} className="cj-photo h-full w-full object-cover" />
          </li>
        ))}
      </ul>
      {/* a soft paper fade under the top bar keeps its buttons legible on bright photos */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#2b1d16]/30 to-transparent" />
      {kept && (
        <span key={press} aria-hidden className="cjp-seal cj-soak absolute right-4 bottom-12">
          kept
        </span>
      )}
      <figcaption className="flex items-center gap-3 px-5 pt-2">
        <span className="min-w-0 flex-1 truncate font-journal text-[13px] italic text-(--muted)">
          plate {roman(idx + 1)} of {roman(n)}. {cafe.photos[idx]?.alt}
        </span>
        <span className="flex shrink-0 gap-1.5" aria-hidden>
          {cafe.photos.map((p, i) => (
            <span key={p.id} className={cx("h-1.5 rounded-full transition-all", i === idx ? "w-4 bg-(--ink-2)" : "w-1.5 bg-(--ink-2)/25")} />
          ))}
        </span>
      </figcaption>
    </figure>
  );
}

function OpenLine({ cafe, reviewCount }: { cafe: Cafe; reviewCount: number }) {
  const o = openState(cafe);
  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-(--muted)">
      <span className={cx("inline-flex items-center gap-1.5", o.open && "text-(--ink-2)")}>
        <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", o.open ? "bg-(--seal)" : "bg-(--faint)")} />
        {o.label}
      </span>
      <span>{priceLabel(cafe.price)}</span>
      <span>
        {reviewCount} {reviewCount === 1 ? "entry" : "entries"}
      </span>
    </p>
  );
}

// ---------------------------------------------------------------- the page
function ThePage({ cafe, filedCount, onFile }: { cafe: Cafe; filedCount: number; onFile: () => void }) {
  const s = useCafeSummary(cafe.id);
  const { toast } = useToasts();
  const today = new Date().getDay();
  const feeling = [...cafe.atmosphere, ...s.vibes.filter((v) => !cafe.atmosphere.includes(v as never))].slice(0, 7);

  return (
    <div className="pt-4">
      <p className="cj-dropcap px-5 font-journal text-[18px] leading-[1.65] text-(--ink-2)">{cafe.description}</p>

      <div className="mt-7 grid grid-cols-2 gap-5 px-5">
        <div>
          <p className="font-journal text-[12px] tracking-[0.13em] text-(--muted)">people drink</p>
          {s.topDrinks.length ? (
            <ul className="mt-1">
              {s.topDrinks.map((d) => (
                <li key={d} className="font-hand text-[23px] leading-tight text-(--ink-2)">
                  {d}
                </li>
              ))}
            </ul>
          ) : (
            <Hand className="mt-1 block text-[20px]">nobody's written it down yet</Hand>
          )}
        </div>
        <div hidden={!feeling.length}>
          <p className="font-journal text-[12px] tracking-[0.13em] text-(--muted)">the feeling</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {feeling.map((v, i) => (
              <li key={v} className={i % 2 ? "rotate-1" : "-rotate-1"}>
                <Stamp tone={i < cafe.atmosphere.length ? "ink" : "seal"}>{v}</Stamp>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h2 className="mt-9 px-5 pb-2 font-journal text-[21px] text-(--ink)">the details</h2>
      <div className="cj-card mx-4 overflow-hidden rounded-[14px]">
        <ul className="divide-y divide-(--rule)">
          <li className="flex items-center gap-3 py-2 pr-1.5 pl-4">
            <MapPin size={18} aria-hidden className="shrink-0 text-(--seal)" />
            <span className="min-w-0 flex-1 font-journal text-[15.5px] leading-snug text-(--ink-2)">{cafe.address}</span>
            <button
              type="button"
              onClick={async () => toast((await copyText(cafe.address)) ? "address copied to your clipboard" : "couldn't reach the clipboard", { tone: "info" })}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3 font-journal text-[14px] text-(--ink-2) active:bg-(--paper-lo)"
            >
              <Copy size={15} aria-hidden /> copy
            </button>
          </li>
          <li className="px-4 py-3">
            <p className="flex items-baseline justify-between">
              <span className="font-hand text-[20px] text-(--muted)">hours</span>
              <span className={cx("font-journal text-[13.5px]", openState(cafe).open ? "text-(--seal)" : "text-(--faint)")}>{openState(cafe).label}</span>
            </p>
            <table hidden={!cafe.hours.length} className="mt-1 w-full font-journal text-[15px]">
              <caption className="sr-only">opening hours</caption>
              <tbody>
                {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                  const on = d === today;
                  return (
                    <tr key={d} aria-current={on ? "date" : undefined} className={on ? "text-(--ink)" : "text-(--ink-2)/70"}>
                      <th scope="row" className={cx("py-[5px] text-left font-normal", on && "rounded-l-md bg-(--paper-lo) pl-2")}>
                        <span className={on ? "cj-underline" : ""}>{DAY_NAMES[d]}</span>
                        {on && <span className="ml-1.5 font-hand text-[17px] text-(--seal)">today</span>}
                      </th>
                      <td className={cx("py-[5px] text-right tabular-nums", on && "rounded-r-md bg-(--paper-lo) pr-2")}>{fmtHours(cafe.hours[d])}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </li>
          {cafe.website && (
            <li>
              <a href={cafe.website} target="_blank" rel="noreferrer" className="flex min-h-[48px] items-center px-4 font-journal text-[15.5px] text-(--ink-2) underline underline-offset-4">
                their website
              </a>
            </li>
          )}
          {cafe.phone && (
            <li>
              <a href={`tel:${cafe.phone}`} className="flex min-h-[48px] items-center px-4 font-journal text-[15.5px] text-(--ink-2)">
                {cafe.phone}
              </a>
            </li>
          )}
          {cafe.price && <li className="flex items-center gap-3 px-4 py-3">
            <span className="w-20 shrink-0 font-hand text-[20px] text-(--muted)">price</span>
            <span className="font-journal text-[15.5px] text-(--ink-2)">
              {priceLabel(cafe.price)} <span className="italic text-(--faint)">{PRICE_WORDS[cafe.price]}</span>
            </span>
          </li>}
          {cafe.roaster && (
            <li className="flex items-center gap-3 px-4 py-3">
              <span className="w-20 shrink-0 font-hand text-[20px] text-(--muted)">beans</span>
              <span className="font-journal text-[15.5px] text-(--ink-2)">{cafe.roaster}</span>
            </li>
          )}
          {s.avgRating != null && (
            <li className="flex items-center gap-3 px-4 py-3">
              <span className="w-20 shrink-0 font-hand text-[20px] text-(--muted)">ink</span>
              <InkDots value={s.avgRating} />
              <span className="text-[13px] text-(--faint)">from {s.ratedCount} who rated</span>
            </li>
          )}
          <li hidden={!cafe.amenities.length} className="px-4 py-3">
            <p className="font-hand text-[20px] text-(--muted)">checked off</p>
            <ul className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {AMENITIES.map((a) => {
                const has = cafe.amenities.includes(a);
                return (
                  <li key={a} className={cx("flex items-center gap-2 font-journal text-[14.5px]", has ? "text-(--ink-2)" : "text-(--faint) line-through decoration-(--faint)/50")}>
                    <span aria-hidden className={cx("w-4 font-hand text-[20px] leading-none", has && "text-(--seal)")}>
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
          </li>
          <li>
            <button type="button" onClick={onFile} aria-haspopup="dialog" className="cjp-row flex min-h-[52px] w-full items-center gap-3 px-4 text-left">
              <FolderPlus size={18} aria-hidden className="shrink-0 text-(--muted)" />
              <span className="flex-1 font-journal text-[15.5px] text-(--ink-2)">{filedCount ? `filed under ${filedCount} ${filedCount === 1 ? "chapter" : "chapters"}` : "not filed under a chapter yet"}</span>
              <span className="font-hand text-[20px] text-(--seal)">file under…</span>
            </button>
          </li>
        </ul>
      </div>
      <p className="mt-3 px-5 text-center font-journal text-[13px] italic text-(--faint)">{s.saveCount} people keep this page</p>
    </div>
  );
}

// ---------------------------------------------------------------- the menu
function MenuCard({ cafe }: { cafe: Cafe }) {
  return (
    <section aria-labelledby="cjp-menu" className="mx-4 mt-4 border border-(--ink-2)/60 bg-(--paper-hi) p-1.5">
      <div className="border border-(--ink-2)/30 px-4 py-6">
        <h2 id="cjp-menu" className="text-center font-journal text-[12px] tracking-[0.3em] text-(--muted)">
          the menu
        </h2>
        <p className="mt-1 text-center font-journal text-[26px] italic leading-tight text-(--ink)">{cafe.name}</p>
        <div className="mt-6 space-y-7">
          {cafe.menu.map((sec) => (
            <div key={sec.title}>
              <h3 className="mb-2 border-b border-(--rule) pb-1 font-journal text-[14px] tracking-[0.14em] text-(--seal)">{sec.title}</h3>
              <ul className="space-y-2.5">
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

// ---------------------------------------------------------------- loading
function CafeSkeleton() {
  return (
    <div aria-busy="true" aria-label="opening the page">
      <AppBar overMedia back={to.home} title="" />
      <Skeleton className="h-[min(112vw,500px)] w-full rounded-none!" />
      <div className="space-y-3 px-5 pt-6">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="mt-6 h-10 w-full rounded-[11px]!" />
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className={`h-4 ${i === 4 ? "w-1/2" : "w-full"}`} />
        ))}
      </div>
    </div>
  );
}
