// App shell: sidebar + active feature page. Foundation owns this file.
import { useEffect } from "react";
import type { ComponentType } from "react";
import { useStore } from "../shared/store";
import { changeLanguage } from "../shared/i18n";
import type { Route } from "../shared/types";
import { Sidebar } from "./Sidebar";

import PlayerPage from "../features/player/PlayerPage";
import TunerPage from "../features/tuner/TunerPage";
import MetronomePage from "../features/metronome/MetronomePage";
import ChordsPage from "../features/chords/ChordsPage";
import RoadmapPage from "../features/roadmap/RoadmapPage";
import TutorPage from "../features/tutor/TutorPage";

const PAGES: Record<Route, ComponentType> = {
  player: PlayerPage,
  tuner: TunerPage,
  metronome: MetronomePage,
  chords: ChordsPage,
  roadmap: RoadmapPage,
  tutor: TutorPage,
};

export function AppShell() {
  const route = useStore((s) => s.route);
  const lang = useStore((s) => s.lang);

  // Keep i18next aligned with the (possibly persisted) store language.
  useEffect(() => {
    changeLanguage(lang);
  }, [lang]);

  const ActivePage = PAGES[route];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg text-text">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">
        <ActivePage />
      </main>
    </div>
  );
}

export default AppShell;
