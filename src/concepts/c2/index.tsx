import { Route, Routes, useParams } from "react-router-dom";
import { useIsPhone } from "../../components/app";
import { useStore } from "../../store/AppStore";
import { Layout } from "./layout";
import { CafePage } from "./pages/Cafe";
import { CollectionPage } from "./pages/Collection";
import { ComposePage } from "./pages/Compose";
import { HomePage } from "./pages/Home";
import { NotFoundPage } from "./pages/NotFound";
import { ProfilePage } from "./pages/Profile";
import { SavedPage } from "./pages/Saved";
import { SearchPage } from "./pages/Search";
import PhoneApp from "./phone";

// concept 2, "modern specialty": a quiet, typography-led list-and-detail app.
// people/:userId accepts an id or a handle; keyed so tabs reset when you jump between profiles
function Person() {
  const { userId = "" } = useParams();
  return <ProfilePage key={userId} userId={userId} />;
}

export default function Concept2() {
  const { meId } = useStore();
  // phones (< 768px) get the native app; tablet and desktop keep the layout below, untouched
  const phone = useIsPhone();
  if (phone) return <PhoneApp />;
  return (
    <Layout>
      <Routes>
        <Route index element={<HomePage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="cafe/:cafeId" element={<CafePage />} />
        <Route path="cafe/:cafeId/review" element={<ComposePage />} />
        <Route path="saved" element={<SavedPage />} />
        <Route path="collections/:collectionId" element={<CollectionPage />} />
        <Route path="people/:userId" element={<Person />} />
        <Route path="me" element={<ProfilePage userId={meId} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}
