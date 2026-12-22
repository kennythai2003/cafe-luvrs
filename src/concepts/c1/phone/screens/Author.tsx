// author pages: someone's profile (people/:id, a pushed detail screen) and yours (the "me"
// tab). a polaroid, their usual order by hand, readers / reading, follow, and a segmented
// "identity / entries / chapters". yours adds "start a fresh journal".
import { useState } from "react";
import { Lock, PenLine, RotateCcw } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ArtCanvas } from "../../../../art";
import { AppBar, BottomSpacer, Segmented, useHideTabBar } from "../../../../components/app";
import { Img } from "../../../../components/Img";
import { getCafe, getUser, useCollections, useSocial, useTasteProfile, useUserReviews } from "../../../../hooks/useSelectors";
import { fmtDate } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { useToasts } from "../../../../store/Toasts";
import type { User } from "../../../../types";
import { Avatar, Hand, Stamp } from "../../components/ui";
import { ART, roman, to } from "../../theme";
import { EntryItem } from "../entries";
import { usePen } from "../sheets";
import { Blank, ConfirmSheet, Group, MoreLink, PaperSheet, Row, cx, pbtn } from "../ui";
import Lost from "./Lost";

export function PersonScreen() {
  const { userId = "" } = useParams();
  const { meId } = useStore();
  const user = getUser(userId);
  useHideTabBar();
  if (!user) return <Lost what="this author" />;
  return (
    <>
      <AppBar back={to.home} title={user.id === meId ? "you" : user.name} />
      <AuthorBody user={user} isMe={user.id === meId} />
    </>
  );
}

export function MeScreen() {
  const { meId } = useStore();
  const me = getUser(meId)!;
  return (
    <>
      <AppBar
        large
        title="me"
        below={
          <p className="px-5 pb-3 font-hand text-[21px] leading-none text-(--seal)">
            @{me.handle} · writing since {fmtDate(me.joined)}
          </p>
        }
      />
      <AuthorBody user={me} isMe />
    </>
  );
}

type Tab = "identity" | "entries" | "chapters";

