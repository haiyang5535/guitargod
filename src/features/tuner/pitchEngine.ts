// Mic-based single-note pitch engine for the Tuner.
// Web Audio getUserMedia -> AnalyserNode -> pitchy PitchDetector.
// Runs in Tauri's WKWebView and in a plain browser via `pnpm dev`.
import { PitchDetector } from "pitchy";

/** A single confident pitch reading. */
export interface PitchReading {
  /** Detected fundamental frequency in Hz. */
  freq: number;
  /** Detector confidence, 0..1. */
  clarity: number;
  /** Nearest equal-temperament note name (no octave), e.g. "A", "C#". */
  noteName: string;
  /** Octave number of the nearest note (scientific pitch notation). */
  octave: number;
  /** Cents deviation from the nearest note, -50..+50 (sharp positive). */
  cents: number;
  /** MIDI note number of the nearest note. */
  midi: number;
}

/** Why the engine could not start / had to stop. */
export type PitchEngineError =
  | "permission-denied"
  | "no-device"
  | "unsupported"
  | "unknown";

export interface PitchEngineCallbacks {
  /** Called per animation frame with a reading, or null when no confident pitch. */
  onPitch(reading: PitchReading | null): void;
  /** Called once if start() fails or the stream is lost. */
  onError?(error: PitchEngineError): void;
}

const A4_HZ = 440;
const A4_MIDI = 69;
const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

// Accept clearly-confident pitches only. Guitar fundamentals sit ~70-400 Hz for
// open strings; allow up to ~1200 Hz so fretted notes still register.
const MIN_CLARITY = 0.9;
const MIN_FREQ = 65;
const MAX_FREQ = 1300;

/** Convert a frequency to its nearest equal-temperament note + cents (A4=440). */
export function freqToNote(freq: number): {
  noteName: string;
  octave: number;
  cents: number;
  midi: number;
} {
  // Real-valued MIDI number, then round to the nearest semitone.
  const midiFloat = A4_MIDI + 12 * Math.log2(freq / A4_HZ);
  const midi = Math.round(midiFloat);
  // Target frequency of that nearest note, and cents away from it.
  const targetFreq = A4_HZ * Math.pow(2, (midi - A4_MIDI) / 12);
  const cents = 1200 * Math.log2(freq / targetFreq);
  const noteName = NOTE_NAMES[((midi % 12) + 12) % 12];
  // MIDI 12 = C0 in scientific pitch notation.
  const octave = Math.floor(midi / 12) - 1;
  return { noteName, octave, cents, midi };
}

/** Map a DOMException / error from getUserMedia to our error union. */
function classifyMicError(err: unknown): PitchEngineError {
  if (typeof DOMException !== "undefined" && err instanceof DOMException) {
    switch (err.name) {
      case "NotAllowedError":
      case "SecurityError":
        return "permission-denied";
      case "NotFoundError":
      case "OverconstrainedError":
        return "no-device";
      case "NotSupportedError":
        return "unsupported";
      default:
        return "unknown";
    }
  }
  return "unknown";
}

/**
 * Single-note chromatic pitch engine. One instance per page; call start()/stop().
 * Safe to call stop() multiple times; safe to restart after stop().
 */
export class PitchEngine {
  private stream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private detector: PitchDetector<Float32Array> | null = null;
  private buffer: Float32Array | null = null;
  private rafId: number | null = null;
  private running = false;

  constructor(private callbacks: PitchEngineCallbacks) {}

  get isRunning(): boolean {
    return this.running;
  }

  /** Request the mic and begin the analysis loop. Resolves once running. */
  async start(): Promise<void> {
    if (this.running) return;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== "function"
    ) {
      this.callbacks.onError?.("unsupported");
      return;
    }

    const Ctx: typeof AudioContext | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) {
      this.callbacks.onError?.("unsupported");
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });
    } catch (err) {
      this.callbacks.onError?.(classifyMicError(err));
      return;
    }

    // A late stop() while awaiting permission — tear the stream down again.
    if (!stream.active) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    try {
      const audioCtx = new Ctx();
      // Autoplay policies may leave the context suspended.
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 4096;
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const detector = PitchDetector.forFloat32Array(analyser.fftSize);
      const buffer = new Float32Array(analyser.fftSize);

      this.stream = stream;
      this.audioCtx = audioCtx;
      this.analyser = analyser;
      this.source = source;
      this.detector = detector;
      this.buffer = buffer;
      this.running = true;

      // Surface a lost mic (e.g. unplugged) as an error.
      stream.getAudioTracks().forEach((track) => {
        track.addEventListener("ended", () => {
          if (this.running) {
            this.callbacks.onError?.("no-device");
            this.stop();
          }
        });
      });

      this.loop();
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      this.callbacks.onError?.("unknown");
      this.cleanup();
    }
  }

  private loop = (): void => {
    if (!this.running || !this.analyser || !this.detector || !this.buffer) {
      return;
    }
    const sampleRate = this.audioCtx?.sampleRate ?? 44100;
    this.analyser.getFloatTimeDomainData(this.buffer);
    const [freq, clarity] = this.detector.findPitch(this.buffer, sampleRate);

    if (
      clarity >= MIN_CLARITY &&
      freq >= MIN_FREQ &&
      freq <= MAX_FREQ &&
      Number.isFinite(freq)
    ) {
      const { noteName, octave, cents, midi } = freqToNote(freq);
      this.callbacks.onPitch({ freq, clarity, noteName, octave, cents, midi });
    } else {
      this.callbacks.onPitch(null);
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  /** Stop analysis and release the mic + audio graph. Idempotent. */
  stop(): void {
    this.running = false;
    this.cleanup();
  }

  private cleanup(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.source) {
      try {
        this.source.disconnect();
      } catch {
        /* already disconnected */
      }
      this.source = null;
    }
    this.analyser = null;
    this.detector = null;
    this.buffer = null;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.audioCtx) {
      const ctx = this.audioCtx;
      this.audioCtx = null;
      if (ctx.state !== "closed") {
        void ctx.close().catch(() => {
          /* ignore */
        });
      }
    }
  }
}
