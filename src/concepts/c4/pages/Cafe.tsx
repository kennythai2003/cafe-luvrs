import { FolderPlus, Images, MapPin, PenLine } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { useCafe } from "../../../hooks/useCafes";
import { getUser, useCafeReviews, useCafeSummary } from "../../../hooks/useSelectors";
import { DAY_NAMES, fmtHours, money, openState, plural, priceLabel, timeAgo } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { Cafe, Review } from "../../../types";
import { AddToCollection } from "../components/Collections";
import { Dab, DabRating, DabRule, DabTag, Dabs } from "../components/Dabs";
import { btn } from "../components/Dialog";
import { useLightbox, type LightItem } from "../components/Lightbox";
import { SaveButton } from "../components/Save";
import { C, dabFor, setFor, to } from "../theme";
import NotFound from "./NotFound";

function CafeSkeleton() {
  return (
    <div aria-busy="true" aria-label="loading cafe">
      <div className="skeleton h-[72vh] min-h-[440px] w-full" />
      <div className="mx-auto mt-16 grid max-w-[1200px] gap-10 px-4 md:grid-cols-2 md:px-8">
        <div className="skeleton aspect-[4/5]" />
        <div className="space-y-4 pt-10">
          <div className="skeleton h-10 w-1/2 rounded" />
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-5/6 rounded" />
          <div className="skeleton h-4 w-2/3 rounded" />
        </div>
      </div>
    </div>
  );
}

// all photos of a cafe: its own, then everything visitors attached, without repeats
function usePhotoSet(cafe: Cafe | null, reviews: Review[]): LightItem[] {
  return useMemo(() => {
    if (!cafe) return [];
    const seen = new Set<string>();
    const out: LightItem[] = [];
    cafe.photos.forEach((p) => {
      seen.add(p.id);
      out.push({ photo: p, cafeId: cafe.id });
    });
    reviews.forEach((r) =>
      r.photos.forEach((p) => {
        if (seen.has(p.id)) return;
        seen.add(p.id);
        out.push({ photo: p, cafeId: cafe.id, userId: r.userId, note: `their favourite: ${r.favoriteDrink}` });
      }),
    );
    return out;
  }, [cafe, reviews]);
}

function StoryBlock({ n, title, item, flip, onOpen, children }: { n: string; title: string; item?: LightItem; flip?: boolean; onOpen: () => void; children: React.ReactNode }) {
  return (
    <section className="grid items-center gap-6 md:grid-cols-2 md:gap-14" aria-label={title}>
      {item && (
        <button type="button" onClick={onOpen} className={`zoom block overflow-hidden bg-(--linen-2) ${flip ? "md:order-2" : ""}`} aria-label={`view photo: ${item.photo.alt}`}>
          <Img src={item.photo.url} w={900} h={1100} alt="" className="aspect-[4/5] w-full object-cover" />
        </button>
      )}
      <div className={flip ? "md:order-1 md:text-right" : ""}>
        <p className={`flex items-center gap-2 font-manrope text-[12px] font-semibold tracking-[0.18em] text-(--violet) ${flip ? "md:justify-end" : ""}`}>
          <span>{n}</span>
          <Dabs set={setFor(title)} count={3} size={26} />
        </p>
        <h2 className="mt-2 font-paint text-[44px] leading-none font-medium italic md:text-[58px]">{title}</h2>
        <div className={`mt-5 max-w-lg font-manrope text-[16px] leading-relaxed text-(--ink-2) ${flip ? "md:ml-auto" : ""}`}>{children}</div>
      </div>
    </section>
  );
}

