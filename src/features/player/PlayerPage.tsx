// Tab Player — @coderline/alphatab v1.8 wrapper.
// Renders tab + standard notation, a following cursor, transport, tempo,
// AB-loop / count-in / metronome toggles, per-track mute/solo, song picker,
// and user-file import. Audio is alphaTab's built-in soundfont synth.
import "./strings";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// Type-only import (erased at build) — gives us the full AlphaTab typings.
import type * as alphaTab from "@coderline/alphatab";
import { useStore } from "../../shared/store";
import { useT } from "../../shared/i18n";
import { Button, IconButton, Panel, Slider, Stat } from "../../shared/ui";
import type { Instrument, TrackInfo } from "../../shared/types";
import { SONGS } from "./songs";

const SOUNDFONT = "/alphatab/soundfont/sonivox.sf3";
const FONT_DIR = "/alphatab/font/";

// We load the alphaTab runtime from the copied dist in /public/alphatab/ rather
// than the bare npm import. Reason: under Vite's default dep pre-bundling the
// package's `import.meta.url` resolves into .vite/deps, which breaks the
// relative URLs alphaTab uses to spawn its web worker + audio worklet (the
// official fix is the alphaTab Vite plugin, which lives in the shared vite
// config we don't own). Loading from a stable public URL keeps those relative
// worker/worklet URLs valid, so rendering AND audio work.
const ALPHATAB_RUNTIME = "/alphatab/alphaTab.mjs";

// Cache the loaded module so re-mounts don't re-fetch it.
let runtimePromise: Promise<typeof alphaTab> | null = null;

// We cannot use a bare `import()` here: Vite (a) pre-bundles npm imports into
// .vite/deps, breaking alphaTab's relative worker/worklet URLs, and (b) refuses
// to let source code import a /public asset. So we inject a real
// `<script type="module">` whose native `import` is fetched by the browser
// directly (bypassing Vite's transform). The script stashes the module on a
// window slot we read back. This keeps the runtime's `import.meta.url` pointed
// at /alphatab/, so its sibling worker + worklet URLs resolve correctly.
declare global {
  interface Window {
    __alphaTabModule?: typeof alphaTab;
    __alphaTabError?: unknown;
  }
}

function loadAlphaTab(): Promise<typeof alphaTab> {
  if (runtimePromise) return runtimePromise;
  runtimePromise = new Promise<typeof alphaTab>((resolve, reject) => {
    if (window.__alphaTabModule) {
      resolve(window.__alphaTabModule);
      return;
    }
    const tag = document.createElement("script");
    tag.type = "module";
    tag.textContent =
      `import * as at from ${JSON.stringify(ALPHATAB_RUNTIME)};\n` +
      `window.__alphaTabModule = at;\n` +
      `window.dispatchEvent(new Event("alphatab-ready"));`;
    const onReady = () => {
      cleanup();
      if (window.__alphaTabModule) resolve(window.__alphaTabModule);
      else reject(new Error("alphaTab module not present after load"));
    };
    const onErr = () => {
      cleanup();
      reject(window.__alphaTabError ?? new Error("alphaTab script failed"));
    };
    const cleanup = () => {
      window.removeEventListener("alphatab-ready", onReady);
      tag.removeEventListener("error", onErr);
    };
    window.addEventListener("alphatab-ready", onReady, { once: true });
    tag.addEventListener("error", onErr, { once: true });
    document.head.appendChild(tag);
  });
  return runtimePromise;
}

// Soundfont GM programs ~24-31 are guitars. Anything below that we treat as
// acoustic for the UI accent, anything in the distortion range as electric.
function instrumentForProgram(program: number): Instrument {
  return program >= 29 ? "electric" : "acoustic";
}

