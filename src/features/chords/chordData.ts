// Curated chord library for GuitarGod.
//
// svguitar string numbering (the shape we render into):
//   string 1 = high e (rightmost),  string 6 = low E (leftmost).
// Fingers are [stringNumber, fret, optionalText]; fret 0 = open string.
// Muted strings are listed in `mutedStrings` and rendered as an "x" by the
// diagram component (svguitar represents this as a finger with fret = 'x').
//
// `notes` are derived once at module load via tonal (Chord.get(name).notes) so the
// card can show e.g. "A · C · E" without hand-maintaining note spellings.
import { Chord as TonalChord } from "tonal";

export type ChordType = "open" | "barre" | "power" | "7th";

/** One finger placement: [svguitar string number, fret, optional label]. */
export type FingerEntry = [number, number, string?];

export interface BarreEntry {
  fromString: number;
  toString: number;
  fret: number;
}

export interface ChordEntry {
  /** Display + search name, also fed to tonal for note derivation. */
  name: string;
  type: ChordType;
  forAcoustic: boolean;
  forElectric: boolean;
  fingers: FingerEntry[];
  barres?: BarreEntry[];
  /** Starting fret for the diagram (svguitar `position`, defaults to 1). */
  position?: number;
  /** Strings rendered muted (x). svguitar string numbers. */
  mutedStrings?: number[];
}

/**
 * Note name to feed tonal. Defaults to `name`, but power chords ("E5") and a few
 * symbols resolve more reliably with an explicit override.
 */
const TONAL_NAME: Record<string, string> = {
  Bb: "Bb major",
  "F (barre)": "F major",
};

/** Derive a short note list ("A · C · E") for a chord entry, via tonal. */
export function chordNotes(entry: ChordEntry): string[] {
  const query = TONAL_NAME[entry.name] ?? entry.name;
  const notes = TonalChord.get(query).notes;
  return notes;
}

// Raw curated voicings. Standard tuning, common beginner/intermediate shapes.
const CHORDS: ChordEntry[] = [
  // ---- Open chords ----
  {
    name: "C",
    type: "open",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [2, 1, "1"],
      [4, 2, "2"],
      [5, 3, "3"],
    ],
    mutedStrings: [6],
  },
  {
    name: "A",
    type: "open",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [2, 2, "3"],
      [3, 2, "2"],
      [4, 2, "1"],
    ],
    mutedStrings: [6],
  },
  {
    name: "G",
    type: "open",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [1, 3, "4"],
      [5, 2, "1"],
      [6, 3, "2"],
    ],
  },
  {
    name: "E",
    type: "open",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [3, 1, "1"],
      [4, 2, "3"],
      [5, 2, "2"],
    ],
  },
  {
    name: "D",
    type: "open",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [1, 2, "2"],
      [2, 3, "3"],
      [3, 2, "1"],
    ],
    mutedStrings: [5, 6],
  },
  {
    name: "Am",
    type: "open",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [2, 1, "1"],
      [3, 2, "3"],
      [4, 2, "2"],
    ],
    mutedStrings: [6],
  },
  {
    name: "Em",
    type: "open",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [4, 2, "2"],
      [5, 2, "1"],
    ],
  },
  {
    name: "Dm",
    type: "open",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [1, 1, "1"],
      [2, 3, "3"],
      [3, 2, "2"],
    ],
    mutedStrings: [5, 6],
  },
  {
    name: "F",
    type: "open",
    forAcoustic: true,
    forElectric: true,
    // "Easy F" / Fmaj7-adjacent four-string voicing used by many beginners,
    // here the standard F major with a mini-barre on strings 1-2.
    fingers: [
      [1, 1, "1"],
      [2, 1, "1"],
      [3, 2, "2"],
      [4, 3, "4"],
      [5, 3, "3"],
    ],
    barres: [{ fromString: 1, toString: 2, fret: 1 }],
    mutedStrings: [6],
  },

  // ---- Barre chords ----
  {
    name: "F (barre)",
    type: "barre",
    forAcoustic: true,
    forElectric: true,
    // Full E-shape barre at fret 1.
    fingers: [
      [3, 2, "2"],
      [4, 3, "4"],
      [5, 3, "3"],
    ],
    barres: [{ fromString: 1, toString: 6, fret: 1 }],
  },
  {
    name: "Bm",
    type: "barre",
    forAcoustic: true,
    forElectric: true,
    // A-shape barre at fret 2.
    fingers: [
      [2, 3, "3"],
      [3, 4, "4"],
      [4, 4, "2"],
    ],
    barres: [{ fromString: 1, toString: 5, fret: 2 }],
    mutedStrings: [6],
  },
  {
    name: "Bb",
    type: "barre",
    forAcoustic: true,
    forElectric: true,
    // A-shape major barre at fret 1.
    fingers: [
      [2, 3, "3"],
      [3, 3, "4"],
      [4, 3, "2"],
    ],
    barres: [{ fromString: 1, toString: 5, fret: 1 }],
    mutedStrings: [6],
  },

  // ---- Power chords ----
  {
    name: "E5",
    type: "power",
    forAcoustic: false,
    forElectric: true,
    fingers: [
      [5, 2, "1"],
      [4, 2, "3"],
    ],
    mutedStrings: [1, 2, 3],
  },
  {
    name: "A5",
    type: "power",
    forAcoustic: false,
    forElectric: true,
    fingers: [
      [4, 2, "1"],
      [3, 2, "3"],
    ],
    mutedStrings: [1, 2, 6],
  },
  {
    name: "G5",
    type: "power",
    forAcoustic: false,
    forElectric: true,
    fingers: [
      [6, 3, "1"],
      [5, 5, "3"],
      [4, 5, "4"],
    ],
    mutedStrings: [1, 2, 3],
  },

  // ---- 7th chords ----
  {
    name: "G7",
    type: "7th",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [1, 1, "1"],
      [5, 2, "2"],
      [6, 3, "3"],
    ],
  },
  {
    name: "E7",
    type: "7th",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [3, 1, "1"],
      [5, 2, "2"],
    ],
  },
  {
    name: "A7",
    type: "7th",
    forAcoustic: true,
    forElectric: true,
    fingers: [
      [2, 2, "2"],
      [4, 2, "1"],
    ],
    mutedStrings: [6],
  },
];

export const chords: ChordEntry[] = CHORDS;

export const chordTypes: ChordType[] = ["open", "barre", "power", "7th"];