function ReviewNote({ r, mine, onOpen }: { r: Review; mine: boolean; onOpen: (i: number) => void }) {
  const u = getUser(r.userId);
  return (
    <article className="border-t border-(--ink)/10 py-7">
      {r.photos.length > 0 && (
        <div className="mb-4 flex gap-2 overflow-x-auto no-scrollbar">
          {r.photos.map((p, i) => (
            <button key={p.id} type="button" onClick={() => onOpen(i)} className="zoom shrink-0 overflow-hidden bg-(--linen-2)" aria-label={`view photo: ${p.alt}`}>
              <Img src={p.url} w={360} h={360} alt="" className="h-36 w-36 object-cover md:h-44 md:w-44" />
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {u && (
          <Link to={mine ? to.me() : to.person(u.id)} className="inline-flex items-center gap-2 font-manrope text-[14px] font-semibold hover:text-(--violet)">
            <Img src={u.avatar} w={64} h={64} alt="" className="h-8 w-8 rounded-full object-cover" />
            {mine ? "you" : u.name}
          </Link>
        )}
        <span className="font-manrope text-[12px] text-(--ink-2)">
          {timeAgo(r.createdAt)}
          {r.updatedAt ? " · edited" : ""}
        </span>
        <DabRating value={r.rating} />
        {mine && (
          <Link to={to.review(r.cafeId)} className={`${btn.text} ml-auto`}>
            <PenLine size={14} aria-hidden /> edit your note
          </Link>
        )}
      </div>
      <p className="mt-3 font-paint text-[19px] leading-snug italic text-(--violet)">favourite: {r.favoriteDrink}</p>
      <p className="mt-2 max-w-2xl font-manrope text-[15px] leading-relaxed">{r.text}</p>
      {(r.atmosphereNote || r.recommendation) && (
        <dl className="mt-3 grid max-w-2xl gap-1 font-manrope text-[13px] text-(--ink-2) sm:grid-cols-[110px_1fr]">
          {r.atmosphereNote && (
            <>
              <dt className="font-semibold text-(--ink)">the feeling</dt>
              <dd>{r.atmosphereNote}</dd>
            </>
          )}
          {r.recommendation && (
            <>
              <dt className="font-semibold text-(--ink)">do this</dt>
              <dd>{r.recommendation}</dd>
            </>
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
    </article>
  );
}

export default function CafePage() {
  const { cafeId } = useParams();
  const { cafe, loading, notFound } = useCafe(cafeId);
  const { all, mine } = useCafeReviews(cafe?.id);
  const summary = useCafeSummary(cafe?.id);
  const photos = usePhotoSet(cafe, all);
  const { open } = useLightbox();
  const { meId } = useStore();
  const { toast } = useToasts();
  const [addOpen, setAddOpen] = useState(false);

  if (loading) return <CafeSkeleton />;
  if (notFound || !cafe) return <NotFound what="cafe" />;

  const os = openState(cafe);
  const today = new Date().getDay();
  const openAt = (photoId: string) => open(photos, Math.max(0, photos.findIndex((p) => p.photo.id === photoId)));
  const signature = cafe.menu.flatMap((s) => s.items.filter((i) => i.signature));
  const voice = all.find((r) => r.atmosphereNote) ?? all[0];
  const visitorPhoto = photos.find((p) => p.userId) ?? photos[3] ?? photos[0];
  // reviews that bring photos hang first
  const ordered = [...all].sort((a, b) => Number(b.photos.length > 0) - Number(a.photos.length > 0));

  const copyAddress = async () => {
    try {
      await navigator.clipboard?.writeText(cafe.address);
      toast("demo: maps would open here. the address is copied", { tone: "info" });
    } catch {
      toast("demo: maps would open here", { tone: "info" });
    }
  };

  return (
    <article>
      {/* full-bleed hero, name on a solid scrim band */}
      <header className="relative h-[76vh] min-h-[480px] max-h-[860px] overflow-hidden bg-(--ink)">
        <button type="button" onClick={() => open(photos, 0)} className="absolute inset-0 block outline-offset-[-4px]" aria-label={`view all ${photos.length} photos of ${cafe.name}`}>
          <Img src={cafe.photos[0].url} w={2000} h={1300} alt={cafe.photos[0].alt} className="h-full w-full object-cover" fetchPriority="high" loading="eager" />
        </button>
        <div className="absolute inset-x-0 bottom-0 bg-(--ink)/88 text-(--linen)">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-5 md:flex-row md:items-end md:px-8 md:py-7">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-manrope text-[12px] font-semibold tracking-[0.16em] text-(--gold)">
                <Dabs set="sun" count={3} size={26} />
                {cafe.neighborhood} · {cafe.city}
              </p>
              <h1 className="mt-2 font-paint text-[48px] leading-[0.95] font-medium italic md:text-[84px]">{cafe.name}</h1>
              <p className="mt-2 font-paint text-[20px] italic text-(--linen)/85 md:text-[24px]">{cafe.tagline}</p>
              <p className="mt-3 font-manrope text-[13px] text-(--linen)/80">
                <span className={os.open ? "text-[#b9d6a3]" : ""}>{os.label}</span> · {priceLabel(cafe.price)} · {plural(summary.reviewCount, "note")} · saved by {summary.saveCount}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SaveButton cafeId={cafe.id} variant="dark" />
              <button type="button" onClick={() => setAddOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-full border border-(--linen)/40 px-4 font-manrope text-[14px] font-semibold hover:border-(--linen) hover:bg-white/10 active:bg-white/15">
                <FolderPlus size={17} aria-hidden /> add to collection
              </button>
              <button type="button" onClick={() => open(photos, 0)} className="inline-flex h-11 items-center gap-2 rounded-full border border-(--linen)/40 px-4 font-manrope text-[14px] font-semibold hover:border-(--linen) hover:bg-white/10 active:bg-white/15">
                <Images size={17} aria-hidden /> {photos.length} photos
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] space-y-20 px-4 pt-16 md:space-y-28 md:px-8 md:pt-24">
        <StoryBlock n="i." title="the room" item={photos.find((p) => p.photo.id === cafe.photos[2]?.id) ?? photos[0]} onOpen={() => openAt((cafe.photos[2] ?? cafe.photos[0]).id)}>
          <p className="font-paint text-[22px] leading-snug italic text-(--ink)">{cafe.description}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {cafe.atmosphere.map((a) => (
              <Link key={a} to={to.search(`vibe=${encodeURIComponent(a)}`)} className="rounded-full hover:opacity-80">
                <DabTag label={a} />
              </Link>
            ))}
          </div>
          {(cafe.roaster || cafe.founded) && (
            <p className="mt-4 text-[13px]">
              {cafe.roaster && `roaster: ${cafe.roaster}`}
              {cafe.roaster && cafe.founded && " · "}
              {cafe.founded && `since ${cafe.founded}`}
            </p>
          )}
        </StoryBlock>

        <StoryBlock n="ii." title="the cup" flip item={photos.find((p) => p.photo.id === cafe.photos[1]?.id)} onOpen={() => openAt(cafe.photos[1]?.id ?? cafe.photos[0].id)}>
          {signature.length > 0 && (
            <>
              <p>what they are proud of:</p>
              <ul className="mt-2 space-y-1.5">
                {signature.map((s) => (
                  <li key={s.name} className="font-paint text-[22px] italic text-(--ink)">
                    {s.name} <span className="font-manrope text-[13px] not-italic text-(--ink-2)">{s.note ? `· ${s.note}` : ""}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {summary.topDrinks.length > 0 && <p className="mt-4">people keep ordering {summary.topDrinks.join(", ")}.</p>}
          <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-(--ink)">
            {cafe.coffeeTypes.map((t) => (
              <Link key={t} to={to.search(`coffee=${encodeURIComponent(t)}`)} className="inline-flex items-center gap-1 hover:text-(--violet) hover:underline">
                <Dab color={dabFor(t)} /> {t}
              </Link>
            ))}
          </p>
        </StoryBlock>

        <StoryBlock n="iii." title="the people" item={visitorPhoto} onOpen={() => visitorPhoto && openAt(visitorPhoto.photo.id)}>
          {voice ? (
            <blockquote>
              <p className="font-paint text-[24px] leading-snug italic text-(--ink)">“{voice.atmosphereNote ?? voice.text}”</p>
              <footer className="mt-2 text-[13px]">— {voice.userId === meId ? "you" : getUser(voice.userId)?.name}</footer>
            </blockquote>
          ) : (
            <p>no one has left a note yet. you could be the first to say what it feels like in here.</p>
          )}
          {summary.vibes.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {summary.vibes.map((v) => (
                <DabTag key={v} label={v} />
              ))}
            </div>
          )}
          {(summary.friendReviewers.length > 0 || summary.friendSavers.length > 0) && (
            <p className="mt-4 text-[13px]">
              people you follow who love it:{" "}
              {[...summary.friendReviewers, ...summary.friendSavers.filter((f) => !summary.friendReviewers.includes(f))].map((u, i, arr) => (
                <span key={u.id}>
                  <Link to={to.person(u.id)} className="font-semibold text-(--ink) hover:text-(--violet) hover:underline">
                    {u.name}
                  </Link>
                  {i < arr.length - 1 ? ", " : ""}
                </span>
              ))}
            </p>
          )}
        </StoryBlock>
      </div>

      {/* every photo, cafe's and visitors', as a contact sheet */}
      <section className="mx-auto mt-24 max-w-[1440px] px-2 md:mt-32 md:px-4" aria-labelledby="c4-sheet-t">
        <div className="px-2 md:px-4">
          <DabRule set="dusk" className="mb-8" />
          <h2 id="c4-sheet-t" className="font-paint text-[38px] leading-none font-medium italic md:text-[48px]">
            every photo <span className="font-manrope text-[14px] not-italic text-(--ink-2)">({photos.length})</span>
          </h2>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
          {photos.map((p, i) => (
            <li key={p.photo.id} className={i === 0 ? "col-span-2 row-span-2" : ""}>
              <button type="button" onClick={() => open(photos, i)} className="zoom relative block h-full w-full overflow-hidden bg-(--linen-2)" aria-label={`view photo: ${p.photo.alt}`}>
                <Img src={p.photo.url} w={i === 0 ? 900 : 450} h={i === 0 ? 900 : 450} alt="" className="aspect-square h-full w-full object-cover" />
                {p.userId && (
                  <span className="absolute bottom-2 left-2 bg-(--linen) px-2 py-0.5 font-manrope text-[11px] font-semibold">by {getUser(p.userId)?.name.split(" ")[0]}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* visiting + menu */}
      <section className="mx-auto mt-24 grid max-w-[1200px] gap-12 px-4 md:mt-32 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:px-8" aria-label="visit and menu">
        <div className="h-fit bg-(--linen-2) p-6 md:sticky md:top-24">
          <h2 className="font-paint text-[34px] leading-none font-medium italic">visiting</h2>
          <div className="mt-5 space-y-5 font-manrope text-[14px]">
            <div>
              <p className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 shrink-0 text-(--violet)" aria-hidden />
                {cafe.address}
              </p>
              <button type="button" onClick={copyAddress} className={`${btn.ghost} mt-3 h-9 px-4 text-[13px]`}>
                open in maps <span className="font-normal text-(--ink-2)">(demo: copies the address)</span>
              </button>
            </div>
            <div>
              <p className="font-semibold">
                hours <span className={`font-normal ${os.open ? "text-[#4f6b3f]" : "text-(--ink-2)"}`}>· {os.label}</span>
              </p>
              <table className="mt-2 w-full text-[13px]">
                <caption className="sr-only">opening hours</caption>
                <tbody>
                  {DAY_NAMES.map((d, i) => {
                    const isToday = i === today;
                    return (
                      <tr key={d} className={isToday ? "font-semibold text-(--ink)" : "text-(--ink-2)"} aria-current={isToday ? "date" : undefined}>
                        <th scope="row" className="py-1 text-left font-[inherit]">
                          <span className="inline-flex items-center gap-1.5">
                            {isToday ? <Dab color={C.orange} /> : <span className="inline-block w-[14px]" />}
                            {d}
                            {isToday && <span className="font-normal text-(--violet)">(today)</span>}
                          </span>
                        </th>
                        <td className="py-1 text-right">{fmtHours(cafe.hours[i])}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p>
              <span className="font-semibold">price</span> <span className="text-(--ink-2)">· {priceLabel(cafe.price)} {cafe.price === 1 ? "easy on the wallet" : cafe.price === 2 ? "everyday treat" : "a splurge"}</span>
            </p>
            <div>
              <p className="font-semibold">good to know</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {cafe.amenities.map((a) => (
                  <DabTag key={a} label={a} className="bg-(--linen)!" />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-paint text-[34px] leading-none font-medium italic">the menu</h2>
          <p className="mt-1 font-manrope text-[13px] text-(--ink-2)">
            <Dab color={C.rose} className="mr-1 inline" /> marks a house signature
          </p>
          <div className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {cafe.menu.map((s) => (
              <section key={s.title} aria-label={s.title}>
                <h3 className="border-b border-(--ink)/15 pb-1.5 font-manrope text-[11px] font-bold tracking-[0.2em] text-(--violet)">{s.title}</h3>
                <ul className="mt-3 space-y-3">
                  {s.items.map((it) => (
                    <li key={it.name}>
                      <div className="flex items-baseline gap-2">
                        <span className="font-paint text-[20px] leading-tight italic">
                          {it.name}
                          {it.signature && (
                            <>
                              <Dab color={C.rose} className="ml-1.5 inline -translate-y-0.5" />
                              <span className="sr-only"> (signature)</span>
                            </>
                          )}
                        </span>
                        <span className="leader" aria-hidden />
                        <span className="font-manrope text-[13px] font-semibold">{money(it.price)}</span>
                      </div>
                      {it.note && <p className="font-manrope text-[12px] text-(--ink-2)">{it.note}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      {/* notes from visitors */}
      <section className="mx-auto mt-24 max-w-[1200px] px-4 md:mt-32 md:px-8" aria-labelledby="c4-notes-t">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <h2 id="c4-notes-t" className="font-paint text-[38px] leading-none font-medium italic md:text-[48px]">
              notes from visitors
            </h2>
            <p className="mt-1.5 font-manrope text-[13px] text-(--ink-2)">
              {plural(all.length, "note")}
              {summary.avgRating && ` · those who rated gave ${summary.avgRating.toFixed(1)} of 5`}
            </p>
          </div>
          <Link to={to.review(cafe.id)} className={`${btn.primary} ml-auto`}>
            <PenLine size={16} aria-hidden /> {mine ? "edit your note" : "write a note"}
          </Link>
        </div>
        {all.length === 0 ? (
          <div className="mt-8 border-t border-(--ink)/10 py-12 text-center">
            <Dabs set="leaf" count={5} size={48} className="mx-auto" />
            <p className="mt-4 font-paint text-[26px] italic">no notes yet</p>
            <p className="mt-1 font-manrope text-[14px] text-(--ink-2)">been here? a photo and a favourite drink is all it takes.</p>
            <Link to={to.review(cafe.id)} className={`${btn.ghost} mt-5`}>
              leave the first note
            </Link>
          </div>
        ) : (
          <div className="mt-6">
            {ordered.map((r) => (
              <ReviewNote key={r.id} r={r} mine={r.userId === meId} onOpen={(i) => openAt(r.photos[i].id)} />
            ))}
          </div>
        )}
      </section>

      <AddToCollection cafeId={cafe.id} open={addOpen} onClose={() => setAddOpen(false)} />
    </article>
  );
}
