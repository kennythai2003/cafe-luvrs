import { lazy, Suspense, type ComponentType } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import CafeLuvrs from "./luvrs";
import { ConceptBar } from "./components/ConceptBar";
import { ScrollToTop } from "./components/ScrollToTop";
import Gallery from "./pages/Gallery";
import { AppStoreProvider } from "./store/AppStore";
import { ToastProvider } from "./store/Toasts";

// each concept is its own lazily-loaded mini app mounted under /concept/:n/*
const concepts: Record<string, ComponentType> = {
  "1": lazy(() => import("./concepts/c1")),
  "2": lazy(() => import("./concepts/c2")),
  "3": lazy(() => import("./concepts/c3")),
  "4": lazy(() => import("./concepts/c4")),
  "5": lazy(() => import("./concepts/c5")),
};
const ArtLab = lazy(() => import("./pages/ArtLab"));

function ConceptRoute() {
  const { n = "" } = useParams();
  const Concept = concepts[n];
  if (!Concept) return <Navigate to="/concepts" replace />;
  return (
    <>
      <ConceptBar current={Number(n)} />
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <Concept />
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/concepts" element={<Gallery />} />
            <Route path="/concept/:n/*" element={<ConceptRoute />} />
            <Route path="/art-lab" element={<Suspense fallback={null}><ArtLab /></Suspense>} />
            <Route path="*" element={<CafeLuvrs />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AppStoreProvider>
  );
}
