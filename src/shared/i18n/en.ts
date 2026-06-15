// English resources. Foundation seeds nav + common + per-feature title/subtitle.
// FEATURE TEAMS: append your own keys INSIDE your feature's object literal below.
// Append only — never delete or rename another namespace's keys.

export const nav = {
  player: "Practice",
  tuner: "Tuner",
  metronome: "Metronome",
  chords: "Chords",
  roadmap: "Roadmap",
  tutor: "AI Tutor",
} as const;

export const common = {
  appName: "GuitarGod",
  language: "Language",
  english: "English",
  chinese: "中文",
  acoustic: "Acoustic",
  electric: "Electric",
  play: "Play",
  pause: "Pause",
  stop: "Stop",
  loading: "Loading…",
  search: "Search",
  start: "Start",
  comingTogether: "This feature is coming together…",
} as const;

export const player = {
  title: "Practice / Tab Player",
  subtitle: "Load a song, follow the tab, and play along.",
} as const;

export const tuner = {
  title: "Tuner",
  subtitle: "Tune by ear with live pitch detection.",
} as const;

export const metronome = {
  title: "Metronome",
  subtitle: "Lock your timing with a rock-solid click.",
} as const;

export const chords = {
  title: "Chords",
  subtitle: "Browse voicings and chord diagrams.",
} as const;

export const roadmap = {
  title: "Roadmap & Daily Practice",
  subtitle: "Your guided path from first chord to fluency.",
} as const;

export const tutor = {
  title: "AI Tutor",
  subtitle: "Ask anything — grounded in what you're practicing.",
} as const;

export const en = {
  nav,
  common,
  player,
  tuner,
  metronome,
  chords,
  roadmap,
  tutor,
} as const;

export default en;