function AuthorBody({ user, isMe }: { user: User; isMe: boolean }) {
  const reviews = useUserReviews(user.id);
  const chapters = useCollections(user.id);
  const social = useSocial(user.id);
  const { isFollowing, toggleFollow, resetDemo } = useStore();
  const { toast } = useToasts();
  const { openWrite } = usePen();
  const [tab, setTab] = useState<Tab>("identity");
  const [list, setList] = useState<null | "followers" | "following">(null);
  const [resetting, setResetting] = useState(false);
  const following = isFollowing(user.id);
  const first = isMe ? "you" : user.name.split(" ")[0];

  const follow = () => {
    const now = toggleFollow(user.id);
    toast(now ? `you're now reading ${user.name}` : `stopped reading ${user.name}`, { tone: now ? "success" : "info", action: { label: "undo", onClick: () => toggleFollow(user.id) } });
  };

  const stat = (n: number, label: string, onClick: () => void, haspopup = false) => (
    <button type="button" onClick={onClick} aria-haspopup={haspopup ? "dialog" : undefined} className="flex min-h-[60px] flex-1 flex-col items-center justify-center rounded-xl active:bg-(--paper-lo)">
      <span className="font-journal text-[24px] leading-none text-(--ink)">{n}</span>
      <span className="mt-1 text-[12.5px] text-(--muted)">{label}</span>
    </button>
  );

  return (
    <>
      {/* frontispiece */}
      <header className="px-5 pt-3">
        <div className="flex items-start gap-4">
          <figure className="w-[104px] shrink-0 rotate-[-3deg] bg-(--paper-hi) p-1.5 pb-6 shadow-[0_12px_24px_-14px_rgba(43,29,22,.6)]">
            <Img src={user.avatar} w={260} h={260} alt={`portrait of ${user.name}`} className="cj-photo aspect-square w-full object-cover" />
            <figcaption className="mt-0.5 text-center font-hand text-[17px] leading-none text-(--ink-2)">{isMe ? "that's you" : `@${user.handle}`}</figcaption>
          </figure>
          <div className="min-w-0 flex-1 pt-1">
            {isMe ? (
              <p className="font-journal text-[24px] leading-tight text-(--ink)">{user.name}</p>
            ) : (
              <h1 className="font-journal text-[28px] leading-[1.02] font-[400] tracking-[-0.02em] text-(--ink)">{user.name}</h1>
            )}
            <p className="mt-0.5 text-[13.5px] text-(--faint)">
              {user.city}
              {!isMe && <> · since {fmtDate(user.joined)}</>}
            </p>
            <p className="mt-2 font-hand text-[23px] leading-[1.1] text-(--ink-2)">
              <span className="text-(--muted)">usually </span>
              <span className="cj-underline">{user.usualOrder}</span>
            </p>
          </div>
        </div>
        <p className="mt-4 font-journal text-[16px] leading-relaxed text-(--ink-2)/85">{user.bio}</p>

        <div className="cj-card mt-4 flex divide-x divide-(--rule) rounded-[14px] px-1 py-1">
          {stat(social.followers.length, "readers", () => setList("followers"), true)}
          {stat(social.following.length, "reading", () => setList("following"), true)}
          {stat(reviews.length, reviews.length === 1 ? "entry" : "entries", () => setTab("entries"))}
          {stat(chapters.length, chapters.length === 1 ? "chapter" : "chapters", () => setTab("chapters"))}
        </div>

        <div className="mt-4">
          {isMe ? (
            <button type="button" className={pbtn("ink", "w-full")} onClick={openWrite} aria-haspopup="dialog">
              <PenLine size={17} aria-hidden /> write an entry
            </button>
          ) : (
            <button type="button" className={pbtn(following ? "line" : "ink", "w-full")} aria-pressed={following} onClick={follow}>
              {following ? `reading ${first} ✓` : `follow ${first}`}
            </button>
          )}
        </div>
      </header>

      <div className="cjp-sticky mt-6 px-4 py-2">
        <Segmented
          label={`${isMe ? "your" : `${first}'s`} pages`}
          value={tab}
          onChange={setTab}
          options={[
            { value: "identity", label: "identity" },
            { value: "entries", label: "entries" },
            { value: "chapters", label: "chapters" },
          ]}
        />
      </div>

      <div key={tab} className="cj-fade min-h-[36dvh]">
        {tab === "identity" && <Identity user={user} isMe={isMe} />}
        {tab === "entries" &&
          (reviews.length === 0 ? (
            <Blank
              art={<ArtCanvas piece={ART.beans} />}
              title={isMe ? "your journal is still blank." : `${first} hasn't written an entry yet.`}
              action={
                isMe ? (
                  <button type="button" className={pbtn("ink", "w-full max-w-[280px]")} onClick={openWrite}>
                    write your first entry
                  </button>
                ) : undefined
              }
            >
              {isMe ? "pick a cafe you love and tell people what you drank." : "follow them to see it when they do."}
            </Blank>
          ) : (
            <div className="pt-1">
              {reviews.map((r) => (
                <EntryItem key={r.id} review={r} show="cafe" />
              ))}
            </div>
          ))}
        {tab === "chapters" &&
          (chapters.length === 0 ? (
            <Blank title={isMe ? "no chapters yet." : `no public chapters from ${first} yet.`} action={isMe ? <Link to={`${to.saved}?v=chapters`} className={pbtn("line", "w-full max-w-[280px]")}>start one on your shelf</Link> : undefined} />
          ) : (
            <>
              <ul className="space-y-3 px-4 pt-3">
                {chapters.map((c, i) => {
                  const cover = c.cafeIds.map((id) => getCafe(id)).find(Boolean);
                  return (
                    <li key={c.id}>
                      <Link to={to.collection(c.id)} className="cjp-press cj-card flex items-center gap-3 overflow-hidden rounded-[14px] pr-4">
                        <span className="relative h-20 w-24 shrink-0 bg-(--paper-lo)">
                          {cover && <Img src={cover.photos[0].url} w={220} h={180} alt="" className="cj-photo h-full w-full object-cover" />}
                        </span>
                        <span className="min-w-0 flex-1 py-2">
                          <span className="block font-journal text-[12.5px] italic text-(--seal)">chapter {roman(i + 1)}</span>
                          <span className="flex items-center gap-1.5 font-journal text-[18px] leading-tight text-(--ink)">
                            <span className="truncate">{c.name}</span>
                            {!c.isPublic && <Lock size={12} aria-label="private" className="shrink-0 text-(--faint)" />}
                          </span>
                          <span className="block truncate text-[13px] text-(--muted)">
                            {c.cafeIds.length} {c.cafeIds.length === 1 ? "page" : "pages"}
                            {c.description && <> · {c.description}</>}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {isMe && (
                <div className="flex justify-end px-5 pt-2">
                  <MoreLink to={`${to.saved}?v=chapters`}>manage on your shelf</MoreLink>
                </div>
              )}
            </>
          ))}
      </div>

      {isMe && (
        <section aria-label="demo" className="mt-10">
          <Group>
            <Row onClick={() => setResetting(true)} chevron={false}>
              <RotateCcw size={18} aria-hidden className="shrink-0 text-(--seal)" />
              <span className="min-w-0 flex-1">
                <span className="block font-journal text-[16px] text-(--ink)">start a fresh journal</span>
                <span className="block text-[13px] text-(--muted)">reset the demo to how it started</span>
              </span>
            </Row>
          </Group>
          <p className="mt-3 px-8 text-center text-[13px] leading-relaxed text-(--faint)">a demo profile: what you keep, file or write lives in this browser and is shared by all five concepts. ink paintings drawn in code with anidoodle.</p>
        </section>
      )}
      <BottomSpacer />

      <PaperSheet open={list !== null} onClose={() => setList(null)} title={list === "followers" ? `${isMe ? "your" : `${first}'s`} readers` : `who ${isMe ? "you're" : `${first} is`} reading`}>
        <PeopleList people={list === "followers" ? social.followers : social.following} />
      </PaperSheet>

      <ConfirmSheet
        open={resetting}
        onClose={() => setResetting(false)}
        title="start a fresh journal?"
        note="this can't be undone"
        confirmLabel="reset the demo"
        onConfirm={() => {
          resetDemo();
          setResetting(false);
          toast("a fresh journal: the demo is back to how it started", { tone: "info" });
        }}
      >
        your bookmarks, chapters, entries and follows go back to the original demo data.
      </ConfirmSheet>
    </>
  );
}

function Identity({ user, isMe }: { user: User; isMe: boolean }) {
  const taste = useTasteProfile(user.id);
  const computed = [...taste.coffeeTypes, ...taste.atmosphere].map(([k]) => k).filter((k) => !user.tasteTags.includes(k));
  return (
    <div className="space-y-7 px-5 pt-4">
      <div>
        <p className="font-journal text-[12px] tracking-[0.13em] text-(--muted)">in {isMe ? "your" : "their"} words</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {user.tasteTags.map((t, i) => (
            <li key={t} className={i % 2 ? "rotate-1" : "-rotate-1"}>
              <Stamp className="text-[14px]">{t}</Stamp>
            </li>
          ))}
        </ul>
        {computed.length > 0 && (
          <>
            <p className="mt-5 font-journal text-[12px] tracking-[0.13em] text-(--muted)">and from the pages</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {computed.slice(0, 6).map((t) => (
                <li key={t}>
                  <Stamp tone="ink" className="text-[14px]">
                    {t}
                  </Stamp>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="cj-card rounded-[14px] px-4 py-4">
        <p className="font-journal text-[12px] tracking-[0.13em] text-(--muted)">favourite cups</p>
        {taste.drinks.length ? (
          <ol className="mt-1">
            {taste.drinks.map(([d, n]) => (
              <li key={d} className="flex items-baseline font-hand text-[24px] text-(--ink-2)">
                <span>{d}</span>
                <span aria-hidden className="cj-leader" />
                <span className="text-[18px] text-(--faint)">×{n}</span>
              </li>
            ))}
          </ol>
        ) : (
          <Hand className="mt-1 block text-[21px]">no cups written down yet</Hand>
        )}
        {taste.neighborhoods.length > 0 && <p className="mt-3 font-journal text-[15px] italic text-(--ink-2)/80">often found in {taste.neighborhoods.map(([n]) => n).slice(0, 3).join(", ")}</p>}
        <p className="mt-3 border-t border-(--rule) pt-3 text-[13.5px] text-(--muted)">
          {taste.cafesVisited} {taste.cafesVisited === 1 ? "cafe" : "cafes"} visited
          {isMe && <> · {taste.savedCount} pages kept</>}
        </p>
      </div>
      <ArtCanvas piece={ART.sprig} className="mx-auto w-32 opacity-80" />
    </div>
  );
}

function PeopleList({ people }: { people: User[] }) {
  const { meId, isFollowing, toggleFollow } = useStore();
  if (!people.length) return <p className="px-5 py-8 text-center font-journal text-[16px] italic text-(--muted)">nobody here yet.</p>;
  return (
    <ul className="px-2 pt-1 pb-[calc(12px+var(--app-safe-bottom))]">
      {people.map((u) => {
        const f = isFollowing(u.id);
        return (
          <li key={u.id} className="flex items-center gap-2 pr-2">
            <Link to={to.person(u.id)} className="cjp-row flex min-h-[60px] min-w-0 flex-1 items-center gap-3 rounded-xl px-3">
              <Avatar user={u} size={40} />
              <span className="min-w-0">
                <span className="block truncate font-journal text-[16px] text-(--ink)">{u.id === meId ? "you" : u.name}</span>
                <span className="block truncate font-hand text-[18px] leading-tight text-(--muted)">{u.usualOrder}</span>
              </span>
            </Link>
            {u.id !== meId && (
              <button
                type="button"
                aria-pressed={f}
                onClick={() => toggleFollow(u.id)}
                aria-label={f ? `stop reading ${u.name}` : `follow ${u.name}`}
                className={cx(pbtn(f ? "line" : "ink", "h-11 shrink-0 px-4 text-[15px]"))}
              >
                {f ? "reading" : "follow"}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
