# 🎸 GuitarGod

**An all-in-one desktop app for learning and practicing guitar — acoustic *and* electric — from your first chord to fluency.** One app for everything: a tab player that follows the music, a tuner, a metronome, a chord library, a structured practice roadmap, and a context-aware AI tutor.

> Status: **working MVP** (built 2026-06-15), Mac-first. In personal-use / early-collaboration stage. Bilingual UI (English / 中文).

<p align="center">
  <img src="docs/verify/player.png" width="48%" alt="Tab player with following cursor" />
  <img src="docs/verify/roadmap.png" width="48%" alt="Practice roadmap" />
</p>

---

## Why this exists

Learning guitar from scattered YouTube videos and books makes rhythm and timing — the #1 thing beginners get wrong — especially hard to fix. GuitarGod puts the whole practice loop in one place and adds an AI tutor that knows what song you're on and where you are in it.

## Features

| Module | What it does |
|---|---|
| **🎵 Tab Player** | Loads Guitar Pro / MusicXML / MIDI (+ built-in [alphaTex](https://www.alphatab.net/) songs). Renders tab + standard notation with a **cursor that follows playback**, real guitar tone (SoundFont synth), tempo control, AB-loop, count-in, metronome, per-track mute/solo. Import your own files. |
| **🎯 Tuner** | Mic-based chromatic tuner (single-note), cents gauge, 5 tunings (Standard, Drop D, DADGAD, Open G, half-step down). |
| **⏱️ Metronome** | Drift-free audio-clock engine, 40–240 BPM, time signatures, subdivisions, accents, tap tempo. |
| **🎼 Chord Library** | Searchable chord diagrams (open / barre / power / 7th) with acoustic/electric filters. |
| **🗺️ Roadmap + Daily Practice** | Structured beginner→intermediate→advanced ladders for **both acoustic and electric**, a daily session generator, an interactive *爬格子*/spider trainer driven by the metronome, and streak tracking. Rhythm/timing is a first-class skill throughout. |
| **🤖 AI Tutor** | A bilingual chat tutor (Google Gemini) that's **aware of your current song, measure, tempo, and progress**, and gives concrete practice advice. |

## Architecture (the one important idea)

The detection layer is **deterministic and on-device**; the AI only **coaches**. The LLM never receives audio — it receives a small structured snapshot of app state (current song / bar / tempo / instrument / recent lessons) as text and replies with guidance. This keeps it fast, cheap, and private.

```
Tauri 2 (Rust)  ── native shell + backend ──┐
   └─ ai_chat command → Google Gemini       │   API key stays server-side (Rust),
                                             │   loaded from .env, never in the frontend
React 19 + TS + Vite 7 (WebView UI) ─────────┘
   ├─ alphaTab .............. tab render + following cursor + SoundFont synth
   ├─ pitchy ................ mic pitch detection (tuner)
   ├─ tonal + svguitar ...... chord theory + diagrams
   ├─ zustand ............... single app store
   └─ i18next ............... en / zh
```

Why Tauri (not Electron): tiny binaries, a real native audio path for later, and it reuses the web tab engine. See `docs/SPEC.md` for the full rationale and `docs/RESEARCH.md` for the research behind the pedagogy and tech choices.

## Getting started

### Prerequisites
- **Node** ≥ 20 and **pnpm** ≥ 10 (`npm i -g pnpm`)
- **Rust** (stable) — install via [rustup](https://rustup.rs/)
- **macOS**: Xcode Command Line Tools (`xcode-select --install`). Windows/Linux: see [Tauri prerequisites](https://tauri.app/start/prerequisites/).

### Setup
```bash
git clone <this-repo-url> guitargod
cd guitargod
pnpm install

# add your own Gemini key (free tier: https://aistudio.google.com/apikey)
cp .env.example .env
# then edit .env and set GEMINI_API_KEY=...

pnpm tauri dev          # launches the native app
```

> The AI tutor and tuner mic only work in the **native app** (`pnpm tauri dev`), not in a plain browser.
> Frontend-only preview (no tutor/mic): `pnpm dev` → http://localhost:1420

### Build a distributable
```bash
pnpm tauri build        # produces a macOS .app / .dmg under src-tauri/target/
```

## Project structure

```
src/
  app/                 # shell: sidebar, nav, page switch
  shared/              # store (zustand), ui kit, i18n, audio engine, types  ← shared backbone
  features/
    player/  tuner/  metronome/  chords/  roadmap/  tutor/   ← one folder per feature
src-tauri/             # Rust backend (ai_chat → Gemini), Tauri config
public/alphatab/       # bundled alphaTab font + SoundFont (with licenses)
docs/                  # SPEC.md (contract), RESEARCH.md (the why), STATE.md (status)
```

## Contributing (for collaborators)

The codebase is built around **one feature = one folder under `src/features/`**, so we can divide work cleanly. To add or change a feature:

1. **Own your folder.** Put everything in `src/features/<your-feature>/`. Don't edit other features' folders or the shared backbone unless we agree on a contract change.
2. **Use the shared pieces** (read them first):
   - state → `src/shared/store.ts` (`useStore`)
   - UI kit → `src/shared/ui` (`Panel`, `Button`, `Slider`, `Segmented`, `Stat`, `IconButton`)
   - i18n → `useT()` from `src/shared/i18n`
   - timing → `src/shared/audio/metronomeEngine.ts`
3. **i18n without conflicts:** don't edit the shared `en.ts`/`zh.ts`. Register your strings at runtime from `src/features/<x>/strings.ts` via `i18n.addResourceBundle("en"|"zh", "translation", { yourNs: {...} }, true, false)` and `import "./strings"` at the top of your page. Provide **both** English and Chinese for every string.
4. **Green before PR:** `pnpm build` (tsc + vite) and `cd src-tauri && cargo build` must both pass.
5. **Content is legal-only.** Bundled songs must be alphaTex / public-domain / original. **Never** scrape or commit copyrighted tabs (Ultimate Guitar, etc.) — see `docs/RESEARCH.md` for why. Users can import their own files at runtime; that's fine.

## Roadmap (post-MVP)

- Native low-latency audio (Rust/cpal) for **play-along scoring** + score-following ("you rushed bar 12")
- Electric amp / distortion / cabinet tone chain
- Windows build, then iOS (native Swift audio)
- Localization polish, more curriculum content, more bundled exercises

## Security

- **Never commit `.env`** — it's git-ignored. The Gemini key lives only in `.env` and is read server-side in Rust; it is never shipped to the frontend.
- For a distributed/public build, each user supplies their own key (or we add a hosted proxy later). Don't bundle a shared key.

## License

TBD — to be decided before the repo goes fully public. (Suggested: MIT.) Bundled third-party assets keep their own licenses: alphaTab (MPL-2.0), Bravura font (OFL), sonivox SoundFont (see `public/alphatab/soundfont/LICENSE`).
