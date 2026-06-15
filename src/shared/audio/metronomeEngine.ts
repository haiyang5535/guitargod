// Shared metronome engine. Foundation owns this file.
// Uses ONE AudioContext + a lookahead scheduler (the standard Chris Wilson
// "A Tale of Two Clocks" pattern): a setTimeout loop only decides WHICH beats to
// schedule; the actual click timing is sample-accurate via audioCtx.currentTime.
// setInterval is NEVER used for the click timing itself.

export interface MetronomeStartOpts {
  bpm: number;
  beatsPerBar: number;
  /** Notes per beat: 1 = quarter, 2 = eighth, 3 = triplet, 4 = sixteenth. */
  subdivision: number;
  accentFirst: boolean;
  /** Fired (UI-synced) when a beat is audible. beatIndexInBar is 0-based. */
  onBeat?: (beatIndexInBar: number, isAccent: boolean) => void;
}

interface ScheduledNote {
  time: number;
  beatIndexInBar: number;
  isAccent: boolean;
}

const LOOKAHEAD_MS = 25; // how often the scheduler wakes up
const SCHEDULE_AHEAD_S = 0.1; // how far ahead (sec) we schedule audio

export class MetronomeEngine {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  private bpm = 90;
  private beatsPerBar = 4;
  private subdivision = 1;
  private accentFirst = true;
  private onBeat?: MetronomeStartOpts["onBeat"];

  private nextNoteTime = 0; // audioCtx time of the next note to schedule
  private noteIndexInBar = 0; // 0-based index of current subdivided note within the bar
  private isRunning = false;

  // Notes whose UI callback still needs to fire, held until currentTime catches up.
  private uiQueue: ScheduledNote[] = [];

  get running(): boolean {
    return this.isRunning;
  }

  start(opts: MetronomeStartOpts): void {
    // Robust to repeated start() calls: tear down any prior run first.
    this.stop();

    this.bpm = clampBpm(opts.bpm);
    this.beatsPerBar = Math.max(1, Math.floor(opts.beatsPerBar));
    this.subdivision = Math.max(1, Math.floor(opts.subdivision));
    this.accentFirst = opts.accentFirst;
    this.onBeat = opts.onBeat;

    const ctx = this.ensureContext();
    void ctx.resume();

    this.noteIndexInBar = 0;
    this.uiQueue = [];
    // Small offset so the very first click isn't scheduled in the past.
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.isRunning = true;

    this.scheduler();
  }

  setBpm(bpm: number): void {
    this.bpm = clampBpm(bpm);
    // Next scheduled note picks up the new interval automatically.
  }

  stop(): void {
    this.isRunning = false;
    if (this.timer != null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.uiQueue = [];
    this.onBeat = undefined;
  }

  /** Release the AudioContext entirely (e.g. on app teardown). */
  dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === "closed") {
      const Ctor: typeof AudioContext =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new Ctor();
    }
    return this.ctx;
  }

  /** Seconds per subdivided note at the current bpm/subdivision. */
  private noteInterval(): number {
    return 60.0 / this.bpm / this.subdivision;
  }

  private advanceNote(): void {
    this.nextNoteTime += this.noteInterval();
    const notesPerBar = this.beatsPerBar * this.subdivision;
    this.noteIndexInBar = (this.noteIndexInBar + 1) % notesPerBar;
  }

  private scheduleNote(noteIndexInBar: number, time: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const isDownbeat = noteIndexInBar === 0;
    // A "main" beat falls on every `subdivision`-th note; others are off-beats.
    const isMainBeat = noteIndexInBar % this.subdivision === 0;
    const isAccent = this.accentFirst && isDownbeat;

    // Click voice: short oscillator + gain envelope.
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    let freq: number;
    let peak: number;
    if (isAccent) {
      freq = 1500;
      peak = 0.9;
    } else if (isMainBeat) {
      freq = 1000;
      peak = 0.6;
    } else {
      freq = 800;
      peak = 0.35;
    }

    osc.type = "square";
    osc.frequency.setValueAtTime(freq, time);

    const dur = 0.04;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(peak, time + 0.001);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.02);

    if (this.onBeat) {
      // Queue UI notification on every subdivided note; beat index is reported in
      // subdivided units so callers can resolve both main beats and off-beats.
      this.uiQueue.push({ time, beatIndexInBar: noteIndexInBar, isAccent });
    }
  }

  private scheduler = (): void => {
    const ctx = this.ctx;
    if (!ctx || !this.isRunning) return;

    while (this.nextNoteTime < ctx.currentTime + SCHEDULE_AHEAD_S) {
      this.scheduleNote(this.noteIndexInBar, this.nextNoteTime);
      this.advanceNote();
    }

    this.drainUiQueue(ctx.currentTime);

    this.timer = setTimeout(this.scheduler, LOOKAHEAD_MS);
  };

  /** Fire onBeat callbacks once their audio time has (about) arrived. */
  private drainUiQueue(currentTime: number): void {
    if (!this.onBeat) {
      this.uiQueue = [];
      return;
    }
    while (this.uiQueue.length && this.uiQueue[0].time <= currentTime) {
      const note = this.uiQueue.shift()!;
      this.onBeat(note.beatIndexInBar, note.isAccent);
    }
  }
}

function clampBpm(bpm: number): number {
  if (!Number.isFinite(bpm)) return 90;
  return Math.min(240, Math.max(40, Math.round(bpm)));
}

export default MetronomeEngine;
