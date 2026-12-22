import { ArrowLeft, Coffee, Copy, ListPlus, MapPin, PenLine, Share2, Sparkles, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Img } from "../../../components/Img";
import { useCafe } from "../../../hooks/useCafes";
import { useCafeReviews, useCafeSummary } from "../../../hooks/useSelectors";
import { DAY_NAMES, fmtHours, money, openState, priceLabel } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { ActivityItem, Cafe, Review, User } from "../../../types";
import { AddToCollectionDialog } from "../components/collections";
import { FeedCard } from "../components/FeedCard";
import { Tabs } from "../components/Tabs";
import { AvatarStack, Card, Chip, EmptyState, SaveButton, Vibe } from "../components/ui";
import { absolute, btn, copyText, cx, firstName, nameList, to } from "../theme";

const asItem = (r: Review): ActivityItem => ({ kind: "review", id: `a-${r.id}`, at: r.updatedAt ?? r.createdAt, userId: r.userId, cafeId: r.cafeId, review: r });

export default function CafePage() {
  const { cafeId } = useParams();
  const { cafe, loading } = useCafe(cafeId);
  const navigate = useNavigate();

  if (loading) return <CafeSkeleton />;
  if (!cafe)
    return (
      <div className="mx-auto max-w-[680px]">
        <EmptyState icon={<Coffee size={22} />} title="this cafe isn't in the club" body="the link might be old, or the cafe closed its doors in the demo universe." action={<button type="button" onClick={() => navigate(to("search"))} className={cx(btn.base, btn.md, btn.primary)}>search cafes</button>} />
      </div>
    );
  return <CafeView cafe={cafe} />;
}

