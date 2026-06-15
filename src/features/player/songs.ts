// Bundled sample songs — authored in alphaTab's text notation (alphaTex).
// All pieces are ORIGINAL or PUBLIC DOMAIN. No copyrighted tablature is bundled.
// Loaded at runtime via `api.tex(song.tex)`.
import type { Instrument } from "../../shared/types";

export interface Song {
  id: string;
  titleEn: string;
  titleZh: string;
  instrument: Instrument;
  tex: string;
}

// alphaTex note syntax used below: `fret.string.duration`
//   - string 1 = high E, string 6 = low E
//   - duration 1=whole 2=half 4=quarter 8=eighth 16=sixteenth
//   - chords are grouped in parentheses: (fret.string fret.string ...).duration
//   - `|` is a bar line; `\` lines configure metadata.

// 1) Acoustic chord-strum progression C - G - Am - F (I–V–vi–IV in C).
const acousticProgression: Song = {
  id: "acoustic-cgamf",
  titleEn: "Campfire Progression (C-G-Am-F)",
  titleZh: "篝火和弦进行 (C-G-Am-F)",
  instrument: "acoustic",
  tex: `\\title "Campfire Progression"
\\subtitle "C - G - Am - F"
\\tempo 90
\\instrument 25
.
\\ts 4 4
(0.5 1.4 0.3 2.2 3.1).4 (0.5 1.4 0.3 2.2 3.1).8 (0.5 1.4 0.3 2.2 3.1).8 (0.5 1.4 0.3 2.2 3.1).4 (0.5 1.4 0.3 2.2 3.1).4 |
(3.6 2.5 0.4 0.3 3.2 3.1).4 (3.6 2.5 0.4 0.3 3.2 3.1).8 (3.6 2.5 0.4 0.3 3.2 3.1).8 (3.6 2.5 0.4 0.3 3.2 3.1).4 (3.6 2.5 0.4 0.3 3.2 3.1).4 |
(0.5 2.4 2.3 1.2 0.1).4 (0.5 2.4 2.3 1.2 0.1).8 (0.5 2.4 2.3 1.2 0.1).8 (0.5 2.4 2.3 1.2 0.1).4 (0.5 2.4 2.3 1.2 0.1).4 |
(1.1 1.2 2.3 3.4 3.5 1.6).4 (1.1 1.2 2.3 3.4 3.5 1.6).8 (1.1 1.2 2.3 3.4 3.5 1.6).8 (1.1 1.2 2.3 3.4 3.5 1.6).4 (1.1 1.2 2.3 3.4 3.5 1.6).4 |`,
};

// 2) Electric palm-muted power-chord riff (E5 / G5 / A5).
const electricRiff: Song = {
  id: "electric-power",
  titleEn: "Garage Power Riff (E5-G5-A5)",
  titleZh: "车库强力和弦 (E5-G5-A5)",
  instrument: "electric",
  tex: `\\title "Garage Power Riff"
\\subtitle "E5 - G5 - A5"
\\tempo 120
\\instrument 30
.
\\ts 4 4
(0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6{pm} 2.5{pm} 2.4{pm}).8 (3.6{pm} 5.5{pm} 5.4{pm}).8 (3.6{pm} 5.5{pm} 5.4{pm}).8 (5.6{pm} 7.5{pm} 7.4{pm}).8 (5.6{pm} 7.5{pm} 7.4{pm}).8 |
(0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6{pm} 2.5{pm} 2.4{pm}).8 (3.6{pm} 5.5{pm} 5.4{pm}).8 (3.6{pm} 5.5{pm} 5.4{pm}).8 (5.6{pm} 7.5{pm} 7.4{pm}).8 (5.6{pm} 7.5{pm} 7.4{pm}).8 |
(5.6 7.5 7.4).4 (5.6{pm} 7.5{pm} 7.4{pm}).8 (5.6{pm} 7.5{pm} 7.4{pm}).8 (3.6 5.5 5.4).4 (0.6 2.5 2.4).4 |
(0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6{pm} 2.5{pm} 2.4{pm}).8 (0.6 2.5 2.4).2 |`,
};

// 3) Chromatic SPIDER exercise — frets 1-2-3-4 across all strings (爬格子).
const spiderExercise: Song = {
  id: "spider-1234",
  titleEn: "Spider Exercise (1-2-3-4)",
  titleZh: "爬格子练习 (1-2-3-4)",
  instrument: "electric",
  tex: `\\title "Spider Exercise"
\\subtitle "Chromatic 1-2-3-4 finger independence"
\\tempo 80
\\instrument 27
.
\\ts 4 4
1.6.8 2.6.8 3.6.8 4.6.8 1.5.8 2.5.8 3.5.8 4.5.8 |
1.4.8 2.4.8 3.4.8 4.4.8 1.3.8 2.3.8 3.3.8 4.3.8 |
1.2.8 2.2.8 3.2.8 4.2.8 1.1.8 2.1.8 3.1.8 4.1.8 |
4.1.8 3.1.8 2.1.8 1.1.8 4.2.8 3.2.8 2.2.8 1.2.8 |
4.3.8 3.3.8 2.3.8 1.3.8 4.4.8 3.4.8 2.4.8 1.4.8 |
4.5.8 3.5.8 2.5.8 1.5.8 4.6.8 3.6.8 2.6.8 1.6.8 |`,
};

// 4) Public-domain melody — "Ode to Joy" (Beethoven, 1824; PD).
const odeToJoy: Song = {
  id: "ode-to-joy",
  titleEn: "Ode to Joy",
  titleZh: "欢乐颂",
  instrument: "acoustic",
  tex: `\\title "Ode to Joy"
\\subtitle "Beethoven — Public Domain"
\\tempo 100
\\instrument 25
.
\\ts 4 4
0.2.4 0.2.4 1.2.4 3.2.4 | 3.2.4 1.2.4 0.2.4 0.3.4 |
2.3.4 2.3.4 0.3.4 0.2.4 | 0.2.4 2.3.4{d} 2.3.8 2.3.2 |
0.2.4 0.2.4 1.2.4 3.2.4 | 3.2.4 1.2.4 0.2.4 0.3.4 |
2.3.4 2.3.4 0.3.4 0.2.4 | 2.3.4 0.2.4{d} 0.2.8 0.2.2 |`,
};

export const SONGS: Song[] = [
  acousticProgression,
  electricRiff,
  spiderExercise,
  odeToJoy,
];
