// concept 2 on phones (< 768px): a native, beli-like app built on the shared app kit. same route
// contract as the desktop concept, so deep links and the comparison switcher keep working.
import { Plus } from "lucide-react";
import { useState } from "react";
import { Route, Routes, useParams } from "react-router-dom";
import { AppShell, TabBar, type Tab } from "../../../components/app";
import { useStore } from "../../../store/AppStore";
import { base, to } from "../theme";
import { HomeGlyph, ListsGlyph, ProfileGlyph, SearchGlyph } from "./icons";
import "./phone.css";
import { CafeScreen } from "./screens/Cafe";
import { CollectionScreen } from "./screens/Collection";
import { ComposeScreen } from "./screens/Compose";
import { HomeScreen } from "./screens/Home";
import { ListsScreen } from "./screens/Lists";
import { NotFoundScreen } from "./screens/NotFound";
import { ProfileScreen } from "./screens/Profile";
import { SearchScreen } from "./screens/Search";
import { ReviewPickerSheet } from "./sheets";
import { shellVars } from "./theme";
import { Toaster } from "./ui";

const TABS: Tab[] = [
  { to: base, label: "home", end: true, icon: (on) => <HomeGlyph on={on} /> },
  { to: to("search"), label: "search", icon: (on) => <SearchGlyph on={on} /> },
  { to: to("saved"), label: "lists", icon: (on) => <ListsGlyph on={on} /> },
  { to: to("me"), label: "profile", icon: (on) => <ProfileGlyph on={on} /> },
];

// people/:userId accepts an id or a handle; keyed so state resets between profiles
function Person() {
  const { userId = "" } = useParams();
  return <ProfileScreen key={userId} userId={userId} />;
}

export default function PhoneApp() {
  const { meId } = useStore();
  const [picking, setPicking] = useState(false);

  // the raised centre action: write a review (pick a cafe first)
  const centre = (
    <button type="button" onClick={() => setPicking(true)} aria-label="write a review" aria-haspopup="dialog" className="c2p-press grid h-11 w-11 place-items-center rounded-full bg-[#1f6f4a] text-white shadow-[0_4px_14px_-4px_rgba(31,111,74,0.6)] active:bg-[#195c3d]">
      <Plus size={24} strokeWidth={2.2} aria-hidden />
    </button>
  );

  return (
    <AppShell className="c2p c2-root font-sans text-[#111] antialiased" style={shellVars} statusBar="#fafaf9" tabBar={<TabBar tabs={TABS} centre={centre} />}>
      <Routes>
        <Route index element={<HomeScreen />} />
        <Route path="search" element={<SearchScreen />} />
        <Route path="cafe/:cafeId" element={<CafeScreen />} />
        <Route path="cafe/:cafeId/review" element={<ComposeScreen />} />
        <Route path="saved" element={<ListsScreen />} />
        <Route path="collections/:collectionId" element={<CollectionScreen />} />
        <Route path="people/:userId" element={<Person />} />
        <Route path="me" element={<ProfileScreen userId={meId} />} />
        <Route path="*" element={<NotFoundScreen />} />
      </Routes>
      <ReviewPickerSheet open={picking} onClose={() => setPicking(false)} />
      <Toaster />
    </AppShell>
  );
}
