// concept 4, "visual discovery": an image-first gallery framed by broken-colour oil paintings.
// phones (< 768px) get a dedicated native app (./phone); tablet and desktop keep the web layout.
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { useIsPhone } from "../../components/app";
import { useStore } from "../../store/AppStore";
import "./c4.css";
import { Layout } from "./layout";
import CafePage from "./pages/Cafe";
import CollectionPage from "./pages/CollectionPage";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import PersonPage, { ProfileView } from "./pages/Profile";
import ReviewPage from "./pages/Review";
import Saved from "./pages/Saved";
import Search from "./pages/Search";

const PhoneApp = lazy(() => import("./phone"));

function Me() {
  const { meId } = useStore();
  return <ProfileView userId={meId} />;
}

export default function Concept4() {
  const phone = useIsPhone();
  if (phone)
    return (
      <Suspense fallback={<div className="c4 min-h-dvh" aria-busy="true" />}>
        <PhoneApp />
      </Suspense>
    );
  return (
    <Layout>
      <Routes>
        <Route index element={<Home />} />
        <Route path="search" element={<Search />} />
        <Route path="cafe/:cafeId" element={<CafePage />} />
        <Route path="cafe/:cafeId/review" element={<ReviewPage />} />
        <Route path="saved" element={<Saved />} />
        <Route path="collections/:collectionId" element={<CollectionPage />} />
        <Route path="people/:userId" element={<PersonPage />} />
        <Route path="me" element={<Me />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
