# GuitarGod — MVP Spec & Build Contract

> Single source of truth for all subagents. Read this fully before writing code.
> Product = an all-in-one desktop guitar practice app. Mac-first (Tauri 2). US release, **bilingual zh + en**.
> AI provider = **Google Gemini** (key in `.env` as `GEMINI_API_KEY`, stays server-side in Rust).

## Stack (already decided — do not change)
- **Shell:** Tauri 2 + React 19 + TypeScript + Vite 7. State-driven nav (NO react-router).
- **Styling:** Tailwind CSS v4 (via `@tailwindcss/vite` plugin) + `@import "tailwindcss";`. Dark theme.
- **State:** zustand (single store, see contract below). Progress persisted to `localStorage`.
- **i18n:** i18next + react-i18next. Languages: `en`, `zh`. Every user-facing string goes through `t()`.
- **Tab engine:** `@coderline/alphatab` (renders tab+notation, following cursor, AB-loop, speed, count-in, per-track mute/solo, built-in SoundFont synth). Assets (font + soundfont) live in `node_modules/@coderline/alphatab/dist/` — copy to `public/alphatab/`.
- **Pitch detection (tuner):** `pitchy` over Web Audio `getUserMedia` (mic). Single-note only — that is correct for MVP.
- **Music theory / chords:** `tonal` + `svguitar` (SVG chord diagrams).
- **AI:** Rust command `ai_chat` → Google Gemini REST (`generateContent`). Reads `GEMINI_API_KEY` via `dotenvy`. Frontend calls via `invoke`.

## Hard truths from research (do NOT violate)
- Claude/LLM (here Gemini) **cannot hear audio**. AI only reads structured app state (current song/bar/tempo/page/progress) as text. No audio to the model.
- alphaTab **MusicXML import is only ~55% complete** — prefer **alphaTex** (its text format) for bundled sample content; support user-imported `.gp`/`.gp5`/`.xml`/`.musicxml` files via file input.
- Real-time **chord** detection on a mic is an open problem — MVP tuner does **single-note only**. Do not promise live chord scoring.
- Electric tone = clean voice → distortion/cabinet chain (later). For MVP, alphaTab's soundfont covers both; instrument flag just selects program + UI accent.
- License hygiene: bundled songs must be **alphaTex/public-domain/original** only. Never scrape or bundle copyrighted tabs. SoundFont must be permissive (sonivox.sf3 shipped with alphaTab is fine; do NOT add GPL assets).

## MVP scope (this session = done when this runs)
Six feature pages + AI tutor, in one Tauri window:
1. **Practice / Tab Player** — alphaTab: load bundled songs (acoustic + electric, alphaTex), render tab+notation, following cursor, play/pause/stop, tempo slider (% of base), AB-loop, count-in toggle, metronome toggle, per-track mute/solo. Import user file (`<input type=file>` → `alphaTab.load(ArrayBuffer)`).
2. **Tuner** — mic pitch detection (pitchy), needle + cents readout, target-note highlight, tuning presets: Standard EADGBE, Drop D, DADGAD, Open G, Half-step down. A=440 reference label.
3. **Metronome** — shared audio-clock engine, BPM 40–240, time signature, subdivisions (1/4,1/8 triplet,1/16), accent beat 1, tap tempo, visual beat indicator.
4. **Chords** — searchable chord library, svguitar diagrams, open + barre + power chords, voicings from `tonal`. Filter acoustic/electric-relevant.
5. **Roadmap + Daily Practice** — data-driven curriculum: **acoustic AND electric** ladders (beginner→intermediate→advanced) authored from `RESEARCH.md`. Daily session generator (Warmup → Technique → Repertoire) incl. **爬格子/spider exercise** (interactive, metronome-driven) and **one-minute chord changes** + **push-tempo speed trainer** (70–80% ceiling, 3-clean-rep gate, +5 BPM). Streak + lesson-complete tracking (localStorage). Rhythm/timing is a first-class track.
6. **AI Tutor** — chat box. Each message sends `tutorContext()` snapshot (page, song, bar, tempo, instrument, recent lessons, lang) + history to Gemini via `ai_chat`. Bilingual tutor persona, grounded, practical. Streaming optional; non-streaming OK for MVP.

## Module file ownership (NO two agents touch the same file)
Foundation owns shared + shell; each feature agent owns ONLY its folder (overwrites the placeholder page the foundation created). Tutor agent additionally owns the Rust backend.

```
src/
  main.tsx                      # foundation: init i18n + render AppShell
  styles.css                    # foundation: @import "tailwindcss" + base tokens
  app/
    AppShell.tsx                # foundation: layout + sidebar + active-page switch
    Sidebar.tsx                 # foundation: nav items (driven by NAV table)
    nav.ts                      # foundation: NAV = [{key,route,icon,labelKey}]
  shared/
    store.ts                    # foundation: zustand store (FULL shape below)
    types.ts                    # foundation: shared TS types
    i18n/index.ts en.ts zh.ts   # foundation: i18n setup + resources
    ui/                         # foundation: Panel, Button, Slider, Segmented, IconButton, Stat
    audio/metronomeEngine.ts    # foundation: lookahead audio-clock scheduler (shared)
  features/
    player/PlayerPage.tsx       # player agent (+ alphaTab wrapper, transport, tracklist, songs/*.alphatex)
    tuner/TunerPage.tsx         # tuner agent (+ pitchEngine.ts using pitchy)
    metronome/MetronomePage.tsx # metronome agent (uses shared metronomeEngine)
    chords/ChordsPage.tsx       # chords agent (+ chordData.ts)
    roadmap/RoadmapPage.tsx     # roadmap agent (+ curriculum.ts, dailyPlan.ts, SpiderExercise.tsx)
    tutor/TutorPage.tsx         # tutor agent (+ geminiClient.ts via invoke)
src-tauri/
  src/lib.rs                    # tutor agent: add ai_chat command + dotenvy
  Cargo.toml                    # tutor agent: add reqwest, tokio, dotenvy
  Info.plist                    # foundation: NSMicrophoneUsageDescription
public/alphatab/...             # foundation: copy alphatab dist font + soundfont here
```

