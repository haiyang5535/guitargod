// Mic-based single-note chromatic tuner.
import "./strings";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { clsx } from "clsx";
import { useT } from "../../shared/i18n";
import { Button, Panel, Segmented, Stat } from "../../shared/ui";
import {
  PitchEngine,
  type PitchEngineError,
  type PitchReading,
} from "./pitchEngine";
import {
  DEFAULT_TUNING_ID,
  getTuning,
  nearestString,
  TUNINGS,
  type TuningId,
} from "./tunings";

// Cents within this band count as "in tune" (RESEARCH.md: ±3¢).
const IN_TUNE_CENTS = 3;
// Gauge sweeps -50..+50 cents across a 180° arc.
const GAUGE_RANGE = 50;

export default function TunerPage() {
  const { t } = useT();
  const [tuningId, setTuningId] = useState<TuningId>(DEFAULT_TUNING_ID);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<PitchEngineError | null>(null);
  const [reading, setReading] = useState<PitchReading | null>(null);

  const engineRef = useRef<PitchEngine | null>(null);
  // Hold the last confident reading briefly so the UI does not flicker to empty
  // between note attacks; clear it after a short idle.
  const clearTimerRef = useRef<number | null>(null);

  const tuning = useMemo(() => getTuning(tuningId), [tuningId]);

  useEffect(() => {
    const engine = new PitchEngine({
      onPitch: (r) => {
        if (r) {
          if (clearTimerRef.current !== null) {
            window.clearTimeout(clearTimerRef.current);
            clearTimerRef.current = null;
          }
          setReading(r);
        } else if (clearTimerRef.current === null) {
          clearTimerRef.current = window.setTimeout(() => {
            setReading(null);
            clearTimerRef.current = null;
          }, 600);
        }
      },
      onError: (e) => {
        setError(e);
        setRunning(false);
        setReading(null);
      },
    });
    engineRef.current = engine;
    return () => {
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
      engine.stop();
      engineRef.current = null;
    };
  }, []);

  const handleStart = useCallback(async () => {
    setError(null);
    const engine = engineRef.current;
    if (!engine) return;
    setRunning(true);
    await engine.start();
    // start() reports failures via onError, which resets `running`.
    if (!engine.isRunning) {
      setRunning(false);
    }
  }, []);

  const handleStop = useCallback(() => {
    engineRef.current?.stop();
    setRunning(false);
    setReading(null);
    if (clearTimerRef.current !== null) {
      window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
  }, []);

  const cents = reading?.cents ?? 0;
  const inTune = reading != null && Math.abs(cents) <= IN_TUNE_CENTS;
  const match =
    reading != null ? nearestString(tuning, reading.freq) : null;

  const status: "idle" | "flat" | "sharp" | "inTune" = !reading
    ? "idle"
    : inTune
      ? "inTune"
      : cents < 0
        ? "flat"
        : "sharp";

  return (
    <div className="flex h-full flex-col gap-4 overflow-auto">
      <Panel className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">{t("tuner.heading")}</h1>
            <span className="rounded-md border border-border bg-panel-2 px-2 py-0.5 text-xs text-muted">
              {t("tuner.singleNote")}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">{t("tuner.reference")}</p>
        </div>
        <div className="flex flex-col items-start gap-1">
          <span className="text-xs uppercase tracking-wide text-muted">
            {t("tuner.tuning")}
          </span>
          <Segmented<TuningId>
            ariaLabel={t("tuner.tuning")}
            value={tuningId}
            onChange={setTuningId}
            options={TUNINGS.map((tn) => ({
              value: tn.id,
              label: t(`tuner.tunings.${tn.nameKey}`),
            }))}
          />
        </div>
      </Panel>

      <Panel className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
        <Gauge cents={reading ? cents : null} inTune={inTune} />

        <NoteReadout reading={reading} status={status} t={t} />

        <div className="flex items-center gap-3">
          {running ? (
            <Button variant="danger" size="lg" onClick={handleStop}>
              {t("tuner.stop")}
            </Button>
          ) : (
            <Button variant="primary" size="lg" onClick={handleStart}>
              {t("tuner.start")}
            </Button>
          )}
          {running && (
            <span className="flex items-center gap-2 text-sm text-muted">
              <span className="h-2 w-2 animate-pulse rounded-full bg-good" />
              {reading ? t("tuner.listening") : t("tuner.play")}
            </span>
          )}
        </div>

        {error && (
          <p className="max-w-md rounded-lg border border-bad/40 bg-bad/10 px-4 py-2 text-center text-sm text-bad">
            {t(`tuner.errors.${error}`)}
          </p>
        )}
        {!running && !error && (
          <p className="text-sm text-muted">{t("tuner.idle")}</p>
        )}
      </Panel>

      <Panel className="p-4">
        <div className="mb-3 text-xs uppercase tracking-wide text-muted">
          {t("tuner.targets")}
        </div>
        <div className="grid grid-cols-6 gap-2">
          {tuning.strings.map((s, i) => {
            const active = match?.index === i && reading != null;
            const tuned = active && inTune;
            return (
              <div
                key={`${s.label}-${i}`}
                className={clsx(
                  "flex flex-col items-center gap-1 rounded-lg border py-3 transition",
                  tuned
                    ? "border-good bg-good/15 text-good"
                    : active
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-border bg-panel-2 text-muted",
                )}
              >
                <span className="text-lg font-semibold tabular-nums">
                  {s.label}
                </span>
                <span className="text-[11px] tabular-nums opacity-70">
                  {s.freq.toFixed(1)} Hz
                </span>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

/** Big readout: note name, octave, frequency, cents, and tuning hint. */
function NoteReadout({
  reading,
  status,
  t,
}: {
  reading: PitchReading | null;
  status: "idle" | "flat" | "sharp" | "inTune";
  t: (key: string) => string;
}) {
  const statusColor =
    status === "inTune"
      ? "text-good"
      : status === "idle"
        ? "text-muted"
        : "text-accent";
  const statusLabel =
    status === "idle"
      ? t("tuner.play")
      : status === "inTune"
        ? t("tuner.inTune")
        : status === "flat"
          ? t("tuner.flat")
          : t("tuner.sharp");

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-end gap-1 leading-none">
        <span className="text-6xl font-bold tabular-nums">
          {reading ? reading.noteName : "—"}
        </span>
        <span className="mb-1 text-2xl font-medium text-muted tabular-nums">
          {reading ? reading.octave : ""}
        </span>
      </div>
      <div className={clsx("text-base font-medium", statusColor)}>
        {statusLabel}
      </div>
      <div className="flex items-center gap-6">
        <Stat
          label={t("tuner.frequency")}
          value={reading ? `${reading.freq.toFixed(1)} Hz` : "—"}
        />
        <Stat
          label={t("tuner.deviation")}
          value={
            reading
              ? `${reading.cents > 0 ? "+" : ""}${reading.cents.toFixed(1)}¢`
              : "—"
          }
          accent={status !== "idle" && status !== "inTune"}
        />
      </div>
    </div>
  );
}

/** Semicircular needle gauge mapping cents (-50..+50) to a -90..+90° sweep. */
function Gauge({ cents, inTune }: { cents: number | null; inTune: boolean }) {
  const clamped =
    cents == null ? 0 : Math.max(-GAUGE_RANGE, Math.min(GAUGE_RANGE, cents));
  const angle = (clamped / GAUGE_RANGE) * 90; // degrees from vertical
  const needleColor = cents == null ? "#9aa0ab" : inTune ? "#4ade80" : "#e0a458";

  // Tick marks every 10 cents across the arc.
  const ticks = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50];

  return (
    <svg
      viewBox="0 0 200 110"
      className="w-full max-w-md"
      role="img"
      aria-label="cents deviation gauge"
    >
      {/* Arc backdrop */}
      <path
        d="M 12 100 A 88 88 0 0 1 188 100"
        fill="none"
        stroke="#2a2e37"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Green in-tune zone at the center top */}
      <path
        d="M 92.3 12.2 A 88 88 0 0 1 107.7 12.2"
        fill="none"
        stroke="#4ade80"
        strokeWidth="6"
        strokeLinecap="round"
        opacity={inTune ? 1 : 0.55}
      />
      {/* Ticks */}
      {ticks.map((tk) => {
        const a = ((tk / GAUGE_RANGE) * 90 - 90) * (Math.PI / 180);
        const r1 = 82;
        const r2 = tk % 50 === 0 || tk === 0 ? 70 : 76;
        const cx = 100;
        const cy = 100;
        const x1 = cx + r1 * Math.cos(a);
        const y1 = cy + r1 * Math.sin(a);
        const x2 = cx + r2 * Math.cos(a);
        const y2 = cy + r2 * Math.sin(a);
        return (
          <line
            key={tk}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={tk === 0 ? "#4ade80" : "#3a3f4a"}
            strokeWidth={tk === 0 ? 2 : 1.5}
          />
        );
      })}
      {/* Needle */}
      <g transform={`rotate(${angle} 100 100)`}>
        <line
          x1="100"
          y1="100"
          x2="100"
          y2="22"
          stroke={needleColor}
          strokeWidth="3"
          strokeLinecap="round"
          style={{ transition: "stroke 120ms linear" }}
        />
      </g>
      <circle cx="100" cy="100" r="6" fill={needleColor} />
      {/* End labels */}
      <text x="10" y="108" fill="#9aa0ab" fontSize="9" textAnchor="start">
        -50
      </text>
      <text x="190" y="108" fill="#9aa0ab" fontSize="9" textAnchor="end">
        +50
      </text>
    </svg>
  );
}
