// concept 1, "cafe journal": a coffee diary painted in ink.
// phones (< 768px) get the native journal app in ./phone; tablet and desktop keep the printed layout.
import { Route, Routes } from "react-router-dom";
import { useIsPhone } from "../../components/app";
import Layout from "./layout";
import Cafe from "./pages/Cafe";
import CollectionPage from "./pages/CollectionPage";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import { MePage, PersonPage } from "./pages/Profile";
import Review from "./pages/Review";
import Saved from "./pages/Saved";
import Search from "./pages/Search";
import PhoneApp from "./phone/PhoneApp";

export default function Concept1() {
  const phone = useIsPhone();
  if (phone) return <PhoneApp />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<Search />} />
        <Route path="cafe/:cafeId" element={<Cafe />} />
        <Route path="cafe/:cafeId/review" element={<Review />} />
        <Route path="saved" element={<Saved />} />
        <Route path="collections/:collectionId" element={<CollectionPage />} />
        <Route path="people/:userId" element={<PersonPage />} />
        <Route path="me" element={<MePage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
