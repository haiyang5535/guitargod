// Interactive 爬格子 / spider trainer. Owned by the Roadmap team.
//
// Drives the chromatic 1-2-3-4 finger-independence exercise with the SHARED
// MetronomeEngine. The engine is constructed once (useRef) and disposed on unmount.
// On every onBeat the highlight advances through the full ascending-then-descending
// run across all 6 strings. Best clean BPM is saved to the store via recordExerciseBpm
// and read back from progress.exerciseStats.spider.

import { useEffect, useMemo, useRef, useState } from "react";
import { MetronomeEngine } from "../../shared/audio/metronomeEngine";
import { useStore } from "../../shared/store";
import { useT } from "../../shared/i18n";
import { Button, Panel, Segmented, Slider, Stat } from "../../shared/ui";

// ---- Pattern definitions ---------------------------------------------------
// Each variant is a finger ORDER (1=index, 2=middle, 3=ring, 4=pinky). The fret
// played equals the finger number relative to a 4-fret window (fret = finger).
type Variant = "1-2-3-4" | "1-3-2-4" | "1-4-2-3" | "2-4-1-3";

const VARIANTS: Variant[] = ["1-2-3-4", "1-3-2-4", "1-4-2-3", "2-4-1-3"];

/** Finger sequence (also the fret offsets) for a variant. */
function fingerOrder(variant: Variant): number[] {
  return variant.split("-").map((n) => Number(n));
}

// Display strings low→high. String 6 = low E, string 1 = high E.
const STRING_LABELS = ["6 (E)", "5 (A)", "4 (D)", "3 (G)", "2 (B)", "1 (e)"];

interface Step {
  stringIdx: number; // 0..5 index into STRING_LABELS (low→high order)
  finger: number; // 1..4
  fret: number; // 1..4 (window-relative)
  ascending: boolean;
}

/**
 * Build the full step list: ascend strings low→high playing the finger order,
 * then descend strings high→low playing the reverse finger order (4-3-2-1 feel).
 */
function buildSteps(variant: Variant): Step[] {
  const order = fingerOrder(variant);
  const steps: Step[] = [];
  // Ascending: strings 6→1 (index 0→5), forward finger order.
  for (let s = 0; s < 6; s++) {
    for (const finger of order) {
      steps.push({ stringIdx: s, finger, fret: finger, ascending: true });
    }
  }
  // Descending: strings 1→6 (index 5→0), reversed finger order.
  const rev = [...order].reverse();
  for (let s = 5; s >= 0; s--) {
    for (const finger of rev) {
      steps.push({ stringIdx: s, finger, fret: finger, ascending: false });
    }
  }
  return steps;
}

const MIN_BPM = 40;
const MAX_BPM = 160;

