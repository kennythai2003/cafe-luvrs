import { Bookmark, RotateCcw, Share } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AppBar, BarButton, BottomSpacer, Screen, Segmented } from "../../../components/app";
import { getUser, useCollections, useSocial, useSuggestedPeople, useTasteProfile, useUserReviews } from "../../../hooks/useSelectors";
import { fmtDate } from "../../../lib/format";
import { useStore } from "../../../store/AppStore";
import { useToasts } from "../../../store/Toasts";
import type { User } from "../../../types";
import { Avatar } from "../../components/ui";
import { signOut } from "../../account";
import { to } from "../../theme";
import { FollowButton, ListTileP, PersonRow, ReviewItem, cafesOf } from "../rows";
import { PeopleSheet } from "../sheets";
import { cx, pbtn } from "../theme";
import { ConfirmSheet, Empty, Group, Row, SectionHeader, copyText } from "../ui";
import { NotFoundScreen } from "./NotFound";

type Tab = "reviews" | "lists";

// "usually orders an oat cortado; drawn to light roast and quiet rooms"
function identity(user: User, taste: ReturnType<typeof useTasteProfile>) {
  const coffee = taste.coffeeTypes[0]?.[0] ?? user.tasteTags[0];
  const room = taste.atmosphere[0]?.[0];
  return [coffee, room ? `${room} rooms` : user.tasteTags[1]].filter(Boolean).join(" and ");
}

