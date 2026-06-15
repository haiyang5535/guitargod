// Shared TypeScript types for GuitarGod. Foundation owns this file.
// These types back the zustand store contract (see store.ts) and are used app-wide.

export type Route =
  | "player"
  | "tuner"
  | "metronome"
  | "chords"
  | "roadmap"
  | "tutor";

export type Lang = "en" | "zh";

export type Instrument = "acoustic" | "electric";

export interface TrackInfo {
  index: number;
  name: string;
  muted: boolean;
  solo: boolean;
}

export interface PlayerState {
  songId?: string;
  songTitle?: string;
  instrument: Instrument;
  isPlaying: boolean;
  currentBar: number;
  currentBeat: number;
  tempoBpm: number;
  baseTempoBpm: number;
  speedPercent: number;
  tracks: TrackInfo[];
  loopActive: boolean;
}

/** Subdivision: 1 = quarter, 2 = eighth, 3 = triplet, 4 = sixteenth. */
export type Subdivision = 1 | 2 | 3 | 4;

export interface MetronomeState {
  bpm: number;
  beatsPerBar: number;
  subdivision: Subdivision;
  accentFirst: boolean;
  isRunning: boolean;
}

export interface ExerciseStat {
  bestBpm: number;
}

export interface Progress {
  streak: number;
  lastPracticeDate?: string;
  completedLessons: string[];
  exerciseStats: Record<string, ExerciseStat>;
}

/** Snapshot handed to the AI tutor as plain text context (no audio, ever). */
export interface TutorContext {
  route: Route;
  song?: string;
  instrument: Instrument;
  bar: number;
  tempo: number;
  recentLessons: string[];
  lang: Lang;
}
