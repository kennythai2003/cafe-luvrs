// the author page: a coffee identity, their entries and chapters, and who reads them.
import { useState } from "react";
import { Lock, RotateCcw } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ArtCanvas } from "../../../art";
import { Img } from "../../../components/Img";
import { getCafe, getUser, useCollections, useSocial, useTasteProfile, useUserReviews } from "../../../hooks/useSelectors";
import { fmtDate } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { User } from "../../../types";
import { Dialog } from "../components/Dialog";
import { JournalEntry } from "../components/entries";
import { Avatar, Button, ChapterHead, EmptyPage, Hand, LinkButton, Stamp } from "../components/ui";
import { useJournal } from "../layout";
import { ART, roman, to } from "../theme";
import NotFound from "./NotFound";

export function PersonPage() {
  const { userId = "" } = useParams();
  const { meId } = useStore();
  const user = getUser(userId);
  if (!user) return <NotFound what="this author" />;
  return <AuthorPage user={user} isMe={user.id === meId} />;
}

export function MePage() {
  const { meId } = useStore();
  return <AuthorPage user={getUser(meId)!} isMe />;
}

function AuthorPage({ user, isMe }: { user: User; isMe: boolean }) {
  const taste = useTasteProfile(user.id);
  const reviews = useUserReviews(user.id);
  const chapters = useCollections(user.id);
  const social = useSocial(user.id);
  const { isFollowing, toggleFollow, resetDemo } = useStore();
  const { toast } = useToasts();
  const { openWrite } = useJournal();
  const [list, setList] = useState<null | "followers" | "following">(null);
  const [resetting, setResetting] = useState(false);
  const following = isFollowing(user.id);
  const first = isMe ? "you" : user.name.split(" ")[0];

  const follow = () => {
    const now = toggleFollow(user.id);
    toast(now ? `you're now reading ${user.name}` : `stopped reading ${user.name}`, { tone: now ? "success" : "info", action: { label: "undo", onClick: () => toggleFollow(user.id) } });
  };

  // taste tags: what they say about themselves, then what their pages say
  const computed = [...taste.coffeeTypes, ...taste.atmosphere].map(([k]) => k).filter((k) => !user.tasteTags.includes(k));

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-10 md:px-8 md:pt-14">
      {/* frontispiece */}
      <header className="grid gap-10 md:grid-cols-12 md:items-center">
        <div className="md:col-span-4">
          <figure className="mx-auto w-56 rotate-[-2deg] bg-(--paper-hi) p-3 pb-10 shadow-[0_14px_30px_-18px_rgba(43,29,22,.6)] md:w-full md:max-w-[300px]">
            <Img src={user.avatar} w={600} h={600} alt={`portrait of ${user.name}`} className="cj-photo aspect-square w-full object-cover" />
            <figcaption className="mt-2 text-center font-hand text-[22px] text-(--ink-2)">{isMe ? "that's you" : `@${user.handle}`}</figcaption>
          </figure>
        </div>
        <div className="md:col-span-8">
          <p className="font-journal text-[13px] tracking-[0.3em] text-(--muted)">the author</p>
          <h1 className="mt-1 font-journal text-[48px] leading-[0.95] font-[380] tracking-[-0.03em] text-(--ink) md:text-[72px]">{isMe ? "your pages" : user.name}</h1>
          <p className="mt-4 max-w-[52ch] font-journal text-[18px] leading-relaxed text-(--ink-2)/85">{user.bio}</p>
          <p className="mt-5 font-hand text-[28px] leading-tight text-(--ink-2)">
            <span className="text-(--muted)">usually orders </span>
            <span className="cj-underline">{user.usualOrder}</span>
          </p>
          <p className="mt-1 text-[14px] text-(--faint)">
            {user.city} · writing since {fmtDate(user.joined)}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" onClick={() => setList("followers")} className="rounded-md text-left hover:text-(--seal)" aria-haspopup="dialog">
              <span className="font-journal text-[24px] text-(--ink)">{social.followers.length}</span> <span className="text-[14px] text-(--muted)">readers</span>
            </button>
            <button type="button" onClick={() => setList("following")} className="rounded-md text-left hover:text-(--seal)" aria-haspopup="dialog">
              <span className="font-journal text-[24px] text-(--ink)">{social.following.length}</span> <span className="text-[14px] text-(--muted)">reading</span>
            </button>
            {isMe ? (
              <Button variant="ink" size="sm" onClick={openWrite} aria-haspopup="dialog">
                write an entry
              </Button>
            ) : (
              <Button variant={following ? "line" : "ink"} size="sm" aria-pressed={following} onClick={follow}>
                {following ? "reading ✓" : `follow ${first}`}
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* coffee identity */}
      <section aria-labelledby="cj-identity" className="mt-20">
        <ChapterHead no={1} id="cj-identity" title="coffee identity" aside={isMe ? "drawn from what you keep and write" : undefined} />
        <div className="grid gap-10 md:grid-cols-[1fr_1fr_220px]">
          <div>
            <p className="font-journal text-[13px] tracking-[0.12em] text-(--muted)">in {isMe ? "your" : "their"} words</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {user.tasteTags.map((t, i) => (
                <li key={t} className={i % 2 ? "rotate-1" : "-rotate-1"}>
                  <Stamp>{t}</Stamp>
                </li>
              ))}
            </ul>
            {computed.length > 0 && (
              <>
                <p className="mt-6 font-journal text-[13px] tracking-[0.12em] text-(--muted)">and from the pages</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {computed.slice(0, 6).map((t) => (
                    <li key={t}>
                      <Stamp tone="ink">{t}</Stamp>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div>
            <p className="font-journal text-[13px] tracking-[0.12em] text-(--muted)">favourite cups</p>
            {taste.drinks.length ? (
              <ol className="mt-2">
                {taste.drinks.map(([d, n]) => (
                  <li key={d} className="flex items-baseline font-hand text-[24px] text-(--ink-2)">
                    <span>{d}</span>
                    <span aria-hidden className="cj-leader" />
                    <span className="text-[18px] text-(--faint)">×{n}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <Hand className="mt-2 block text-[21px]">no cups written down yet</Hand>
            )}
            {taste.neighborhoods.length > 0 && (
              <p className="mt-4 font-journal text-[15px] italic text-(--ink-2)/80">often found in {taste.neighborhoods.map(([n]) => n).slice(0, 3).join(", ")}</p>
            )}
          </div>
          <dl className="grid grid-cols-3 gap-2 border-(--rule) md:grid-cols-1 md:border-l md:pl-6">
            {[
              [taste.cafesVisited, "cafes visited"],
              [taste.reviewCount, "entries"],
              ...(isMe ? [[taste.savedCount, "pages kept"] as const] : [[chapters.length, "chapters"] as const]),
            ].map(([n, l]) => (
              <div key={l} className="flex flex-col-reverse">
                <dt className="text-[13px] text-(--muted)">{l}</dt>
                <dd className="font-journal text-[36px] leading-none font-[360] text-(--ink)">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* entries */}
      <section aria-labelledby="cj-author-entries" className="mt-20">
        <ChapterHead no={2} id="cj-author-entries" title="entries" aside={reviews.length ? `${reviews.length} so far` : undefined} />
        {reviews.length === 0 ? (
          <EmptyPage
            art={<ArtCanvas piece={ART.beans} />}
            title={isMe ? "your journal is still blank." : `${first} hasn't written an entry yet.`}
            action={isMe ? <Button onClick={openWrite}>write your first entry</Button> : undefined}
          >
            {isMe ? "pick a cafe you love and tell people what you drank." : "follow them to see it when they do."}
          </EmptyPage>
        ) : (
          <div className="-mt-6 max-w-[900px]">
            {reviews.map((r) => (
              <JournalEntry key={r.id} review={r} show="cafe" />
            ))}
          </div>
        )}
      </section>

      {/* chapters */}
      <section aria-labelledby="cj-author-chapters" className="mt-20">
        <ChapterHead
          no={3}
          id="cj-author-chapters"
          title="chapters"
          action={
            isMe ? (
              <LinkButton to={to.saved} size="sm" variant="line">
                manage chapters
              </LinkButton>
            ) : undefined
          }
        />
        {chapters.length === 0 ? (
          <p className="font-journal italic text-(--muted)">{isMe ? "no chapters yet. start one from bookmarks & chapters." : `no public chapters from ${first} yet.`}</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {chapters.map((c, i) => {
              const cover = c.cafeIds.map((id) => getCafe(id)).find(Boolean);
              return (
                <li key={c.id}>
                  <Link to={to.collection(c.id)} className="group block">
                    <div className="relative overflow-hidden bg-(--paper-lo)">
                      {cover ? (
                        <Img src={cover.photos[0].url} w={600} h={380} alt="" className="cj-photo aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                      ) : (
                        <div className="aspect-[16/10] w-full" />
                      )}
                      <span className="absolute top-3 left-3 bg-(--paper-hi) px-2 py-0.5 font-journal text-[13px] italic text-(--seal)">chapter {roman(i + 1)}</span>
                    </div>
                    <p className="mt-2 flex items-center gap-2 font-journal text-[21px] text-(--ink) group-hover:text-(--seal)">
                      {c.name} {!c.isPublic && <Lock size={13} aria-label="private" className="text-(--faint)" />}
                    </p>
                    <p className="text-[14px] text-(--muted)">
                      {c.cafeIds.length} {c.cafeIds.length === 1 ? "page" : "pages"}
                      {c.description && <> · {c.description}</>}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {isMe && (
        <section aria-label="demo controls" className="mt-20 flex flex-col items-start gap-3 border-t border-(--rule) pt-6 sm:flex-row sm:items-center">
          <ArtCanvas piece={ART.sprig} className="w-24 opacity-80" />
          <p className="flex-1 text-[14px] text-(--muted)">this is a demo profile: everything you keep, file or write lives in this browser and is shared across all five concepts.</p>
          <Button size="sm" variant="line" onClick={() => setResetting(true)} aria-haspopup="dialog">
            <RotateCcw size={14} aria-hidden /> start a fresh journal
          </Button>
        </section>
      )}

      <Dialog
        open={list !== null}
        onClose={() => setList(null)}
        title={list === "followers" ? `${isMe ? "your" : `${first}'s`} readers` : `who ${isMe ? "you're" : `${first} is`} reading`}
      >
        <PeopleList people={list === "followers" ? social.followers : social.following} />
      </Dialog>
      <Dialog
        open={resetting}
        onClose={() => setResetting(false)}
        title="start a fresh journal?"
        note="this can't be undone"
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setResetting(false)}>
              never mind
            </Button>
            <Button
              size="sm"
              variant="seal"
              onClick={() => {
                resetDemo();
                setResetting(false);
                toast("a fresh journal: the demo is back to how it started", { tone: "info" });
              }}
            >
              reset the demo
            </Button>
          </>
        }
      >
        <p className="font-journal text-[16px] text-(--ink-2)">your bookmarks, chapters, entries and follows go back to the original demo data.</p>
      </Dialog>
    </div>
  );
}

function PeopleList({ people }: { people: User[] }) {
  const { meId, isFollowing, toggleFollow } = useStore();
  if (!people.length) return <p className="font-journal italic text-(--muted)">nobody here yet.</p>;
  return (
    <ul className="divide-y divide-(--rule)">
      {people.map((u) => {
        const f = isFollowing(u.id);
        return (
          <li key={u.id} className="flex items-center gap-3 py-2.5">
            <Avatar user={u} size={38} />
            <div className="min-w-0 flex-1">
              <Link to={to.person(u.id)} className="block truncate font-journal text-[16px] text-(--ink) hover:text-(--seal)">
                {u.id === meId ? "you" : u.name}
              </Link>
              <p className="truncate font-hand text-[17px] leading-tight text-(--muted)">{u.usualOrder}</p>
            </div>
            {u.id !== meId && (
              <Button size="sm" variant={f ? "line" : "ink"} aria-pressed={f} onClick={() => toggleFollow(u.id)} aria-label={f ? `stop reading ${u.name}` : `follow ${u.name}`}>
                {f ? "reading" : "follow"}
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
