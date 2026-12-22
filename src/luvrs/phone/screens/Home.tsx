import { ChevronDown } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AppBar, BottomSpacer, PullToRefresh, Screen, Segmented } from "../../../components/app";
import { getUser, useCollections, useFeed, useSavedCafes } from "../../../hooks/useSelectors";
import { useCafeSearch } from "../../../hooks/useCafes";
import { EMPTY_FILTERS } from "../../../lib/search";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import { rankForYou, rankTrending } from "../../taste";
import { CITIES, to } from "../../theme";
import { CafeListRow, FeedRow, ListTileP, NewListTile, cafesOf } from "../rows";
import { ListNameSheet, CitySheet } from "../sheets";
import { reRank } from "../state";
import { barTitle } from "../theme";
import { Empty, HeaderLink, SectionHeader } from "../ui";

const greeting = (d = new Date()) => {
  const h = d.getHours();
  return h < 5 ? "up late" : h < 12 ? "good morning" : h < 17 ? "good afternoon" : "good evening";
};

type Feed = "foryou" | "trending";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function HomeScreen() {
  const { state, meId, account } = useStore();
  const { results: places } = useCafeSearch("", EMPTY_FILTERS, account ? "san francisco" : undefined);
  const me = getUser(meId)!;
  const saved = useSavedCafes();
  const lists = useCollections();
  const feed = useFeed();
  const { toast } = useToasts();
  const nav = useNavigate();
  // segment + city live in the url (replace), so coming back to home keeps your place
  const [params, setParams] = useSearchParams();
  const mode: Feed = params.get("feed") === "trending" ? "trending" : "foryou";
  const city = (CITIES as readonly string[]).includes(params.get("city") ?? "") ? params.get("city")! : (CITIES as readonly string[]).includes(me.city) ? me.city : "new york";
  const setView = (next: { feed?: Feed; city?: string }) => {
    const p = new URLSearchParams();
    const f = next.feed ?? mode;
    if (f === "trending") p.set("feed", "trending");
    if ((next.city ?? city) !== me.city) p.set("city", next.city ?? city);
    setParams(p, { replace: true });
  };
  const [cityOpen, setCityOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [seed, setSeed] = useState(0);

  const forYou = useMemo(() => reRank(rankForYou(state, meId, me.tasteTags, 8), (p) => p.cafe.id, (p) => p.score, seed).slice(0, 6), [state, meId, me.tasteTags, seed]);
  const trending = useMemo(() => reRank(rankTrending(state, city), (t) => t.cafe.id, (t) => t.momentum, seed).slice(0, 6), [state, city, seed]);
  const following = feed.slice(0, 5);

  const refresh = useCallback(async () => {
    // the kit's pull-to-refresh listens on window; ignore pulls that were really a sheet being dragged
    if (document.querySelector(".app-sheet")) return;
    await wait(350);
    setSeed((s) => s + 1);
    toast(mode === "foryou" ? "refreshed · picks re-ranked for your taste" : `refreshed · trending in ${city}`, { tone: "info" });
  }, [toast, mode, city]);

  return (
    <Screen>
      <AppBar
        large
        title={greeting()}
        titleClassName={barTitle}
        below={
          <p className="-mt-1 px-5 pb-2 font-hand text-[23px] leading-tight text-(--seal)">
            {me.usualOrder ? `where to for your ${me.usualOrder}?` : "where to for coffee?"}
          </p>
        }
      />
      <PullToRefresh onRefresh={refresh} label="re-ranking">
        {/* your lists: a snapping shelf of square tiles */}
        <section aria-labelledby="lvp-lists" className="mt-5">
          <SectionHeader id="lvp-lists" title="your lists" action={<HeaderLink to={to("saved")}>see all</HeaderLink>} />
          <ul className="app-shelf pb-1" aria-label="your lists">
            <li className="w-[136px]">
              <ListTileP href={to("saved?view=wishlist")} name="wishlist" cafes={saved.map((s) => s.cafe)} />
            </li>
            {lists.map((c) => (
              <li key={c.id} className="w-[136px]">
                <ListTileP href={to(`collections/${c.id}`)} name={c.name} cafes={cafesOf(c.cafeIds)} isPrivate={!c.isPublic} />
              </li>
            ))}
            <li className="w-[136px]">
              <NewListTile onClick={() => setCreating(true)} />
            </li>
          </ul>
        </section>

        {/* for you / trending: one numbered native list */}
        {account && (
          <section aria-labelledby="lvp-places" className="mt-9">
            <SectionHeader id="lvp-places" title="places to try" action={<HeaderLink to={to("search?city=san+francisco")}>see all</HeaderLink>} />
            <ul className="lvp-list">
              {places.slice(0, 6).map((c) => (
                <CafeListRow key={c.id} cafe={c} why={c.tagline} />
              ))}
            </ul>
          </section>
        )}
        <section aria-labelledby="lvp-picks" className="mt-9" hidden={Boolean(account)}>
          <h2 id="lvp-picks" className="sr-only">
            {mode === "foryou" ? "for you" : `trending in ${city}`}
          </h2>
          <div className="px-4">
            <Segmented<Feed>
              label="picks"
              value={mode}
              onChange={(v) => setView({ feed: v })}
              options={[
                { value: "foryou", label: "for you" },
                { value: "trending", label: "trending" },
              ]}
            />
          </div>
          <div className="flex min-h-11 items-center justify-between px-5 pt-2">
            {mode === "foryou" ? (
              <p className="text-[13px] text-(--muted)">ranked by your taste · {me.tasteTags.slice(0, 2).join(", ")}</p>
            ) : (
              <button type="button" onClick={() => setCityOpen(true)} aria-haspopup="dialog" className="lvp-press -ml-1 inline-flex h-11 items-center gap-1 px-1 text-[15px] active:opacity-60">
                trending in <span className="font-semibold">{city}</span>
                <ChevronDown size={16} strokeWidth={2.2} className="text-(--muted)" aria-hidden />
              </button>
            )}
          </div>
          <ol key={`${mode}-${city}-${seed}`} className="lvp-list lvp-in">
            {mode === "foryou"
              ? forYou.map((p, i) => <CafeListRow key={p.cafe.id} cafe={p.cafe} rank={i + 1} thumb={false} why={p.why} />)
              : trending.map((t, i) => <CafeListRow key={t.cafe.id} cafe={t.cafe} rank={i + 1} thumb={false} why={t.why} />)}
          </ol>
          {mode === "trending" && (
            <div className="px-5 pt-1">
              <HeaderLink to={to(`search?city=${encodeURIComponent(city)}`)}>all cafes in {city}</HeaderLink>
            </div>
          )}
        </section>

        {/* from people you follow: compact rows */}
        <section aria-labelledby="lvp-following" className="mt-9">
          <SectionHeader id="lvp-following" title="from people you follow" />
          {following.length ? (
            <ul className="lvp-list">
              {following.map((f) => (
                <FeedRow key={f.id} item={f} />
              ))}
            </ul>
          ) : (
            <Empty
              title="quiet here"
              body="follow a few people to see what they drink and save."
              action={
                <button type="button" onClick={() => nav(to("me"))} className="lvp-press h-11 rounded-full bg-(--ink) px-5 text-[15px] font-semibold text-(--paper-hi)">
                  find people
                </button>
              }
            />
          )}
        </section>
        <p hidden={Boolean(account)} className="px-5 pb-2 pt-6 text-center text-[12px] text-(--faint)">pull down to re-rank</p>
      </PullToRefresh>
      <BottomSpacer />

      <CitySheet open={cityOpen} onClose={() => setCityOpen(false)} value={city} cities={CITIES} onPick={(c) => setView({ city: c })} />
      {creating && <ListNameSheet open onClose={() => setCreating(false)} onCreated={(c) => nav(to(`collections/${c.id}`))} />}
    </Screen>
  );
}
