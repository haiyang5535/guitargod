// Guitar tuning presets, low string -> high string.
// Frequencies are derived from scientific-pitch note names via A=440 equal
// temperament, so they stay perfectly consistent with the tuner's note math.
import { freqToNote } from "./pitchEngine";

export interface TuningString {
  /** Display label, e.g. "E2", "D#3" (sharps; "Eb" tunings shown as "D#"). */
  label: string;
  /** Target frequency in Hz (A=440 equal temperament). */
  freq: number;
}

export interface TuningPreset {
  id: TuningId;
  /** i18n key suffix under `tuner.tunings.*`. */
  nameKey: string;
  /** Six target strings, index 0 = lowest (6th) string. */
  strings: TuningString[];
}

export type TuningId =
  | "standard"
  | "dropD"
  | "dadgad"
  | "openG"
  | "halfStepDown";

const NOTE_OFFSETS: Record<string, number> = {
  C: 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  F: 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11,
};

const A4_HZ = 440;
const A4_MIDI = 69;

/** Parse a scientific-pitch note name (e.g. "Eb2", "F#3") into a TuningString. */
function note(name: string): TuningString {
  const match = /^([A-G][#b]?)(-?\d+)$/.exec(name);
  if (!match) {
    throw new Error(`Invalid note name: ${name}`);
  }
  const [, pitch, octaveStr] = match;
  const octave = Number(octaveStr);
  // MIDI 12 = C0, so C in octave N is 12 * (N + 1).
  const midi = 12 * (octave + 1) + NOTE_OFFSETS[pitch];
  const freq = A4_HZ * Math.pow(2, (midi - A4_MIDI) / 12);
  // Re-derive the label so flats render as their sharp equivalent, matching
  // what the live detector reports (it only ever names sharps).
  const canonical = freqToNote(freq);
  return { label: `${canonical.noteName}${canonical.octave}`, freq };
}

/** The five tuning presets from RESEARCH.md. */
export const TUNINGS: TuningPreset[] = [
  {
    id: "standard",
    nameKey: "standard",
    strings: ["E2", "A2", "D3", "G3", "B3", "E4"].map(note),
  },
  {
    id: "dropD",
    nameKey: "dropD",
    strings: ["D2", "A2", "D3", "G3", "B3", "E4"].map(note),
  },
  {
    id: "dadgad",
    nameKey: "dadgad",
    strings: ["D2", "A2", "D3", "G3", "A3", "D4"].map(note),
  },
  {
    id: "openG",
    nameKey: "openG",
    strings: ["D2", "G2", "D3", "G3", "B3", "D4"].map(note),
  },
  {
    id: "halfStepDown",
    nameKey: "halfStepDown",
    strings: ["Eb2", "Ab2", "Db3", "Gb3", "Bb3", "Eb4"].map(note),
  },
];

export const DEFAULT_TUNING_ID: TuningId = "standard";

export function getTuning(id: TuningId): TuningPreset {
  return TUNINGS.find((t) => t.id === id) ?? TUNINGS[0];
}

/**
 * Find the target string in `preset` closest to `freq` (by cents distance),
 * returning its index and the cents deviation (sharp positive).
 */
export function nearestString(
  preset: TuningPreset,
  freq: number,
): { index: number; cents: number } {
  let bestIndex = 0;
  let bestCents = Infinity;
  preset.strings.forEach((s, i) => {
    const cents = 1200 * Math.log2(freq / s.freq);
    if (Math.abs(cents) < Math.abs(bestCents)) {
      bestCents = cents;
      bestIndex = i;
    }
  });
  return { index: bestIndex, cents: bestCents };
}