export default function SpiderExercise() {
  const { t } = useT();
  const recordExerciseBpm = useStore((s) => s.recordExerciseBpm);
  const bestBpm = useStore((s) => s.progress.exerciseStats.spider?.bestBpm ?? 0);

  const [variant, setVariant] = useState<Variant>("1-2-3-4");
  const [bpm, setBpm] = useState(55);
  const [running, setRunning] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  const steps = useMemo(() => buildSteps(variant), [variant]);

  // Engine constructed ONCE, kept in a ref, disposed on unmount.
  const engineRef = useRef<MetronomeEngine | null>(null);
  if (engineRef.current === null) {
    engineRef.current = new MetronomeEngine();
  }

  // Index advances inside the onBeat callback; a ref avoids stale closures since
  // onBeat is bound once at start().
  const idxRef = useRef(0);
  const stepCountRef = useRef(steps.length);
  stepCountRef.current = steps.length;

  useEffect(() => {
    const engine = engineRef.current;
    return () => {
      engine?.dispose();
    };
  }, []);

  // Restarting the pattern (variant change) resets position; stop the click too.
  useEffect(() => {
    idxRef.current = 0;
    setStepIdx(0);
    if (running) {
      stopClick();
      setRunning(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  function startClick() {
    const engine = engineRef.current;
    if (!engine) return;
    idxRef.current = 0;
    setStepIdx(0);
    engine.start({
      bpm,
      beatsPerBar: 4,
      subdivision: 1,
      accentFirst: false,
      onBeat: () => {
        const next = (idxRef.current + 1) % stepCountRef.current;
        idxRef.current = next;
        setStepIdx(next);
      },
    });
    setRunning(true);
  }

  function stopClick() {
    engineRef.current?.stop();
  }

  function toggle() {
    if (running) {
      stopClick();
      setRunning(false);
    } else {
      startClick();
    }
  }

  function onBpm(next: number) {
    setBpm(next);
    if (running) engineRef.current?.setBpm(next);
  }

  function saveBest() {
    recordExerciseBpm("spider", bpm);
  }

  const cur = steps[stepIdx] ?? steps[0];
  const fingerLabel = [
    "",
    t("roadmap.fingerIndex"),
    t("roadmap.fingerMiddle"),
    t("roadmap.fingerRing"),
    t("roadmap.fingerPinky"),
  ][cur.finger];

  return (
    <Panel raised className="flex flex-col gap-4 p-4">
      <div>
        <h3 className="text-base font-semibold">{t("roadmap.spiderTitle")}</h3>
        <p className="mt-1 text-sm text-muted">{t("roadmap.spiderDesc")}</p>
      </div>

      {/* Fretboard highlight: 6 strings (rows) × 4-fret window (cols). */}
      <div className="grid grid-cols-[auto_repeat(4,1fr)] gap-1 text-sm">
        <div />
        {[1, 2, 3, 4].map((f) => (
          <div key={f} className="pb-1 text-center text-xs text-muted">
            {t("roadmap.fret")} {f}
          </div>
        ))}
        {STRING_LABELS.map((label, sIdx) => (
          <FretRow
            key={label}
            label={label}
            active={running || stepIdx > 0}
            isCurrentString={cur.stringIdx === sIdx}
            currentFret={cur.stringIdx === sIdx ? cur.fret : 0}
            currentFinger={cur.finger}
          />
        ))}
      </div>

      {/* Current step readout */}
      <div className="flex flex-wrap items-center gap-6">
        <Stat label={t("roadmap.string")} value={STRING_LABELS[cur.stringIdx]} />
        <Stat label={t("roadmap.fret")} value={cur.fret} accent />
        <Stat label={t("roadmap.finger")} value={fingerLabel} />
        <Stat
          label={t("roadmap.bestBpm")}
          value={bestBpm > 0 ? `${bestBpm} BPM` : t("roadmap.noBest")}
          accent
        />
        <span
          className="ml-auto rounded-full border border-border px-3 py-1 text-xs text-muted"
          aria-live="polite"
        >
          {cur.ascending ? t("roadmap.ascending") : t("roadmap.descending")}
        </span>
      </div>

      {/* Pattern variant selector */}
      <Segmented
        ariaLabel={t("roadmap.variant")}
        options={VARIANTS.map((v) => ({ value: v, label: v }))}
        value={variant}
        onChange={(v) => setVariant(v as Variant)}
      />

      {/* BPM + transport */}
      <Slider
        label={t("roadmap.bpm")}
        valueLabel={`${bpm} BPM`}
        value={bpm}
        min={MIN_BPM}
        max={MAX_BPM}
        onChange={(e) => onBpm(Number(e.currentTarget.value))}
      />

      <div className="flex items-center gap-3">
        <Button onClick={toggle} variant={running ? "danger" : "primary"}>
          {running ? t("roadmap.stop") : t("roadmap.start")}
        </Button>
        <Button variant="ghost" onClick={saveBest}>
          {t("roadmap.saveBest")}
        </Button>
      </div>
    </Panel>
  );
}

function FretRow({
  label,
  active,
  isCurrentString,
  currentFret,
  currentFinger,
}: {
  label: string;
  active: boolean;
  isCurrentString: boolean;
  currentFret: number;
  currentFinger: number;
}) {
  return (
    <>
      <div className="flex items-center pr-2 text-xs text-muted tabular-nums">
        {label}
      </div>
      {[1, 2, 3, 4].map((fret) => {
        const lit = active && isCurrentString && currentFret === fret;
        return (
          <div
            key={fret}
            className={
              "flex h-9 items-center justify-center rounded-md border text-sm font-semibold transition " +
              (lit
                ? "border-accent bg-accent text-bg"
                : "border-border bg-panel text-muted")
            }
          >
            {lit ? currentFinger : ""}
          </div>
        );
      })}
    </>
  );
}
