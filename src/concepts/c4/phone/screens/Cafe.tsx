// a cafe, immersive: a tall full-bleed photo under a transparent bar, and the content as a linen
// card that rises over the bottom of it. photos, stories, visiting info, menu and visitors' notes,
// with save / collect / share a visit in a thumb-reach action bar.
import { Bookmark, ChevronDown, Clock, Coffee, FolderPlus, Images, MapPin, PenLine, Share, Sparkles, Wallet } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ActionBar, AppBar, BarButton, Screen, useHideTabBar } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { useCafe } from "../../../../hooks/useCafes";
import { getUser, useCafeReviews, useCafeSummary } from "../../../../hooks/useSelectors";
import { DAY_NAMES, fmtHours, money, openState, plural, priceLabel, timeAgo } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import type { Cafe, Review } from "../../../../types";
import { Dab, DabRating, DabTag, Dabs } from "../../components/Dabs";
import type { LightItem } from "../../components/Lightbox";
import { useSaveToggle } from "../../components/Save";
import { C, base, dabFor, setFor, to } from "../../theme";
import { AddToCollectionSheet } from "../CollectionSheets";
import { copyLink, useCafePhotos } from "../data";
import { useOpenComposer } from "../ShareVisit";
import { useViewer } from "../Viewer";
import { Avatar, EmptyFrame, Group, SectionHead, cx, pb } from "../ui";
import NotFoundScreen from "./NotFound";

const HERO = "h-[64dvh] min-h-[380px] max-h-[640px]";

function CafeSkeleton() {
  return (
    <div aria-busy="true" aria-label="loading cafe">
      <div className={`skeleton w-full ${HERO}`} />
      <div className="relative -mt-7 rounded-t-[28px] bg-(--linen) px-5 pt-6">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton mt-3 h-10 w-3/4 rounded" />
        <div className="skeleton mt-3 h-4 w-2/3 rounded" />
        <div className="mt-6 flex gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-40 w-32 shrink-0 rounded-[3px]" />
          ))}
        </div>
      </div>
    </div>
  );
}

function Story({ n, title, item, onOpen, children }: { n: string; title: string; item?: LightItem; onOpen: () => void; children: ReactNode }) {
  return (
    <li className="w-[calc(100vw-60px)] max-w-[360px]">
      <article className="h-full overflow-hidden rounded-[6px] bg-(--linen-2)/80" aria-label={title}>
        {item && (
          <button type="button" onClick={onOpen} className="p-photo block w-full overflow-hidden" aria-label={`view photo: ${item.photo.alt}`}>
            <Img src={item.photo.url} w={720} h={540} alt="" className="aspect-[4/3] w-full object-cover" />
          </button>
        )}
        <div className="px-4 pt-3.5 pb-4">
          <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-(--violet)">
            {n} <Dabs set={setFor(title)} count={3} size={22} />
          </p>
          <h3 className="mt-1 font-paint text-[30px] leading-none font-medium italic">{title}</h3>
          <div className="mt-2.5 text-[14px] leading-relaxed text-(--ink-2)">{children}</div>
        </div>
      </article>
    </li>
  );
}

