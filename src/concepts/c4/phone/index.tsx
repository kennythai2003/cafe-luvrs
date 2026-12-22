// concept 4 on phones: a native, photo-first gallery app. Same route contract as the web layout.
// Providers that the tab bar needs (viewer, share-a-visit) sit outside the AppShell; the things
// they render (sheets, the viewer, toasts) are hosted inside it so they inherit the theme.
import { Bookmark, Compass, House, Plus, User } from "lucide-react";
import type { ReactNode } from "react";
import { Route, Routes } from "react-router-dom";
import { AppShell, TabBar, type Tab } from "../../../components/app";
import { useStore } from "../../../store/AppStore";
import { Dabs } from "../components/Dabs";
import { base } from "../theme";
import "./phone.css";
import CafeScreen from "./screens/Cafe";
import CollectionScreen from "./screens/Collection";
import ComposerScreen from "./screens/Composer";
import DiscoverScreen from "./screens/Discover";
import NotFoundScreen from "./screens/NotFound";
import ProfileScreen, { PersonScreen } from "./screens/Profile";
import SavedScreen from "./screens/Saved";
import SearchScreen from "./screens/Search";
import { ShareVisitProvider, ShareVisitSheet, useShareVisit } from "./ShareVisit";
import { PhoneToaster } from "./Toaster";
import { ViewerHost, ViewerProvider } from "./Viewer";

// an icon with a little dab cluster painted under it when active
const tabIcon = (Icon: typeof House) =>
  function TabIcon(active: boolean): ReactNode {
    return (
      <span className="flex flex-col items-center gap-[3px]">
        <Icon size={22} strokeWidth={active ? 2.3 : 1.8} aria-hidden />
        <span className="flex h-[6px] items-center" aria-hidden>
          {active && <Dabs set="dusk" count={3} size={19} />}
        </span>
      </span>
    );
  };

const TABS: Tab[] = [
  { to: base, label: "discover", icon: tabIcon(House), end: true },
  { to: `${base}/search`, label: "search", icon: tabIcon(Compass) },
  { to: `${base}/saved`, label: "saved", icon: tabIcon(Bookmark) },
  { to: `${base}/me`, label: "me", icon: tabIcon(User) },
];

function CentreButton() {
  const { open } = useShareVisit();
  return (
    <button type="button" onClick={open} aria-label="share a visit" className="p-centre relative grid h-[54px] w-[54px] -translate-y-2.5 place-items-center rounded-full bg-(--ink) text-(--linen) shadow-[0_8px_20px_-6px_rgba(36,33,58,.6)] ring-4 ring-(--linen)">
      <Plus size={26} strokeWidth={2.2} aria-hidden />
      <span className="absolute -bottom-1.5" aria-hidden>
        <Dabs set="sun" count={3} size={16} />
      </span>
    </button>
  );
}

function Me() {
  const { meId } = useStore();
  return <ProfileScreen userId={meId} />;
}

export default function PhoneApp() {
  return (
    <ViewerProvider>
      <ShareVisitProvider>
        <AppShell className="c4 c4p" style={{ ["--ring" as string]: "#4b4a8c" }} statusBar="#f4efe6" tabBar={<TabBar tabs={TABS} centre={<CentreButton />} />}>
          <Routes>
            <Route index element={<DiscoverScreen />} />
            <Route path="search" element={<SearchScreen />} />
            <Route path="cafe/:cafeId" element={<CafeScreen />} />
            <Route path="cafe/:cafeId/review" element={<ComposerScreen />} />
            <Route path="saved" element={<SavedScreen />} />
            <Route path="collections/:collectionId" element={<CollectionScreen />} />
            <Route path="people/:userId" element={<PersonScreen />} />
            <Route path="me" element={<Me />} />
            <Route path="*" element={<NotFoundScreen />} />
          </Routes>
          <ShareVisitSheet />
          <ViewerHost />
          <PhoneToaster />
        </AppShell>
      </ShareVisitProvider>
    </ViewerProvider>
  );
}