export default function PlayerPage() {
  const { t } = useT();
  const setPlayer = useStore((s) => s.setPlayer);
  const player = useStore((s) => s.player);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<alphaTab.AlphaTabApi | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [ready, setReady] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasScore, setHasScore] = useState(false);
  const [activeSongId, setActiveSongId] = useState<string | undefined>(
    undefined,
  );

  // Local transport mirrors (the store is the source of truth, but we read
  // these often for the controls).
  const isPlaying = player.isPlaying;
  const tracks = player.tracks;
  const speedPercent = player.speedPercent;
  const loopActive = player.loopActive;

  const [countIn, setCountIn] = useState(false);
  const [metronome, setMetronome] = useState(false);

  // ---- Engine init (once) -------------------------------------------------
  useEffect(() => {
    if (!containerRef.current || !scrollRef.current) return;
    let disposed = false;
    const offs: Array<() => void> = [];

    loadAlphaTab()
      .then((at) => {
        if (disposed || !containerRef.current || !scrollRef.current) return;
        let api: alphaTab.AlphaTabApi;
        try {
          const settings: alphaTab.json.SettingsJson = {
            core: {
              fontDirectory: FONT_DIR,
              // Loaded from /alphatab/ so the worker/worklet relative URLs
              // resolve to the sibling files we copied into /public/alphatab/.
              scriptFile: ALPHATAB_RUNTIME,
            },
            display: {
              layoutMode: at.LayoutMode.Page,
            },
            player: {
              enablePlayer: true,
              enableCursor: true,
              enableAnimatedBeatCursor: true,
              enableUserInteraction: true,
              soundFont: SOUNDFONT,
              scrollElement: scrollRef.current,
              scrollMode: at.ScrollMode.Continuous,
              scrollOffsetY: -24,
            },
          };
          api = new at.AlphaTabApi(containerRef.current, settings);
          apiRef.current = api;
        } catch (e) {
          setError(t("player.loadError"));
          // eslint-disable-next-line no-console
          console.error("[player] AlphaTabApi init failed", e);
          return;
        }

        setReady(true);

        // Audio (soundfont) loaded → playback is possible. If this never fires,
        // rendering + cursor still work; the UI shows "render only".
        offs.push(api.soundFontLoaded.on(() => setAudioReady(true)));

        // Score loaded → publish title + track list to the store.
        offs.push(
          api.scoreLoaded.on((score) => {
            if (!score) return;
            setHasScore(true);
            const trackInfos: TrackInfo[] = score.tracks.map((track) => ({
              index: track.index,
              name: track.name?.trim() || `Track ${track.index + 1}`,
              muted: false,
              solo: false,
            }));
            const firstProgram = score.tracks[0]?.playbackInfo?.program ?? 25;
            setPlayer({
              songTitle: score.title?.trim() || undefined,
              tracks: trackInfos,
              baseTempoBpm: score.tempo,
              tempoBpm: score.tempo,
              currentBar: 0,
              currentBeat: 0,
              instrument: instrumentForProgram(firstProgram),
            });
          }),
        );

        // Playing / paused / stopped.
        offs.push(
          api.playerStateChanged.on((args) => {
            const playing = args.state === at.synth.PlayerState.Playing;
            setPlayer({ isPlaying: playing });
            if (args.stopped) setPlayer({ currentBar: 0, currentBeat: 0 });
          }),
        );

        // Moving cursor → bar/beat readout. playedBeatChanged carries the
        // rendered beat, from which we derive master-bar + beat index.
        offs.push(
          api.playedBeatChanged.on((beat) => {
            const barIndex = beat?.voice?.bar?.index ?? 0;
            setPlayer({
              currentBar: barIndex,
              currentBeat: beat?.index ?? 0,
            });
          }),
        );

        // Tempo as it actually plays (reflects playbackSpeed).
        offs.push(
          api.playerPositionChanged.on((args) => {
            const bpm = Math.round(
              args.modifiedTempo || args.originalTempo || 0,
            );
            if (bpm > 0) setPlayer({ tempoBpm: bpm });
          }),
        );

        // If the component already unmounted while we were loading, tear down.
        if (disposed) {
          for (const off of offs) off();
          try {
            api.destroy();
          } catch {
            /* already torn down */
          }
          apiRef.current = null;
        }
      })
      .catch((e) => {
        if (disposed) return;
        setError(t("player.loadError"));
        // eslint-disable-next-line no-console
        console.error("[player] alphaTab runtime failed to load", e);
      });

    return () => {
      disposed = true;
      for (const off of offs) off();
      try {
        apiRef.current?.destroy();
      } catch {
        /* already torn down */
      }
      apiRef.current = null;
      setReady(false);
      setAudioReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Song loading -------------------------------------------------------
  const loadSong = useCallback(
    (songId: string) => {
      const api = apiRef.current;
      const song = SONGS.find((s) => s.id === songId);
      if (!api || !song) return;
      setError(null);
      try {
        api.tex(song.tex);
        setActiveSongId(song.id);
        // scoreLoaded fills in songTitle/tracks/tempo; we set the parts the
        // engine doesn't know about (our song id + chosen instrument accent).
        setPlayer({
          songId: song.id,
          instrument: song.instrument,
          loopActive: false,
        });
      } catch (e) {
        setError(t("player.loadError"));
        // eslint-disable-next-line no-console
        console.error("[player] tex load failed", e);
      }
    },
    [setPlayer, t],
  );

  // ---- Transport ----------------------------------------------------------
  const onPlayPause = useCallback(() => {
    apiRef.current?.playPause();
  }, []);
  const onStop = useCallback(() => {
    apiRef.current?.stop();
  }, []);

  const onTempo = useCallback(
    (pct: number) => {
      const api = apiRef.current;
      setPlayer({ speedPercent: pct });
      if (api) api.playbackSpeed = pct / 100;
    },
    [setPlayer],
  );

  const onToggleLoop = useCallback(() => {
    const api = apiRef.current;
    const next = !loopActive;
    setPlayer({ loopActive: next });
    if (api) api.isLooping = next;
  }, [loopActive, setPlayer]);

  const onToggleCountIn = useCallback(() => {
    const api = apiRef.current;
    const next = !countIn;
    setCountIn(next);
    if (api) api.countInVolume = next ? 1 : 0;
  }, [countIn]);

  const onToggleMetronome = useCallback(() => {
    const api = apiRef.current;
    const next = !metronome;
    setMetronome(next);
    if (api) api.metronomeVolume = next ? 1 : 0;
  }, [metronome]);

  // ---- Track mute / solo --------------------------------------------------
  const applyMute = useCallback(
    (index: number, muted: boolean) => {
      const api = apiRef.current;
      const track = api?.score?.tracks[index];
      if (api && track) api.changeTrackMute([track], muted);
      setPlayer({
        tracks: tracks.map((tr) =>
          tr.index === index ? { ...tr, muted } : tr,
        ),
      });
    },
    [tracks, setPlayer],
  );

  const applySolo = useCallback(
    (index: number, solo: boolean) => {
      const api = apiRef.current;
      const track = api?.score?.tracks[index];
      if (api && track) api.changeTrackSolo([track], solo);
      setPlayer({
        tracks: tracks.map((tr) =>
          tr.index === index ? { ...tr, solo } : tr,
        ),
      });
    },
    [tracks, setPlayer],
  );

  // ---- File import --------------------------------------------------------
  const onImport = useCallback(
    async (file: File) => {
      const api = apiRef.current;
      if (!api) return;
      setError(null);
      try {
        const buf = await file.arrayBuffer();
        api.load(new Uint8Array(buf));
        setActiveSongId(undefined);
        setPlayer({
          songId: undefined,
          songTitle: file.name.replace(/\.[^.]+$/, ""),
          loopActive: false,
        });
      } catch (e) {
        setError(t("player.importError"));
        // eslint-disable-next-line no-console
        console.error("[player] file import failed", e);
      }
    },
    [setPlayer, t],
  );

  const lang = useStore((s) => s.lang);
  const songOptions = useMemo(
    () =>
      SONGS.map((s) => ({
        id: s.id,
        title: lang === "zh" ? s.titleZh : s.titleEn,
        instrument: s.instrument,
      })),
    [lang],
  );

  const accentClass =
    player.instrument === "electric" ? "text-accent-2" : "text-accent";

  return (
    <div className="flex h-full flex-col gap-3">
      {/* Transport bar */}
      <Panel className="flex flex-wrap items-center gap-4 p-3">
        <div className="flex items-center gap-2">
          <IconButton
            label={isPlaying ? t("player.pause") : t("player.play")}
            onClick={onPlayPause}
            active={isPlaying}
            disabled={!ready || !hasScore}
          >
            {isPlaying ? (
              <span className="text-base">❚❚</span>
            ) : (
              <span className="text-base">▶</span>
            )}
          </IconButton>
          <IconButton
            label={t("player.stop")}
            onClick={onStop}
            disabled={!ready || !hasScore}
          >
            <span className="text-base">■</span>
          </IconButton>
        </div>

        <div className="min-w-[180px] flex-1">
          <Slider
            label={t("player.tempo")}
            valueLabel={`${speedPercent}% ${t("player.tempoOf")}`}
            min={50}
            max={150}
            step={5}
            value={speedPercent}
            onChange={(e) => onTempo(Number(e.currentTarget.value))}
            disabled={!ready}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={loopActive ? "primary" : "ghost"}
            size="sm"
            onClick={onToggleLoop}
            disabled={!ready || !hasScore}
          >
            {t("player.loop")}
          </Button>
          <Button
            variant={countIn ? "primary" : "ghost"}
            size="sm"
            onClick={onToggleCountIn}
            disabled={!ready}
          >
            {t("player.countIn")}
          </Button>
          <Button
            variant={metronome ? "primary" : "ghost"}
            size="sm"
            onClick={onToggleMetronome}
            disabled={!ready}
          >
            {t("player.metronome")}
          </Button>
        </div>

        <div className="flex items-center gap-5 pl-2">
          <Stat label={t("player.bar")} value={player.currentBar + 1} />
          <Stat label={t("player.beat")} value={player.currentBeat + 1} />
          <Stat
            label={t("player.bpm")}
            value={player.tempoBpm}
            accent
          />
        </div>
      </Panel>

      <div className="flex min-h-0 flex-1 gap-3">
        {/* Left rail: songs + tracks + import + status */}
        <div className="flex w-72 shrink-0 flex-col gap-3">
          <Panel className="flex flex-col gap-2 p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{t("player.songs")}</span>
              <span className={`text-xs ${accentClass}`}>
                {player.instrument === "electric"
                  ? t("player.electric")
                  : t("player.acoustic")}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {songOptions.map((opt) => {
                const selected = opt.id === activeSongId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => loadSong(opt.id)}
                    disabled={!ready}
                    className={[
                      "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition disabled:opacity-50",
                      selected
                        ? "border-accent bg-panel-2 text-text"
                        : "border-border text-muted hover:bg-panel-2 hover:text-text",
                    ].join(" ")}
                  >
                    <span className="truncate">{opt.title}</span>
                    <span
                      className={
                        opt.instrument === "electric"
                          ? "text-accent-2"
                          : "text-accent"
                      }
                    >
                      ●
                    </span>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel className="flex flex-col gap-2 p-3">
            <span className="text-sm font-semibold">{t("player.tracks")}</span>
            {tracks.length === 0 ? (
              <p className="text-xs text-muted">{t("player.noScore")}</p>
            ) : (
              <div className="flex flex-col gap-2">
                {tracks.map((tr) => (
                  <div
                    key={tr.index}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border px-2 py-1.5"
                  >
                    <span className="truncate text-sm" title={tr.name}>
                      {tr.name}
                    </span>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => applyMute(tr.index, !tr.muted)}
                        className={[
                          "h-6 w-7 rounded text-xs font-semibold transition",
                          tr.muted
                            ? "bg-accent-2 text-bg"
                            : "bg-panel-2 text-muted hover:text-text",
                        ].join(" ")}
                        title={t("player.mute")}
                      >
                        M
                      </button>
                      <button
                        type="button"
                        onClick={() => applySolo(tr.index, !tr.solo)}
                        className={[
                          "h-6 w-7 rounded text-xs font-semibold transition",
                          tr.solo
                            ? "bg-accent text-bg"
                            : "bg-panel-2 text-muted hover:text-text",
                        ].join(" ")}
                        title={t("player.solo")}
                      >
                        S
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel className="flex flex-col gap-2 p-3">
            <span className="text-sm font-semibold">
              {t("player.importFile")}
            </span>
            <p className="text-xs text-muted">{t("player.importHint")}</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".gp,.gp3,.gp4,.gp5,.gpx,.xml,.musicxml"
              className="hidden"
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                if (f) void onImport(f);
                e.currentTarget.value = "";
              }}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={!ready}
            >
              {t("player.importFile")}
            </Button>
          </Panel>

          <div className="mt-auto flex items-center gap-2 px-1 text-xs">
            <span
              className={[
                "inline-block h-2 w-2 rounded-full",
                audioReady ? "bg-good" : "bg-muted",
              ].join(" ")}
            />
            <span className="text-muted">
              {audioReady ? t("player.audioReady") : t("player.audioOff")}
            </span>
          </div>
        </div>

        {/* Render surface */}
        <Panel className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          {!ready && !error && (
            <div className="absolute inset-0 z-10 flex items-center justify-center text-sm text-muted">
              {t("player.loading")}
            </div>
          )}
          {error && (
            <div className="absolute inset-x-0 top-0 z-10 bg-accent-2/20 px-4 py-2 text-center text-sm text-bad">
              {error}
            </div>
          )}
          {ready && !hasScore && !error && (
            <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center text-sm text-muted">
              {t("player.noScore")}
            </div>
          )}
          <div
            ref={scrollRef}
            className="at-scroll h-full w-full overflow-auto bg-[#f7f3ea] p-4"
          >
            <div ref={containerRef} className="at-surface" />
          </div>
        </Panel>
      </div>
    </div>
  );
}