function Note({ r, mine, onOpen, onEdit }: { r: Review; mine: boolean; onOpen: (photoId: string) => void; onEdit: () => void }) {
  const u = getUser(r.userId);
  const [more, setMore] = useState(false);
  const long = r.text.length > 180;
  return (
    <article className="border-t border-(--ink)/10 py-5">
      {r.photos.length > 0 && (
        <ul className="app-shelf mb-3.5 gap-2!">
          {r.photos.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onOpen(p.id)} className="p-photo p-press block overflow-hidden rounded-[3px] bg-(--linen-2)" aria-label={`view photo: ${p.alt}`}>
                <Img src={p.url} w={340} h={400} alt="" className={cx("object-cover", r.photos.length === 1 ? "aspect-[4/3] w-[calc(100vw-40px)] max-w-[420px]" : "h-[190px] w-[160px]")} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="px-5">
        <div className="flex items-center gap-2.5">
          {u && (
            <Link to={mine ? to.me() : to.person(u.id)} className="p-press flex min-h-11 min-w-0 flex-1 items-center gap-2.5">
              <Avatar src={u.avatar} size={34} />
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-semibold">{mine ? "you" : u.name}</span>
                <span className="block text-[11.5px] text-(--ink-2)">
                  {timeAgo(r.createdAt)}
                  {r.updatedAt ? " · edited" : ""}
                </span>
              </span>
            </Link>
          )}
          <DabRating value={r.rating} />
        </div>
        <p className="mt-2 font-paint text-[19px] leading-snug font-semibold italic text-(--violet)">favourite: {r.favoriteDrink}</p>
        <p className={cx("mt-1 text-[15px] leading-relaxed", !more && long && "line-clamp-4")}>{r.text}</p>
        {long && (
          <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more} className="h-11 text-[13px] font-semibold text-(--violet)">
            {more ? "show less" : "read the whole note"}
          </button>
        )}
        {(r.atmosphereNote || r.recommendation) && (
          <dl className="mt-2 space-y-1 text-[13px] text-(--ink-2)">
            {r.atmosphereNote && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-semibold text-(--ink)">the feeling</dt>
                <dd>{r.atmosphereNote}</dd>
              </div>
            )}
            {r.recommendation && (
              <div className="flex gap-2">
                <dt className="shrink-0 font-semibold text-(--ink)">do this</dt>
                <dd>{r.recommendation}</dd>
              </div>
            )}
          </dl>
        )}
        {r.vibes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {r.vibes.map((v) => (
              <DabTag key={v} label={v} />
            ))}
          </div>
        )}
        {mine && (
          <button type="button" onClick={onEdit} className={`${pb.ghost} mt-4 h-11 px-4 text-[14px]`}>
            <PenLine size={15} aria-hidden /> edit your visit
          </button>
        )}
      </div>
    </article>
  );
}

function Row({ icon, title, detail, children, onClick, expanded }: { icon: ReactNode; title: ReactNode; detail?: ReactNode; children?: ReactNode; onClick?: () => void; expanded?: boolean }) {
  const inner = (
    <>
      <span className="mt-0.5 shrink-0 text-(--violet)">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        {detail && <span className="mt-0.5 block text-[13px] text-(--ink-2)">{detail}</span>}
        {children}
      </span>
      {expanded !== undefined && <ChevronDown size={18} className={cx("mt-0.5 shrink-0 text-(--ink-2)/70 transition-transform duration-500", expanded && "rotate-180")} aria-hidden />}
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} aria-expanded={expanded} className="app-pressable flex min-h-[56px] w-full items-start gap-3 px-4 py-3 text-left">
      {inner}
    </button>
  ) : (
    <div className="flex min-h-[56px] items-start gap-3 px-4 py-3">{inner}</div>
  );
}

