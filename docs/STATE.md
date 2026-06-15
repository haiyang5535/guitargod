# GuitarGod — Build State Log (orchestrator updates this)

Project root: `/Users/haiyangwu/Projects/guitargod`. Long-horizon build; goal = MVP runs (see SPEC "Definition of done").

## Status board
- [x] Research sweep complete (see RESEARCH.md, SPEC.md)
- [x] Toolchain: node v22, pnpm 10, Rust 1.96 installed; Tauri2+React19+TS+Vite7 scaffold relocated into guitargod; `.env` (GEMINI_API_KEY) preserved
- [ ] Rename gtmp→guitargod, install npm deps
- [ ] Foundation: tailwind, i18n, store, shell/nav, shared UI, metronome engine, placeholders, alphatab assets, mic Info.plist; `pnpm build` green
- [ ] Feature: player (alphaTab)
- [ ] Feature: tuner
- [ ] Feature: metronome
- [ ] Feature: chords
- [ ] Feature: roadmap + daily practice
- [ ] Feature: AI tutor (Gemini, Rust backend)
- [ ] Integration: pnpm build + cargo build green, tauri dev boots, all pages render
- [ ] MVP verified

## Notes / decisions
- AI = Google Gemini (free generous tier), key server-side in Rust. NOT Claude.
- US release, zh+en localization. No ICP/China store work.
- Mic-only detection; both acoustic+electric content in parallel.
- Tab content = alphaTex/PD/original only (legal). User can import own .gp/.xml.

## Handoff for a fresh context
Read docs/SPEC.md (contract) + docs/RESEARCH.md (content) + this file. Continue from first unchecked box.
