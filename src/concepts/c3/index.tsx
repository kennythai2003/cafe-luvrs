// concept 3 · "playful coffee community": stickers, colour and a lot of heart.
import { Route, Routes } from "react-router-dom";
import "./c3.css";
import { Layout } from "./layout";
import CafePage from "./pages/Cafe";
import CollectionPage from "./pages/Collection";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import ProfilePage from "./pages/Profile";
import ReviewPage from "./pages/Review";
import SavedPage from "./pages/Saved";
import SearchPage from "./pages/Search";

export default function Concept3() {
  return (
    <div className="c3 dots min-h-[calc(100vh-36px)] bg-[#fff6e9] font-round text-[16px] text-[#2d1b12] selection:bg-[#ffb3c3]" style={{ ["--ring" as string]: "#6f7cff" }}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="cafe/:cafeId" element={<CafePage />} />
          <Route path="cafe/:cafeId/review" element={<ReviewPage />} />
          <Route path="saved" element={<SavedPage />} />
          <Route path="collections/:collectionId" element={<CollectionPage />} />
          <Route path="people/:userId" element={<ProfilePage />} />
          <Route path="me" element={<ProfilePage me />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </div>
  );
}