Each feature page is a **default export** React component taking no props; it reads/writes the zustand store and uses `t()` for strings.

## zustand store contract (`src/shared/store.ts`) — foundation defines ALL of this
```ts
type Route = 'player'|'tuner'|'metronome'|'chords'|'roadmap'|'tutor';
type Lang = 'en'|'zh';
type Instrument = 'acoustic'|'electric';
interface TrackInfo { index:number; name:string; muted:boolean; solo:boolean }
interface PlayerState {
  songId?:string; songTitle?:string; instrument:Instrument;
  isPlaying:boolean; currentBar:number; currentBeat:number;
  tempoBpm:number; baseTempoBpm:number; speedPercent:number;
  tracks:TrackInfo[]; loopActive:boolean;
}
interface MetronomeState { bpm:number; beatsPerBar:number; subdivision:1|2|3|4; accentFirst:boolean; isRunning:boolean }
interface Progress {
  streak:number; lastPracticeDate?:string;
  completedLessons:string[];
  exerciseStats:Record<string,{bestBpm:number}>;
}
interface AppStore {
  lang:Lang; setLang(l:Lang):void;
  route:Route; setRoute(r:Route):void;
  player:PlayerState; setPlayer(p:Partial<PlayerState>):void;
  metronome:MetronomeState; setMetronome(m:Partial<MetronomeState>):void;
  progress:Progress;
  markLessonComplete(id:string):void;
  recordExerciseBpm(id:string,bpm:number):void;
  bumpStreakToday():void;
  tutorContext():object;   // snapshot for the AI: {route,song,instrument,bar,tempo,recentLessons,lang}
}
```
`progress` slice is persisted to localStorage (zustand `persist` middleware, key `guitargod-progress`).

## Shared metronome engine contract (`src/shared/audio/metronomeEngine.ts`)
Class `MetronomeEngine` using a single `AudioContext` + lookahead scheduler (NEVER `setInterval` for timing).
```ts
class MetronomeEngine {
  start(opts:{bpm:number;beatsPerBar:number;subdivision:number;accentFirst:boolean;onBeat?:(beatIndexInBar:number,isAccent:boolean)=>void}):void;
  setBpm(bpm:number):void;
  stop():void;
  readonly running:boolean;
}
```
Used by Metronome page, Roadmap speed-trainer, and spider exercise.

## i18n convention
Namespaced keys: `nav.*`, `player.*`, `tuner.*`, `metronome.*`, `chords.*`, `roadmap.*`, `tutor.*`, `common.*`. Foundation seeds the full key set used by placeholders + nav; feature agents ADD their own keys to `en.ts` and `zh.ts` — **append only, never delete others' keys** (these two files are the only shared files feature agents may edit, append-only).

## Design tokens (Tailwind, dark, warm)
- bg `#0e0f13`, panel `#16181d`, panel-2 `#1d2027`, border `#2a2e37`
- text `#e8e9ec`, muted `#9aa0ab`
- accent (acoustic) warm amber `#e0a458`; accent-2 (electric) `#e05a45`; good `#4ade80`, bad `#f87171`
- rounded-xl panels, subtle borders, generous spacing. Feels like a focused studio tool, not a toy.

## AI tutor backend contract (`src-tauri/src/lib.rs`)
Tauri command:
```rust
#[tauri::command]
async fn ai_chat(messages: Vec<ChatMsg>, context: serde_json::Value) -> Result<String, String>
// ChatMsg { role: "user"|"model", content: String }
// builds Gemini request: system instruction = guitar-tutor persona (bilingual, practical, grounded;
//   must use the `context` JSON to be aware of current song/bar/tempo/page; reply in context.lang),
//   contents = mapped messages. Reads GEMINI_API_KEY from env (dotenvy::dotenv() at startup).
//   Model: use current Gemini flash model (verify exact name via web search; make it a const).
//   Endpoint: https://generativelanguage.googleapis.com/v1beta/models/<MODEL>:generateContent
//   Return concatenated text parts, or Err(message) on failure.
```
Frontend `geminiClient.ts` wraps `invoke('ai_chat', { messages, context })`.

## Definition of done (MVP)
- `pnpm build` (tsc + vite) passes with 0 type errors.
- `cargo build` (in src-tauri) passes.
- `pnpm tauri dev` launches a window, all 6 nav pages render, no console errors on load.
- Tab player loads a bundled alphaTex song, plays audio, cursor follows.
- Tuner reads mic and shows pitch (single note).
- Metronome ticks on the audio clock.
- AI tutor returns a Gemini reply that references the current context.
- Language toggle flips all UI between en/zh.