export function ProfileScreen({ userId }: { userId: string }) {
  const { meId, account, resetDemo } = useStore();
  const { toast } = useToasts();
  const nav = useNavigate();
  const user = getUser(userId);
  const isMe = user?.id === meId;
  const reviews = useUserReviews(user?.id);
  const lists = useCollections(user?.id);
  const social = useSocial(user?.id);
  const taste = useTasteProfile(user?.id);
  const suggested = useSuggestedPeople();
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get("tab") === "lists" ? "lists" : "reviews";
  const [people, setPeople] = useState<"followers" | "following" | null>(null);
  const [reset, setReset] = useState(false);

  if (!user) return <NotFoundScreen what="person" />;
  const drawn = identity(user, taste);
  const visibleLists = isMe ? lists : lists.filter((l) => l.isPublic);
  const share = async () => toast((await copyText(window.location.href)) ? "profile link copied (demo share)" : "couldn’t reach the clipboard", { tone: "info" });

  const stats: Array<{ n: number; label: string; onClick?: () => void }> = [
    { n: reviews.length, label: "reviews", onClick: () => setParams({}, { replace: true }) },
    { n: taste.cafesVisited, label: "cafes" },
    { n: social.followers.length, label: "followers", onClick: () => setPeople("followers") },
    { n: social.following.length, label: "following", onClick: () => setPeople("following") },
  ];

  return (
    <Screen>
      <AppBar
        back={isMe ? undefined : to()}
        title={<span className="text-[16px] font-semibold">@{user.handle}</span>}
        actions={
          <BarButton label={isMe ? "share your profile, demo: copies a link" : "share profile, demo: copies a link"} onClick={share}>
            <Share size={19} strokeWidth={1.9} aria-hidden />
          </BarButton>
        }
      />

      {/* native profile header: avatar + stat row, then name and the coffee identity */}
      <header className="px-5 pt-3">
        <div className="flex items-center gap-5">
          <Avatar user={user} size={80} className="ring-1 ring-(--rule)" />
          <ul className="grid flex-1 grid-cols-4" aria-label="stats">
            {stats.map((s) => {
              const body = (
                <>
                  <span className="block font-journal text-[20px] leading-none tabular-nums">{s.n}</span>
                  <span className="mt-1 block text-[12px] text-(--muted)">{s.label}</span>
                </>
              );
              return (
                <li key={s.label} className="text-center">
                  {s.onClick ? (
                    <button type="button" onClick={s.onClick} aria-haspopup={s.label.startsWith("follow") ? "dialog" : undefined} className="lvp-press w-full rounded-xl py-2 active:bg-(--paper-lo)">
                      {body}
                    </button>
                  ) : (
                    <div className="py-2">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <h1 className="mt-4 font-journal text-[29px] leading-none tracking-[-0.015em]">{isMe && !account ? "you" : user.name}</h1>
        <p className="mt-1 text-[13px] text-(--muted)">
          {[`@${user.handle}`, user.city, `since ${fmtDate(user.joined)}`].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-3 font-journal text-[17px] leading-snug text-(--ink-2)">
          {!user.usualOrder && !drawn && "a fresh page in the journal."}
          {user.usualOrder && (
            <>
              usually orders <em className="text-(--ink)">{user.usualOrder}</em>
              {drawn ? "; " : "."}
            </>
          )}
          {drawn && (
            <>
              drawn to <em className="text-(--ink)">{drawn}</em>.
            </>
          )}
        </p>
        <p className="mt-2 text-[14px] leading-relaxed text-(--muted)">{user.bio}</p>
        <div className="mt-4 flex gap-2">
          {isMe ? (
            <>
              <button type="button" onClick={() => nav(to("saved"))} className={cx(pbtn.ghost, "h-11 flex-1 text-[15px]")}>
                <Bookmark size={16} strokeWidth={1.8} aria-hidden /> your lists
              </button>
              <button type="button" onClick={() => (account ? signOut() : nav(to("sign-in")))} className={cx(account ? pbtn.ghost : pbtn.primary, "h-11 flex-1 text-[15px]")}>
                {account ? "sign out" : "sign in"}
              </button>
            </>
          ) : (
            <div className="flex-1 [&>button]:w-full">
              <FollowButton user={user} />
            </div>
          )}
        </div>
      </header>

      <div className="mt-6 px-4">
        <Segmented<Tab>
          label="profile sections"
          value={tab}
          onChange={(t) => setParams(t === "reviews" ? {} : { tab: t }, { replace: true })}
          options={[
            { value: "reviews", label: `reviews ${reviews.length}` },
            { value: "lists", label: `lists ${visibleLists.length}` },
          ]}
        />
      </div>

      <div key={tab} className="lvp-in mt-2">
        {tab === "reviews" &&
          (reviews.length ? (
            reviews.map((r) => <ReviewItem key={r.id} review={r} context="user" />)
          ) : (
            <Empty
              title="no reviews yet"
              body={isMe ? "share the last great cup you had. it takes a minute and a rating is optional." : `${user.name} hasn’t shared a review yet.`}
              action={
                isMe ? (
                  <button type="button" onClick={() => nav(to("search"))} className={pbtn.primary}>
                    pick a cafe to review
                  </button>
                ) : undefined
              }
            />
          ))}
        {tab === "lists" &&
          (visibleLists.length ? (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-6 px-4 pt-3">
              {visibleLists.map((c) => (
                <li key={c.id}>
                  <ListTileP href={to(`collections/${c.id}`)} name={c.name} cafes={cafesOf(c.cafeIds)} isPrivate={!c.isPublic} />
                </li>
              ))}
            </ul>
          ) : (
            <Empty
              title="no lists yet"
              body={isMe ? "group cafes into lists like “laptop days” or “sunday mornings”." : `${user.name} hasn’t made a public list yet.`}
              action={
                isMe ? (
                  <button type="button" onClick={() => nav(to("saved?new=1"))} className={pbtn.dark}>
                    make a list
                  </button>
                ) : undefined
              }
            />
          ))}
      </div>

      {isMe && suggested.length > 0 && (
        <section aria-labelledby="lvp-suggested" className="mt-10">
          <SectionHeader id="lvp-suggested" title="people to follow" />
          <ul className="lvp-group" style={{ ["--lvp-inset" as string]: "76px" }}>
            {suggested.map(({ user: u }) => (
              <PersonRow key={u.id} user={u} />
            ))}
          </ul>
        </section>
      )}

      {isMe && !account && (
        <div className="mt-10">
          <Group title="demo" footer="clears every save, list, review and follow you made.">
            <Row icon={<RotateCcw size={18} strokeWidth={1.8} className="text-(--danger)" />} title="reset demo data" tone="danger" onClick={() => setReset(true)} />
          </Group>
        </div>
      )}
      <BottomSpacer />

      <PeopleSheet open={people !== null} onClose={() => setPeople(null)} title={people ?? ""} people={people === "followers" ? social.followers : social.following} />
      <ConfirmSheet
        open={reset}
        onClose={() => setReset(false)}
        onConfirm={() => {
          resetDemo();
          toast("demo reset to its starting data", { tone: "info" });
        }}
        title="reset the demo?"
        body="this clears every save, list, review and follow you made, and restores the starting data."
        confirmLabel="reset demo"
      />
    </Screen>
  );
}
