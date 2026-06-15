# CLAUDE.md — project guide for AI assistants

GuitarGod — an all-in-one desktop guitar practice app (Tauri 2 + React 19 + TS + Vite). See `README.md` for the overview and `docs/SPEC.md` + `docs/RESEARCH.md` for the full design and the research behind it.

## ⚠️ Commit & authorship rules (MUST follow)

- **Author/committer of every commit MUST be the repo owner:** `Haiyang Wu <56014131+haiyang5535@users.noreply.github.com>`. The local git config is already set to this — do not override it per-commit.
- **NEVER add Claude / any AI as commit author or `Co-Authored-By`.** Do **not** append "Generated with Claude Code" or any AI attribution to commit messages or PR bodies. The commit history must show only the human author(s).
- Commit messages describe the change only. Keep them clean.

## Build / run

```bash
pnpm install
cp .env.example .env        # add your own GEMINI_API_KEY (never commit .env)
pnpm tauri dev              # native app (AI tutor + mic work here)
pnpm dev                   # frontend-only preview at http://localhost:1420
pnpm build                 # tsc + vite (must pass before commit)
cd src-tauri && cargo build # backend (must pass before commit)
```

## Code conventions

- **One feature = one folder** under `src/features/<name>/`. Don't edit other features' folders or the shared backbone (`src/shared/*`, `src/app/*`) without a deliberate contract change.
- Shared pieces: state `src/shared/store.ts` (zustand), UI kit `src/shared/ui`, i18n `useT()` from `src/shared/i18n`, timing `src/shared/audio/metronomeEngine.ts`.
- **i18n:** don't edit the shared `en.ts`/`zh.ts`. Each feature registers its strings at runtime in `src/features/<name>/strings.ts` via `i18n.addResourceBundle(...)` and provides **both** EN and ZH for every string.
- **Secrets:** the Gemini key lives only in `.env` (git-ignored) and is read server-side in Rust. Never hardcode it or send it to the frontend.
- **Content licensing:** bundled songs must be alphaTex / public-domain / original only. Never scrape or commit copyrighted tabs.
