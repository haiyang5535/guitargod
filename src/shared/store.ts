// Single zustand store for GuitarGod. Foundation owns this file.
// Only the `progress` slice is persisted to localStorage (key: guitargod-progress).
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Lang,
  MetronomeState,
  PlayerState,
  Progress,
  Route,
  TutorContext,
} from "./types";

export interface AppStore {
  lang: Lang;
  setLang(l: Lang): void;

  route: Route;
  setRoute(r: Route): void;

  player: PlayerState;
  setPlayer(p: Partial<PlayerState>): void;

  metronome: MetronomeState;
  setMetronome(m: Partial<MetronomeState>): void;

  progress: Progress;
  markLessonComplete(id: string): void;
  recordExerciseBpm(id: string, bpm: number): void;
  bumpStreakToday(): void;

  /** Plain-text snapshot for the AI tutor (no audio, ever). */
  tutorContext(): TutorContext;
}

const defaultPlayer: PlayerState = {
  songId: undefined,
  songTitle: undefined,
  instrument: "acoustic",
  isPlaying: false,
  currentBar: 0,
  currentBeat: 0,
  tempoBpm: 90,
  baseTempoBpm: 90,
  speedPercent: 100,
  tracks: [],
  loopActive: false,
};

const defaultMetronome: MetronomeState = {
  bpm: 90,
  beatsPerBar: 4,
  subdivision: 1,
  accentFirst: true,
  isRunning: false,
};

const defaultProgress: Progress = {
  streak: 0,
  lastPracticeDate: undefined,
  completedLessons: [],
  exerciseStats: {},
};

/** Local YYYY-MM-DD for streak bookkeeping. */
function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      lang: "en",
      setLang: (l) => set({ lang: l }),

      route: "player",
      setRoute: (r) => set({ route: r }),

      player: defaultPlayer,
      setPlayer: (p) => set((s) => ({ player: { ...s.player, ...p } })),

      metronome: defaultMetronome,
      setMetronome: (m) =>
        set((s) => ({ metronome: { ...s.metronome, ...m } })),

      progress: defaultProgress,

      markLessonComplete: (id) =>
        set((s) => {
          if (s.progress.completedLessons.includes(id)) return s;
          return {
            progress: {
              ...s.progress,
              completedLessons: [...s.progress.completedLessons, id],
            },
          };
        }),

      recordExerciseBpm: (id, bpm) =>
        set((s) => {
          const prev = s.progress.exerciseStats[id]?.bestBpm ?? 0;
          if (bpm <= prev) return s;
          return {
            progress: {
              ...s.progress,
              exerciseStats: {
                ...s.progress.exerciseStats,
                [id]: { bestBpm: bpm },
              },
            },
          };
        }),

      bumpStreakToday: () =>
        set((s) => {
          const today = todayKey();
          if (s.progress.lastPracticeDate === today) return s;
          const yesterday = (() => {
            const d = new Date();
            d.setDate(d.getDate() - 1);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, "0");
            const day = String(d.getDate()).padStart(2, "0");
            return `${y}-${m}-${day}`;
          })();
          const continued = s.progress.lastPracticeDate === yesterday;
          return {
            progress: {
              ...s.progress,
              streak: continued ? s.progress.streak + 1 : 1,
              lastPracticeDate: today,
            },
          };
        }),

      tutorContext: () => {
        const s = get();
        return {
          route: s.route,
          song: s.player.songTitle,
          instrument: s.player.instrument,
          bar: s.player.currentBar,
          tempo: s.player.tempoBpm,
          recentLessons: s.progress.completedLessons.slice(-5),
          lang: s.lang,
        };
      },
    }),
    {
      name: "guitargod-progress",
      storage: createJSONStorage(() => localStorage),
      // Persist ONLY the progress slice.
      partialize: (state) => ({ progress: state.progress }),
    },
  ),
);
