// Metronome page — owned by the Metronome team.
// Uses the shared MetronomeEngine (audio-clock scheduler) for sample-accurate timing.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MetronomeEngine } from "../../shared/audio/metronomeEngine";
import { useStore } from "../../shared/store";
import { useT } from "../../shared/i18n";
import { Panel, Slider, Segmented, Button, IconButton } from "../../shared/ui";
import "./strings";

const BPM_MIN = 40;
const BPM_MAX = 240;

type BeatsPerBar = 2 | 3 | 4 | 6;
type Subdivision = 1 | 2 | 3 | 4;

const TAP_RESET_MS = 2000; // reset the tap buffer after this idle gap
const TAP_WINDOW = 5; // keep at most this many recent taps (≈4 intervals)

function clampBpm(n: number): number {
  if (!Number.isFinite(n)) return 90;
  return Math.min(BPM_MAX, Math.max(BPM_MIN, Math.round(n)));
}

export default function MetronomePage() {
  const { t } = useT();

  // ---- Store sync (initialize controls FROM the store) ------------------
  const metro = useStore((s) => s.metronome);
  const setMetronome = useStore((s) => s.setMetronome);

  const [bpm, setBpm] = useState<number>(() => clampBpm(metro.bpm));
  const [beatsPerBar, setBeatsPerBar] = useState<BeatsPerBar>(
    () => (metro.beatsPerBar as BeatsPerBar) ?? 4,
  );
  const [subdivision, setSubdivision] = useState<Subdivision>(
    () => (metro.subdivision as Subdivision) ?? 1,
  );
  const [accentFirst, setAccentFirst] = useState<boolean>(
    () => metro.accentFirst ?? true,
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Local typed-text buffer for the numeric input so partial edits don't fight state.
  const [bpmText, setBpmText] = useState<string>(String(clampBpm(metro.bpm)));

  // Current beat (main-beat granularity, 0-based) and a transient subdivision tick.
  const [currentBeat, setCurrentBeat] = useState<number>(-1);
  const [subTick, setSubTick] = useState<number>(0);

  // ---- Engine (construct ONCE, ref-held) --------------------------------
  const engineRef = useRef<MetronomeEngine | null>(null);
  if (engineRef.current === null) {
    engineRef.current = new MetronomeEngine();
  }

  // onBeat fires per subdivided note; map to the main-beat dot row.
  const handleBeat = useCallback(
    (beatIndexInBar: number, _isAccent: boolean) => {
      // beatIndexInBar is in subdivided units; a main beat lands every `subdivision` notes.
      const mainBeat = Math.floor(beatIndexInBar / subdivision);
      const isMainBeat = beatIndexInBar % subdivision === 0;
      if (isMainBeat) setCurrentBeat(mainBeat);
      // Pulse a subdivision tick counter so the indicator can flash on every note.
      setSubTick((n) => n + 1);
    },
    [subdivision],
  );
  const handleBeatRef = useRef(handleBeat);
  handleBeatRef.current = handleBeat;

  const startEngine = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.start({
      bpm,
      beatsPerBar,
      subdivision,
      accentFirst,
      onBeat: (b, a) => handleBeatRef.current(b, a),
    });
    setIsRunning(true);
    setCurrentBeat(-1);
  }, [bpm, beatsPerBar, subdivision, accentFirst]);

  const stopEngine = useCallback(() => {
    engineRef.current?.stop();
    setIsRunning(false);
    setCurrentBeat(-1);
  }, []);

  const toggleRunning = useCallback(() => {
    if (isRunning) stopEngine();
    else startEngine();
  }, [isRunning, startEngine, stopEngine]);

  // Live-update BPM without restarting the engine.
  useEffect(() => {
    engineRef.current?.setBpm(bpm);
  }, [bpm]);

  // Restart the engine when structural options change while running
  // (beatsPerBar / subdivision / accentFirst can't be live-patched).
  useEffect(() => {
    if (isRunning) {
      engineRef.current?.start({
        bpm,
        beatsPerBar,
        subdivision,
        accentFirst,
        onBeat: (b, a) => handleBeatRef.current(b, a),
      });
      setCurrentBeat(-1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beatsPerBar, subdivision, accentFirst]);

  // Tear down on unmount.
  useEffect(() => {
    return () => {
      engineRef.current?.stop();
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  // ---- Sync settings to the store for other features --------------------
  useEffect(() => {
    setMetronome({
      bpm,
      beatsPerBar,
      subdivision,
      accentFirst,
      isRunning,
    });
  }, [bpm, beatsPerBar, subdivision, accentFirst, isRunning, setMetronome]);

  // ---- BPM controls -----------------------------------------------------
  const applyBpm = useCallback((next: number) => {
    const clamped = clampBpm(next);
    setBpm(clamped);
    setBpmText(String(clamped));
  }, []);

  const nudge = useCallback(
    (delta: number) => applyBpm(bpm + delta),
    [bpm, applyBpm],
  );

  const onBpmTextChange = useCallback((raw: string) => {
    setBpmText(raw);
    const parsed = Number(raw);
    if (raw.trim() !== "" && Number.isFinite(parsed)) {
      setBpm(clampBpm(parsed));
    }
  }, []);

  const onBpmTextBlur = useCallback(() => {
    applyBpm(Number(bpmText));
  }, [bpmText, applyBpm]);

  // ---- Tap tempo --------------------------------------------------------
  const tapTimesRef = useRef<number[]>([]);
  const [tapActive, setTapActive] = useState(false);

  const tap = useCallback(() => {
    const now = performance.now();
    const taps = tapTimesRef.current;
    const last = taps[taps.length - 1];
    if (last != null && now - last > TAP_RESET_MS) {
      // Idle too long — start a fresh measurement.
      taps.length = 0;
    }
    taps.push(now);
    if (taps.length > TAP_WINDOW) taps.shift();

    if (taps.length >= 2) {
      // Rolling average of the most recent intervals.
      let sum = 0;
      for (let i = 1; i < taps.length; i++) sum += taps[i] - taps[i - 1];
      const avgMs = sum / (taps.length - 1);
      if (avgMs > 0) applyBpm(60000 / avgMs);
    }
    setTapActive(true);
  }, [applyBpm]);

  // Clear the "active" tap hint after the idle window.
  useEffect(() => {
    if (!tapActive) return;
    const id = window.setTimeout(() => {
      tapTimesRef.current.length = 0;
      setTapActive(false);
    }, TAP_RESET_MS);
    return () => window.clearTimeout(id);
  }, [tapActive, subTick]);

  // ---- Options for Segmented controls -----------------------------------
  const timeSigOptions = useMemo(
    () =>
      ([2, 3, 4, 6] as const).map((v) => ({
        value: String(v),
        label: `${v}/4`,
      })),
    [],
  );
  const subdivisionOptions = useMemo(
    () => [
      { value: "1", label: t("metronome.sub1") },
      { value: "2", label: t("metronome.sub2") },
      { value: "3", label: t("metronome.sub3") },
      { value: "4", label: t("metronome.sub4") },
    ],
    [t],
  );

  const dots = useMemo(
    () => Array.from({ length: beatsPerBar }, (_, i) => i),
    [beatsPerBar],
  );

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-2">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold">{t("metronome.title")}</h1>
        <p className="text-muted">{t("metronome.subtitle")}</p>
      </div>

      {/* BPM display + beat indicator */}
      <Panel className="flex flex-col items-center gap-6 p-8">
        <div className="flex flex-col items-center">
          <div
            className={[
              "text-[6rem] font-bold leading-none tabular-nums transition-colors",
              isRunning ? "text-accent" : "text-text",
            ].join(" ")}
          >
            {bpm}
          </div>
          <div className="mt-1 text-sm uppercase tracking-widest text-muted">
            {t("metronome.bpm")}
            {" · "}
            {isRunning ? t("metronome.running") : t("metronome.stopped")}
          </div>
        </div>

        {/* Visual beat indicator: one dot per beat in the bar. */}
        <div className="flex items-center gap-4" aria-hidden="true">
          {dots.map((i) => {
            const active = isRunning && i === currentBeat;
            const isAccentDot = accentFirst && i === 0;
            return (
              <span
                key={i}
                className={[
                  "h-6 w-6 rounded-full border transition-all duration-75",
                  active
                    ? isAccentDot
                      ? "scale-125 border-accent bg-accent shadow-[0_0_16px_2px_var(--color-accent)]"
                      : "scale-110 border-accent bg-accent"
                    : isAccentDot
                      ? "border-accent/70 bg-transparent"
                      : "border-border bg-transparent",
                ].join(" ")}
              />
            );
          })}
        </div>

        {/* Subdivision ticks (only meaningful when subdividing). */}
        {subdivision > 1 && (
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: subdivision }, (_, i) => (
              <span
                key={i}
                className={[
                  "h-1.5 w-1.5 rounded-full transition-opacity duration-75",
                  isRunning && subTick % subdivision === i
                    ? "bg-accent opacity-100"
                    : "bg-muted opacity-30",
                ].join(" ")}
              />
            ))}
          </div>
        )}

        {/* Start / Stop */}
        <Button
          size="lg"
          variant={isRunning ? "danger" : "primary"}
          className="w-40"
          onClick={toggleRunning}
        >
          {isRunning ? t("metronome.stop") : t("metronome.start")}
        </Button>
      </Panel>

      {/* Tempo controls */}
      <Panel className="flex flex-col gap-4 p-6">
        <div className="flex items-end gap-3">
          <IconButton
            label={t("metronome.decrease")}
            onClick={() => nudge(-1)}
            disabled={bpm <= BPM_MIN}
          >
            −
          </IconButton>

          <div className="flex-1">
            <Slider
              label={t("metronome.tempo")}
              valueLabel={`${bpm} ${t("metronome.bpm")}`}
              min={BPM_MIN}
              max={BPM_MAX}
              value={bpm}
              onChange={(e) => applyBpm(Number(e.target.value))}
            />
          </div>

          <IconButton
            label={t("metronome.increase")}
            onClick={() => nudge(1)}
            disabled={bpm >= BPM_MAX}
          >
            +
          </IconButton>

          <input
            type="number"
            inputMode="numeric"
            min={BPM_MIN}
            max={BPM_MAX}
            value={bpmText}
            onChange={(e) => onBpmTextChange(e.target.value)}
            onBlur={onBpmTextBlur}
            aria-label={t("metronome.bpm")}
            className="h-10 w-20 rounded-lg border border-border bg-panel-2 px-3 text-center text-sm tabular-nums text-text outline-none focus:border-accent"
          />
        </div>

        {/* Tap tempo */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={tap} className="min-w-32">
            {t("metronome.tapTempo")}
          </Button>
          {tapActive && (
            <span className="text-sm text-muted">{t("metronome.tapHint")}</span>
          )}
        </div>
      </Panel>

      {/* Signature / subdivision / accent */}
      <Panel className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted">
            {t("metronome.timeSignature")}
          </span>
          <Segmented
            ariaLabel={t("metronome.timeSignature")}
            options={timeSigOptions}
            value={String(beatsPerBar)}
            onChange={(v) => setBeatsPerBar(Number(v) as BeatsPerBar)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted">
            {t("metronome.subdivision")}
          </span>
          <Segmented
            ariaLabel={t("metronome.subdivision")}
            options={subdivisionOptions}
            value={String(subdivision)}
            onChange={(v) => setSubdivision(Number(v) as Subdivision)}
          />
        </div>

        <label className="flex cursor-pointer items-center gap-3 select-none">
          <input
            type="checkbox"
            checked={accentFirst}
            onChange={(e) => setAccentFirst(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          <span className="text-sm text-text">
            {t("metronome.accentFirst")}
          </span>
        </label>
      </Panel>
    </div>
  );
}