function Visiting({ cafe }: { cafe: Cafe }) {
  const { toast } = useToasts();
  const [hours, setHours] = useState(false);
  const os = openState(cafe);
  const today = new Date().getDay();
  const copyAddress = async () => {
    try {
      await navigator.clipboard?.writeText(cafe.address);
      toast("demo: maps would open here. the address is copied", { tone: "info" });
    } catch {
      toast("demo: maps would open here", { tone: "info" });
    }
  };
  return (
    <Group label="visiting">
      <Row icon={<MapPin size={18} aria-hidden />} title={cafe.address} detail="open in maps · demo: copies the address" onClick={copyAddress} />
      <div>
        <Row icon={<Clock size={18} aria-hidden />} title="hours" detail={<span className={os.open ? "text-[#4f6b3f]" : ""}>{os.label}</span>} onClick={() => setHours((h) => !h)} expanded={hours} />
        <div className="p-disclose" data-open={hours}>
          <div>
            <table className="mx-4 mb-3 w-[calc(100%-32px)] text-[14px]">
              <caption className="sr-only">opening hours</caption>
              <tbody>
                {DAY_NAMES.map((d, i) => (
                  <tr key={d} className={i === today ? "font-semibold text-(--ink)" : "text-(--ink-2)"} aria-current={i === today ? "date" : undefined}>
                    <th scope="row" className="py-1.5 pl-7 text-left font-[inherit]">
                      <span className="inline-flex items-center gap-1.5">
                        {i === today && <Dab color={C.orange} />}
                        {d}
                        {i === today && <span className="font-normal text-(--violet)">(today)</span>}
                      </span>
                    </th>
                    <td className="py-1.5 text-right">{fmtHours(cafe.hours[i])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Row icon={<Wallet size={18} aria-hidden />} title={priceLabel(cafe.price)} detail={cafe.price === 1 ? "easy on the wallet" : cafe.price === 2 ? "an everyday treat" : "a splurge"} />
      {(cafe.roaster || cafe.founded) && (
        <Row icon={<Coffee size={18} aria-hidden />} title={cafe.roaster ? `roaster: ${cafe.roaster}` : `since ${cafe.founded}`} detail={cafe.roaster && cafe.founded ? `since ${cafe.founded}` : undefined} />
      )}
      <Row icon={<Sparkles size={18} aria-hidden />} title="good to know">
        <span className="mt-2 flex flex-wrap gap-1.5">
          {cafe.amenities.map((a) => (
            <DabTag key={a} label={a} className="bg-(--linen)!" />
          ))}
        </span>
      </Row>
    </Group>
  );
}

function Menu({ cafe }: { cafe: Cafe }) {
  const [all, setAll] = useState(false);
  const sections = all ? cafe.menu : cafe.menu.slice(0, 2);
  return (
    <section className="mt-10" aria-labelledby="c4p-menu">
      <SectionHead id="c4p-menu" title="the menu" kicker="a price list on the wall" set="rose" />
      <p className="mt-1.5 px-5 text-[12px] text-(--ink-2)">
        <Dab color={C.rose} className="mr-1 inline" /> marks a house signature
      </p>
      <div className="mt-4 space-y-6 px-5">
        {sections.map((s) => (
          <section key={s.title} aria-label={s.title}>
            <h3 className="border-b border-(--ink)/15 pb-1.5 text-[11px] font-bold tracking-[0.2em] text-(--violet)">{s.title}</h3>
            <ul className="mt-2.5 space-y-2.5">
              {s.items.map((it) => (
                <li key={it.name}>
                  <div className="flex items-baseline gap-2">
                    <span className="font-paint text-[20px] leading-tight font-medium italic">
                      {it.name}
                      {it.signature && (
                        <>
                          <Dab color={C.rose} className="ml-1.5 inline -translate-y-0.5" />
                          <span className="sr-only"> (signature)</span>
                        </>
                      )}
                    </span>
                    <span className="p-leader" aria-hidden />
                    <span className="text-[13px] font-semibold">{money(it.price)}</span>
                  </div>
                  {it.note && <p className="text-[12px] text-(--ink-2)">{it.note}</p>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {cafe.menu.length > 2 && (
        <div className="px-5 pt-3">
          <button type="button" onClick={() => setAll((a) => !a)} aria-expanded={all} className={`${pb.ghost} h-11 w-full text-[14px]`}>
            {all ? "show less of the menu" : `show the whole menu (${cafe.menu.length} sections)`}
          </button>
        </div>
      )}
    </section>
  );
}

function CafeBody({ cafe }: { cafe: Cafe }) {
  const { all, mine } = useCafeReviews(cafe.id);
  const summary = useCafeSummary(cafe.id);
  const photos = useCafePhotos(cafe, all);
  const { open } = useViewer();
  const { meId, isSaved } = useStore();
  const { toast } = useToasts();
  const toggleSave = useSaveToggle();
  const openComposer = useOpenComposer();
  const [collect, setCollect] = useState(false);
  const [solidAfter] = useState(() => Math.max(200, Math.round(Math.min(640, Math.max(380, window.innerHeight * 0.64))) - 120));

  const os = openState(cafe);
  const saved = isSaved(cafe.id);
  const at = (photoId: string) => open(photos, Math.max(0, photos.findIndex((p) => p.photo.id === photoId)));
  const signature = cafe.menu.flatMap((s) => s.items.filter((i) => i.signature));
  const voice = all.find((r) => r.atmosphereNote) ?? all[0];
  const visitorPhoto = photos.find((p) => p.userId) ?? photos[3] ?? photos[0];
  const ordered = [...all].sort((a, b) => Number(b.photos.length > 0) - Number(a.photos.length > 0));
  const friends = [...summary.friendReviewers, ...summary.friendSavers.filter((f) => !summary.friendReviewers.includes(f))];

  const share = async () => {
    const ok = await copyLink(to.cafe(cafe.id));
    toast(ok ? "demo: a link to this cafe is copied" : "demo: a share sheet would open here", { tone: "info" });
  };

  return (
    <>
      <AppBar
        overMedia
        back={base}
        solidAfter={solidAfter}
        title={cafe.name}
        actions={
          <>
            <BarButton label="share this cafe (demo: copies a link)" onClick={share}>
              <Share size={19} aria-hidden />
            </BarButton>
            <BarButton label={saved ? `remove ${cafe.name} from wishlist` : `save ${cafe.name} to wishlist`} pressed={saved} onClick={() => toggleSave(cafe.id)}>
              <Bookmark size={19} aria-hidden fill={saved ? "currentColor" : "none"} />
            </BarButton>
          </>
        }
      />

      {/* the hero photograph */}
      <div className={`relative overflow-hidden bg-(--ink) ${HERO}`}>
        <button type="button" onClick={() => open(photos, 0)} className="p-photo absolute inset-0 block" aria-label={`view all ${photos.length} photos of ${cafe.name}`}>
          <Img src={cafe.photos[0].url} w={900} h={1200} alt={cafe.photos[0].alt} className="h-full w-full object-cover" loading="eager" fetchPriority="high" />
        </button>
        <span className="pointer-events-none absolute right-4 bottom-11 inline-flex h-8 items-center gap-1.5 rounded-full bg-(--ink)/60 px-3 text-[12px] font-semibold text-(--linen) backdrop-blur-sm">
          <Images size={14} aria-hidden /> {photos.length}
        </span>
      </div>

      {/* the linen card over the photo */}
      <article className="relative -mt-7 rounded-t-[28px] bg-(--linen) pt-6 shadow-[0_-12px_30px_-20px_rgba(36,33,58,.5)]">
        <header className="px-5">
          <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-(--violet)">
            <Dabs set="sun" count={3} size={22} /> {cafe.neighborhood} · {cafe.city}
          </p>
          <h1 className="mt-1.5 font-paint text-[44px] leading-[0.95] font-medium italic">{cafe.name}</h1>
          <p className="mt-1.5 font-paint text-[20px] leading-snug italic text-(--ink-2)">{cafe.tagline}</p>
          <p className="mt-2.5 text-[13px] text-(--ink-2)">
            <span className={os.open ? "font-semibold text-[#4f6b3f]" : ""}>{os.label}</span> · {priceLabel(cafe.price)} · {plural(summary.reviewCount, "note")} · saved by {summary.saveCount}
          </p>
          <div className="-mx-1 mt-3 flex flex-wrap gap-0.5">
            {cafe.atmosphere.map((a) => (
              <Link key={a} to={to.search(`vibe=${encodeURIComponent(a)}`)} className="p-press grid min-h-11 place-items-center px-1">
                <DabTag label={a} />
              </Link>
            ))}
          </div>
        </header>

        {/* every photo, the cafe's and visitors' */}
        <section className="mt-6" aria-labelledby="c4p-photos">
          <SectionHead id="c4p-photos" title="every photo" kicker={`${photos.length} prints`} />
          <ul className="app-shelf mt-3 gap-2!">
            {photos.map((p, i) => (
              <li key={p.photo.id}>
                <button type="button" onClick={() => open(photos, i)} className="p-photo p-press relative block overflow-hidden rounded-[3px] bg-(--linen-2)" aria-label={`view photo: ${p.photo.alt}`}>
                  <Img src={p.photo.url} w={300} h={380} alt="" className="h-[190px] w-[150px] object-cover" />
                  {p.userId && <span className="absolute bottom-1.5 left-1.5 bg-(--linen) px-1.5 py-0.5 text-[10.5px] font-semibold">by {p.userId === meId ? "you" : getUser(p.userId)?.name.split(" ")[0]}</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* the three stories, swipeable */}
        <section className="mt-9" aria-labelledby="c4p-stories">
          <SectionHead id="c4p-stories" title="three rooms of it" kicker="swipe the stories" set="leaf" />
          <ul className="app-shelf mt-3 items-stretch pb-1">
            <Story n="i." title="the room" item={photos.find((p) => p.photo.id === cafe.photos[2]?.id) ?? photos[0]} onOpen={() => at((cafe.photos[2] ?? cafe.photos[0]).id)}>
              <p className="font-paint text-[19px] leading-snug italic text-(--ink)">{cafe.description}</p>
            </Story>
            <Story n="ii." title="the cup" item={photos.find((p) => p.photo.id === cafe.photos[1]?.id)} onOpen={() => at(cafe.photos[1]?.id ?? cafe.photos[0].id)}>
              {signature.length > 0 && (
                <ul className="space-y-0.5">
                  {signature.map((s) => (
                    <li key={s.name} className="font-paint text-[20px] italic text-(--ink)">
                      {s.name}
                      {s.note && <span className="font-manrope text-[12px] not-italic text-(--ink-2)"> · {s.note}</span>}
                    </li>
                  ))}
                </ul>
              )}
              {summary.topDrinks.length > 0 && <p className="mt-2">people keep ordering {summary.topDrinks.join(", ")}.</p>}
              <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-(--ink)">
                {cafe.coffeeTypes.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1">
                    <Dab color={dabFor(t)} /> {t}
                  </span>
                ))}
              </p>
            </Story>
            <Story n="iii." title="the people" item={visitorPhoto} onOpen={() => visitorPhoto && at(visitorPhoto.photo.id)}>
              {voice ? (
                <blockquote>
                  <p className="font-paint text-[20px] leading-snug italic text-(--ink)">“{voice.atmosphereNote ?? voice.text.slice(0, 140)}”</p>
                  <footer className="mt-1 text-[12px]">— {voice.userId === meId ? "you" : getUser(voice.userId)?.name}</footer>
                </blockquote>
              ) : (
                <p>no one has left a note yet. you could be the first to say what it feels like in here.</p>
              )}
              {friends.length > 0 && <p className="mt-2 text-[12.5px]">people you follow who love it: {friends.map((u) => u.name).join(", ")}</p>}
            </Story>
          </ul>
        </section>

        <div className="mt-10">
          <Visiting cafe={cafe} />
        </div>

        <Menu cafe={cafe} />

        {/* visitors' notes, photos first */}
        <section className="mt-11" aria-labelledby="c4p-notes">
          <SectionHead
            id="c4p-notes"
            title="visitors' notes"
            kicker={`${plural(all.length, "note")}${summary.avgRating ? ` · those who rated gave ${summary.avgRating.toFixed(1)}` : ""}`}
            set="dusk"
          />
          {summary.vibes.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5 px-5">
              {summary.vibes.map((v) => (
                <DabTag key={v} label={v} />
              ))}
            </div>
          )}
          {all.length === 0 ? (
            <EmptyFrame title="no notes yet" body="been here? a photo and a favourite drink is all it takes." set="leaf">
              <button type="button" className={pb.primary} onClick={() => openComposer(cafe.id)}>
                share the first visit
              </button>
            </EmptyFrame>
          ) : (
            <div className="mt-4">
              {ordered.map((r) => (
                <Note key={r.id} r={r} mine={r.userId === meId} onOpen={at} onEdit={() => openComposer(cafe.id)} />
              ))}
            </div>
          )}
        </section>
      </article>

      <ActionBar>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => toggleSave(cafe.id)} aria-pressed={saved} className={cx("p-press flex h-12 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-semibold", saved ? "bg-(--gold) text-(--ink)" : "text-(--ink) active:bg-(--linen-2)")}>
            <Bookmark size={19} aria-hidden fill={saved ? "currentColor" : "none"} />
            {saved ? "saved" : "save"}
          </button>
          <button type="button" onClick={() => setCollect(true)} className="p-press flex h-12 w-[68px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-semibold text-(--ink) active:bg-(--linen-2)" aria-label="collect, add to collection">
            <FolderPlus size={19} aria-hidden />
            collect
          </button>
          <button type="button" onClick={() => openComposer(cafe.id)} className={`${pb.primary} min-w-0 flex-1`}>
            <PenLine size={17} aria-hidden /> {mine ? "edit your visit" : "share a visit"}
          </button>
        </div>
      </ActionBar>

      <AddToCollectionSheet cafeId={cafe.id} open={collect} onClose={() => setCollect(false)} />
    </>
  );
}

export default function CafeScreen() {
  const { cafeId } = useParams();
  const { cafe, loading, notFound } = useCafe(cafeId);
  // a detail screen: no tab bar, even while the skeleton shows
  useHideTabBar();
  if (!loading && (notFound || !cafe)) return <NotFoundScreen what="cafe" />;
  return (
    <Screen>
      {loading || !cafe ? (
        <>
          <AppBar overMedia back={base} />
          <CafeSkeleton />
        </>
      ) : (
        <CafeBody key={cafe.id} cafe={cafe} />
      )}
    </Screen>
  );
}
