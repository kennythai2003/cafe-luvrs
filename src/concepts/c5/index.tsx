// concept 5 · social coffee club: "your friends are the algorithm".
// a dark, community-first app: a three-column social layout around an activity feed.
import { Route, Routes } from "react-router-dom";
import "./c5.css";
import { Shell } from "./layout";
import { ClubProvider } from "./local";
import CafePage from "./pages/Cafe";
import CollectionPage from "./pages/CollectionPage";
import Compose, { PostPicker } from "./pages/Compose";
import Discover from "./pages/Discover";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";
import Saved from "./pages/Saved";
import Search from "./pages/Search";

export default function Concept5() {
  return (
    <ClubProvider>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="discover" element={<Discover />} />
          <Route path="search" element={<Search />} />
          <Route path="post" element={<PostPicker />} />
          <Route path="cafe/:cafeId" element={<CafePage />} />
          <Route path="cafe/:cafeId/review" element={<Compose />} />
          <Route path="saved" element={<Saved />} />
          <Route path="collections/:collectionId" element={<CollectionPage />} />
          <Route path="people/:userId" element={<Profile />} />
          <Route path="me" element={<Profile self />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ClubProvider>
  );
}
