// cafe journal on a phone: the app shell, a paper tab bar with a raised ink pen in the middle,
// and one screen per route (same route contract as the desktop journal).
import { useMemo, useState, type ReactNode } from "react";
import { BookOpen, Feather, Library, PenLine, Search } from "lucide-react";
import { Route, Routes } from "react-router-dom";
import { AppShell, Screen, TabBar, type Tab } from "../../../components/app";
import { PAPER, to } from "../theme";
import "../journal.css";
import "./phone.css";
import CafeScreen from "./screens/Cafe";
import ChapterScreen from "./screens/Chapter";
import Composer from "./screens/Composer";
import IndexScreen from "./screens/Index";
import Lost from "./screens/Lost";
import { MeScreen, PersonScreen } from "./screens/Author";
import Shelf from "./screens/Shelf";
import Today from "./screens/Today";
import { Pen, WriteSheet } from "./sheets";
import { SlipToaster } from "./ui";

const icon = (I: typeof BookOpen) => (active: boolean) => <I size={23} strokeWidth={active ? 2.1 : 1.6} fill={active ? "currentColor" : "none"} fillOpacity={active ? 0.12 : 0} aria-hidden />;

const TABS: Tab[] = [
  { to: to.home, label: "today", icon: icon(BookOpen), end: true },
  { to: to.search(), label: "index", icon: icon(Search) },
  { to: to.saved, label: "shelf", icon: icon(Library) },
  { to: to.me, label: "me", icon: icon(Feather) },
];

const S = ({ children, modal }: { children: ReactNode; modal?: boolean }) => <Screen modal={modal}>{children}</Screen>;

export default function PhoneApp() {
  const [writing, setWriting] = useState(false);
  const pen = useMemo(() => ({ openWrite: () => setWriting(true) }), []);

  return (
    <Pen.Provider value={pen}>
      <AppShell
        className="cj cjp"
        statusBar={PAPER}
        tabBar={
          <TabBar
            tabs={TABS}
            centre={
              <button type="button" className="cjp-pen" onClick={pen.openWrite} aria-label="write an entry" aria-haspopup="dialog">
                <PenLine size={23} strokeWidth={1.9} aria-hidden />
              </button>
            }
          />
        }
      >
        <Routes>
          <Route index element={<S><Today /></S>} />
          <Route path="search" element={<S><IndexScreen /></S>} />
          <Route path="cafe/:cafeId" element={<S><CafeScreen /></S>} />
          <Route path="cafe/:cafeId/review" element={<S modal><Composer /></S>} />
          <Route path="saved" element={<S><Shelf /></S>} />
          <Route path="collections/:collectionId" element={<S><ChapterScreen /></S>} />
          <Route path="people/:userId" element={<S><PersonScreen /></S>} />
          <Route path="me" element={<S><MeScreen /></S>} />
          <Route path="*" element={<S><Lost /></S>} />
        </Routes>
        <WriteSheet open={writing} onClose={() => setWriting(false)} />
        <SlipToaster />
      </AppShell>
    </Pen.Provider>
  );
}
