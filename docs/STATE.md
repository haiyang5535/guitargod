# GuitarGod — Build State Log

Project root: `/Users/haiyangwu/Projects/guitargod`. **MVP COMPLETE & VERIFIED (2026-06-15).**

## Status board — all done
- [x] Research sweep (RESEARCH.md, SPEC.md)
- [x] Toolchain: node v22, pnpm 10, Rust 1.96; Tauri2+React19+TS+Vite7 scaffold; `.env` (GEMINI_API_KEY) preserved + git-ignored
- [x] Rename → GuitarGod, deps installed
- [x] Foundation: tailwind v4, i18n (en+zh), zustand store, shell/nav, shared UI, metronome engine, alphatab assets, mic Info.plist
- [x] Feature: Tab Player (alphaTab — render, following cursor, transport, AB-loop, count-in, metronome, per-track mute/solo, 4 bundled alphaTex songs, file import)
- [x] Feature: Tuner (mic + pitchy, 5 tunings, cents gauge)
- [x] Feature: Metronome (audio-clock engine, tap tempo, subdivisions)
- [x] Feature: Chord library (18 chords, svguitar diagrams, filters)
- [x] Feature: Roadmap + Daily Practice (acoustic+electric ladders, daily plan, interactive 爬格子/spider, streak)
- [x] Feature: AI Tutor (Gemini `gemini-flash-latest` via Rust `ai_chat`, context-aware, bilingual chat)
- [x] Integration verified: `pnpm build` ✓, `cargo build` ✓, all 6 pages render w/ 0 console errors (headless Chrome), alphaTab audio-ready, EN/中文 toggle ✓, Gemini live (HTTP 200), native `tauri dev` window boots ✓

## How to run
- Dev (native app): `cd /Users/haiyangwu/Projects/guitargod && pnpm tauri dev`
- Frontend only (browser, no Tauri invoke): `pnpm dev` → http://localhost:1420
- Build bundle: `pnpm tauri build` (macOS .app/.dmg)
- Source `$HOME/.cargo/env` if cargo not on PATH.

## Known limitations / next steps (post-MVP)
- Tuner mic + AI-tutor invoke only work in the real Tauri app (not plain browser). Mic needs the OS permission prompt (Info.plist key present).
- `GEMINI_API_KEY` is loaded from `.env` via dotenvy (walks up from src-tauri to project root). Fine for personal use; a distributed build needs a real key-provisioning strategy (do NOT bundle the key).
- alphaTab is loaded via a public-folder script-tag shim (Vite dep-prebundle breaks its worker URLs). Cleaner: add `@coderline/alphatab`'s official Vite plugin later.
- Bundle chunk ~517kB (alphaTab loaded separately) — fine; code-split later if desired.
- Real device smoke test of mic + an in-app Gemini round-trip recommended on the user's machine.
- Roadmap (post-MVP per SPEC): native low-latency audio (Rust/cpal) for play-along scoring, score-following, electric amp/distortion chain, Windows + iOS (native Swift audio), licensing if monetizing.

## Handoff for a fresh context
Read docs/SPEC.md (contract) + docs/RESEARCH.md (content) + this file. MVP is done; continue from "next steps".
