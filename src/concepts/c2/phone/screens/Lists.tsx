import { Bookmark, Plus } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AppBar, BarButton, BottomSpacer, Screen } from "../../../../components/app";
import { getUser, useCollections, useCommunityCollections, useSavedCafes } from "../../../../hooks/useSelectors";
import { plural, timeAgo } from "../../../../lib/format";
import { useStore } from "../../../../store/AppStore";
import { to } from "../../theme";
import { useSaveToggle } from "../../components/useSaveToggle";
import { CafeListRow, ListTileP, NewListTile, cafesOf } from "../rows";
import { ListNameSheet } from "../sheets";
import { barTitle, pbtn } from "../theme";
import { Empty, SectionHeader } from "../ui";

// the "lists" tab: saved?view=wishlist pushes the wishlist on top of the grid
export function ListsScreen() {
  const [params] = useSearchParams();
  return params.get("view") === "wishlist" ? <WishlistScreen /> : <ListsGrid />;
}

function ListsGrid() {
  const saved = useSavedCafes();
  const lists = useCollections();
  const community = useCommunityCollections();
  const { state } = useStore();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  // ?new=1 (from desktop links and the home shelf) opens the new-list sheet
  const creating = params.get("new") === "1";
  const setCreating = (v: boolean) => setParams(v ? { new: "1" } : {}, { replace: true });
  const following = new Set(state.following);
  const borrow = community.filter((c) => following.has(c.ownerId)).slice(0, 6);

  return (
    <Screen>
      <AppBar
        large
        title="lists"
        titleClassName={barTitle}
        actions={
          <BarButton label="new list" onClick={() => setCreating(true)}>
            <Plus size={24} strokeWidth={1.9} className="text-[#1f6f4a]" aria-hidden />
          </BarButton>
        }
        below={
          <p className="-mt-1 px-5 pb-1 text-[14px] text-[#6b6b6b]">
            {plural(saved.length, "cafe")} on your wishlist · {plural(lists.length, "list")}
          </p>
        }
      />
      <ul className="c2p-in mt-4 grid grid-cols-2 gap-x-3 gap-y-6 px-4" aria-label="your lists">
        <li>
          <ListTileP href={to("saved?view=wishlist")} name="wishlist" cafes={saved.map((s) => s.cafe)} sub={`${plural(saved.length, "cafe")} · private`} />
        </li>
        {lists.map((c) => (
          <li key={c.id}>
            <ListTileP href={to(`collections/${c.id}`)} name={c.name} cafes={cafesOf(c.cafeIds)} isPrivate={!c.isPublic} />
          </li>
        ))}
        <li>
          <NewListTile onClick={() => setCreating(true)} />
        </li>
      </ul>

      {borrow.length > 0 && (
        <section aria-labelledby="c2p-borrow" className="mt-10">
          <SectionHeader id="c2p-borrow" title="lists to borrow" />
          <ul className="app-shelf pb-1">
            {borrow.map((c) => (
              <li key={c.id} className="w-[136px]">
                <ListTileP href={to(`collections/${c.id}`)} name={c.name} cafes={cafesOf(c.cafeIds)} sub={`by ${getUser(c.ownerId)?.name ?? "someone"}`} />
              </li>
            ))}
          </ul>
          <p className="px-5 pt-3 text-[12px] text-[#a3a3a3]">public lists from people you follow.</p>
        </section>
      )}
      <BottomSpacer />

      {creating && <ListNameSheet open onClose={() => setCreating(false)} onCreated={(c) => nav(to(`collections/${c.id}`))} />}
    </Screen>
  );
}

function WishlistScreen() {
  const saved = useSavedCafes();
  const toggle = useSaveToggle();
  const nav = useNavigate();
  return (
    <Screen>
      <AppBar large back={to("saved")} backLabel="back to lists" title="wishlist" titleClassName={barTitle} below={<p className="-mt-1 px-5 pb-1 text-[14px] text-[#6b6b6b]">{plural(saved.length, "cafe")} you want to try · private</p>} />
      {/* the screen key is the path, so this view animates itself in */}
      <div className="c2p-push mt-2">
        {saved.length ? (
          <ul className="c2p-list">
            {saved.map(({ cafe, savedAt }) => (
              <CafeListRow
                key={cafe.id}
                cafe={cafe}
                why={`saved ${timeAgo(savedAt)}`}
                trailing={
                  <button type="button" onClick={() => toggle(cafe)} aria-label={`remove ${cafe.name} from wishlist`} className="c2p-press grid h-11 w-11 place-items-center rounded-full text-[#111]">
                    <Bookmark size={20} strokeWidth={1.75} className="fill-current" aria-hidden />
                  </button>
                }
              />
            ))}
          </ul>
        ) : (
          <Empty
            title="nothing saved yet"
            body="tap the bookmark on any cafe to keep it here for later."
            action={
              <button type="button" onClick={() => nav(to("search"))} className={pbtn.dark}>
                find a cafe
              </button>
            }
          />
        )}
      </div>
      <BottomSpacer />
    </Screen>
  );
}