function CafeView({ cafe }: { cafe: Cafe }) {
  const summary = useCafeSummary(cafe.id);
  const { all, mine } = useCafeReviews(cafe.id);
  const { state, meId } = useStore();
  const { toast } = useToasts();
  const [hero, setHero] = useState(0);
  const [tab, setTab] = useState<"reviews" | "menu">("reviews");
  const [listOpen, setListOpen] = useState(false);
  const os = openState(cafe);

  const friends = useMemo(() => {
    const seen = new Set<string>();
    return [...summary.friendReviewers, ...summary.friendSavers].filter((u) => (seen.has(u.id) ? false : (seen.add(u.id), true)));
  }, [summary]);
  const follow = new Set(state.following);
  const clubReviews = all.filter((r) => follow.has(r.userId) || r.userId === meId);
  const otherReviews = all.filter((r) => !follow.has(r.userId) && r.userId !== meId);
  const photo = cafe.photos[hero] ?? cafe.photos[0];

  return (
    <div className="mx-auto w-full max-w-[720px]">
      <Link to={to("search")} className="mb-3 inline-flex items-center gap-1.5 rounded-full py-1 pr-2 text-[13px] font-semibold text-(--mute) hover:text-(--ink)">
        <ArrowLeft size={15} aria-hidden /> all cafes
      </Link>

      {/* header photo + name */}
      <header className="relative overflow-hidden rounded-2xl border border-(--line)">
        <Img key={photo.id} src={photo.url} w={1200} h={640} alt={photo.alt} placeholder="#1e222b" className="aspect-[4/3] w-full object-cover sm:aspect-[2/1]" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgb(10_11_14/.95)] via-[rgb(10_11_14/.6)] to-transparent px-4 pt-16 pb-4 sm:px-6 sm:pb-5">
          <p className="mb-1 flex items-center gap-1.5 text-[12.5px] font-semibold">
            <span aria-hidden className={cx("h-2 w-2 rounded-full", os.open ? "bg-(--mint)" : "bg-(--mute)")} />
            <span className={os.open ? "text-(--mint)" : "text-[#c5c9d0]"}>{os.label}</span>
          </p>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-tight sm:text-[36px]">{cafe.name}</h1>
          <p className="text-[14px] text-[#d6d8dc]">
            {cafe.neighborhood} · {cafe.city} · <span className="font-mono">{priceLabel(cafe.price)}</span>
          </p>
        </div>
      </header>
      {cafe.photos.length > 1 && (
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto" role="group" aria-label="photos">
          {cafe.photos.map((p, i) => (
            <button key={p.id} type="button" aria-pressed={i === hero} aria-label={`show photo: ${p.alt}`} onClick={() => setHero(i)} className={cx("shrink-0 overflow-hidden rounded-lg border-2 transition-[border-color,opacity,transform] duration-150 active:scale-95", i === hero ? "border-(--ember)" : "border-transparent opacity-60 hover:opacity-100")}>
              <Img src={p.url} w={160} h={120} alt="" placeholder="#1e222b" className="h-14 w-[74px] object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* actions */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link to={to(`cafe/${cafe.id}/review`)} className={cx(btn.base, btn.md, btn.primary)}>
          <PenLine size={16} aria-hidden /> {mine ? "edit your visit" : "post a visit"}
        </Link>
        <SaveButton cafeId={cafe.id} variant="pill" />
        <button type="button" onClick={() => setListOpen(true)} className={cx(btn.base, btn.md, btn.ghost)}>
          <ListPlus size={16} aria-hidden /> add to list
        </button>
        <button
          type="button"
          onClick={async () => {
            const ok = await copyText(absolute(`cafe/${cafe.id}`));
            toast(ok ? "link copied · demo share" : "couldn't reach the clipboard · demo share", { tone: ok ? "success" : "error" });
          }}
          className={cx(btn.base, btn.md, btn.ghost)}
          aria-label="share (demo: copies a link)"
        >
          <Share2 size={16} aria-hidden /> <span className="hidden sm:inline">share</span>
        </button>
      </div>

      {/* social proof first */}
      <Card className="mt-5 p-4 sm:p-5" aria-labelledby="c5-love">
        {friends.length ? (
          <div className="flex flex-wrap items-center gap-4">
            <AvatarStack users={friends} size={44} max={5} />
            <div className="min-w-0">
              <h2 id="c5-love" className="text-[18px] font-extrabold tracking-tight">
                {friends.length} {friends.length === 1 ? "friend loves" : "friends love"} this
              </h2>
              <p className="text-[13.5px] text-(--mute)">
                <FriendNames users={friends} /> · <span className="font-mono">{summary.saveCount}</span> people saved it
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-(--s2) text-(--peri)">
              <Users size={20} aria-hidden />
            </span>
            <div>
              <h2 id="c5-love" className="text-[16px] font-bold">
                nobody in your club has been yet
              </h2>
              <p className="text-[13.5px] text-(--mute)">
                be the first to post about it · <span className="font-mono">{summary.saveCount}</span> people saved it
              </p>
            </div>
          </div>
        )}
      </Card>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Card className="p-4 sm:p-5" aria-labelledby="c5-orders">
          <h2 id="c5-orders" className="mb-3 text-[14px] font-bold">
            what your club orders
          </h2>
          {summary.topDrinks.length ? (
            <ol className="space-y-2">
              {summary.topDrinks.map((d, i) => (
                <li key={d} className="flex items-center gap-3">
                  <span className="font-mono text-[12px] text-(--mute)">{String(i + 1).padStart(2, "0")}</span>
                  <Coffee size={15} aria-hidden className="text-(--ember)" />
                  <span className="text-[14.5px] font-semibold">{d}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[13.5px] text-(--mute)">no orders logged yet. what would you get?</p>
          )}
        </Card>
        <Card className="p-4 sm:p-5" aria-labelledby="c5-vibe">
          <h2 id="c5-vibe" className="mb-3 text-[14px] font-bold">
            the vibe
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {summary.vibes.map((v) => (
              <Vibe key={v}>{v}</Vibe>
            ))}
            {cafe.atmosphere.map((a) => (
              <Chip key={a} className="h-7 text-[12.5px]">
                {a}
              </Chip>
            ))}
          </div>
        </Card>
      </div>

      <section className="mt-6" aria-label="about">
        <p className="text-[17px] font-semibold tracking-tight text-(--ink)">{cafe.tagline}</p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-(--mute)">{cafe.description}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="tags">
          {[...cafe.coffeeTypes, ...cafe.tags].map((t) => (
            <li key={t}>
              <Link to={to(`search?q=${encodeURIComponent(t)}`)} className="inline-flex h-7 items-center rounded-full border border-(--line) px-2.5 text-[12.5px] text-(--mute) transition-colors duration-150 hover:border-(--line-2) hover:text-(--ink)">
                {t}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <InfoCard cafe={cafe} />

      <div className="mt-8">
        <Tabs
          label="cafe sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "reviews", label: "visits", count: all.length },
            { value: "menu", label: "menu" },
          ]}
        >
          {tab === "reviews" ? (
            <div className="space-y-8">
              {mine === null && (
                <Link to={to(`cafe/${cafe.id}/review`)} className="flex items-center gap-3 rounded-2xl border border-dashed border-(--line-2) p-4 transition-colors duration-150 hover:border-(--ember)">
                  <Sparkles size={18} aria-hidden className="text-(--ember)" />
                  <span className="flex-1 text-[14px]">been here? tell your club what you ordered.</span>
                  <span className="text-[13px] font-bold text-(--ember)">post a visit →</span>
                </Link>
              )}
              <section aria-labelledby="c5-club-reviews">
                <h3 id="c5-club-reviews" className="mb-3 flex items-center gap-2 text-[14px] font-bold">
                  <span className="h-2 w-2 rounded-full bg-(--peri)" aria-hidden /> from your club
                  <span className="font-mono text-[12px] font-normal text-(--mute)">{clubReviews.length}</span>
                </h3>
                {clubReviews.length ? (
                  <ul className="space-y-4">
                    {clubReviews.map((r) => (
                      <li key={r.id}>
                        <FeedCard item={asItem(r)} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-2xl bg-(--s1) p-4 text-[13.5px] text-(--mute)">nobody you follow has posted about {cafe.name} yet.</p>
                )}
              </section>
              {otherReviews.length > 0 && (
                <section aria-labelledby="c5-other-reviews">
                  <h3 id="c5-other-reviews" className="mb-3 flex items-center gap-2 text-[14px] font-bold">
                    <span className="h-2 w-2 rounded-full bg-(--mute)" aria-hidden /> everyone else
                    <span className="font-mono text-[12px] font-normal text-(--mute)">{otherReviews.length}</span>
                  </h3>
                  <ul className="space-y-4">
                    {otherReviews.map((r) => (
                      <li key={r.id}>
                        <FeedCard item={asItem(r)} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          ) : (
            <Menu cafe={cafe} />
          )}
        </Tabs>
      </div>

      <AddToCollectionDialog open={listOpen} onClose={() => setListOpen(false)} cafe={cafe} />
    </div>
  );
}

function FriendNames({ users }: { users: User[] }) {
  return <span className="text-(--peri)">{nameList(users.map((u) => firstName(u.name)))}</span>;
}

function InfoCard({ cafe }: { cafe: Cafe }) {
  const { toast } = useToasts();
  const today = new Date().getDay();
  return (
    <Card className="mt-6 grid gap-5 p-4 sm:grid-cols-2 sm:p-5" aria-labelledby="c5-info">
      <h2 id="c5-info" className="sr-only">
        info
      </h2>
      <div className="space-y-4">
        <div>
          <h3 className="mb-1 text-[12.5px] font-bold text-(--mute)">address</h3>
          <p className="flex items-start gap-2 text-[14.5px]">
            <MapPin size={16} aria-hidden className="mt-0.5 shrink-0 text-(--ember)" />
            {cafe.address}
          </p>
          <button
            type="button"
            onClick={async () => {
              const ok = await copyText(cafe.address);
              toast(ok ? "address copied · demo" : "couldn't reach the clipboard", { tone: ok ? "success" : "error" });
            }}
            className={cx(btn.base, btn.sm, btn.ghost, "mt-2")}
          >
            <Copy size={14} aria-hidden /> copy address · demo
          </button>
        </div>
        <div>
          <h3 className="mb-1 text-[12.5px] font-bold text-(--mute)">price</h3>
          <p className="text-[14.5px]">
            <span className="font-mono text-(--ember)">{priceLabel(cafe.price)}</span>
            <span className="text-(--mute)"> · {["", "easy on the wallet", "a regular treat", "special occasion"][cafe.price ?? 0]}</span>
          </p>
        </div>
        <div>
          <h3 className="mb-1.5 text-[12.5px] font-bold text-(--mute)">amenities</h3>
          <ul className="flex flex-wrap gap-1.5">
            {cafe.amenities.map((a) => (
              <li key={a} className="rounded-md bg-(--s2) px-2 py-1 text-[12.5px]">
                {a}
              </li>
            ))}
          </ul>
        </div>
        {(cafe.roaster || cafe.founded) && (
          <p className="font-mono text-[12px] text-(--mute)">
            {cafe.roaster && <>roaster: {cafe.roaster}</>}
            {cafe.roaster && cafe.founded && " · "}
            {cafe.founded && <>since {cafe.founded}</>}
          </p>
        )}
      </div>
      <div>
        <h3 className="mb-1.5 text-[12.5px] font-bold text-(--mute)">hours</h3>
        <ul className="space-y-0.5">
          {DAY_NAMES.map((d, i) => (
            <li key={d} aria-current={i === today ? "date" : undefined} className={cx("flex justify-between gap-3 rounded-lg px-2.5 py-1.5 text-[13.5px]", i === today ? "bg-[rgb(111_227_176/.1)] font-semibold text-(--mint)" : "text-(--mute)")}>
              <span>
                {d}
                {i === today && " · today"}
              </span>
              <span className="font-mono text-[12.5px]">{fmtHours(cafe.hours[i])}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function Menu({ cafe }: { cafe: Cafe }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cafe.menu.map((s) => (
        <Card key={s.title} className="p-4" as="section">
          <h3 className="mb-2 text-[14px] font-bold">{s.title}</h3>
          <ul className="divide-y divide-(--line)">
            {s.items.map((it) => (
              <li key={it.name} className="flex items-start justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="text-[14.5px] font-medium">
                    {it.name}
                    {it.signature && <span className="ml-2 rounded bg-[rgb(255_138_61/.14)] px-1.5 py-0.5 align-middle text-[11px] font-bold text-(--ember)">signature</span>}
                  </p>
                  {it.note && <p className="text-[12.5px] text-(--mute)">{it.note}</p>}
                </div>
                <span className="font-mono text-[13px] text-(--ink)">{money(it.price)}</span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

function CafeSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[720px]" aria-busy="true" aria-label="loading cafe">
      <div className="skeleton mb-3 h-5 w-24 rounded" />
      <div className="skeleton aspect-[4/3] w-full rounded-2xl sm:aspect-[2/1]" />
      <div className="mt-4 flex gap-2">
        <div className="skeleton h-10 w-32 rounded-full" />
        <div className="skeleton h-10 w-24 rounded-full" />
        <div className="skeleton h-10 w-28 rounded-full" />
      </div>
      <div className="skeleton mt-5 h-24 w-full rounded-2xl" />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="skeleton h-32 rounded-2xl" />
        <div className="skeleton h-32 rounded-2xl" />
      </div>
      <div className="skeleton mt-6 h-4 w-3/4 rounded" />
      <div className="skeleton mt-2 h-4 w-2/3 rounded" />
    </div>
  );
}
