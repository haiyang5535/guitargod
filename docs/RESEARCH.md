# GuitarGod — Condensed Research (grounding for content authoring)

Distilled from a 12-dimension web research sweep + adversarial verification. Use this for curriculum, daily-practice, and copy. Cite nothing copyrighted verbatim — the milestone ORDER is fact (not copyrightable); author your own wording.

## The #1 problem to solve: rhythm & timing
Most-cited beginner failure; implicated in ~90% dropout in first 90 days. Symptoms: hesitating between chord changes, rushing easy parts, inconsistent strumming. It is a SEPARATE skill from finger dexterity and must be trained explicitly from day 1.
**Proven fix protocol (bake into daily module + tutor advice):**
1. Develop rhythm AWAY from guitar first — clap & count.
2. Count subdivisions OUT LOUD with metronome @~60 BPM 4/4: eighths "1-and-2-and…", sixteenths "1-e-and-a".
3. Play SLOW & clean; raise tempo only +3–5 BPM once flawless. Accuracy > speed.
4. "Subdivision ladder" — keep tempo constant, change subdivision.
5. Metronome on beats 2 & 4; eventually click only on the beat, you fill subdivisions.

## Acoustic ladder (beginner→intermediate→advanced)
0. Setup & body mechanics — posture, pick grip, fretting thumb BEHIND neck, fingertips near fret. (wk1; calluses 2–4 wk)
1. First open chords + first song — order A, D → E, Am, Dm, Em → C, G. Play a 2-chord song wk1. (wk1–4)
2. Chord-change FLUENCY — "one-minute changes," target ~60/min per pair. Gate before adding complexity. (wk2–8)
3. Strumming patterns — all-downs → D-DU-UDU eighth patterns; practice several w/ metronome. (wk3–10)
4. **Deliberate RHYTHM training** (the protocol above). First-class, ongoing.
5. F chord & barre chords — the "wall." Recognizable 4–8 wk; natural 3–6 mo. Teach partial-F first. (mo2–6)
6. Travis / fingerstyle picking. (intermediate)
7. Capo (play any key before barre mastery). 
8. Theory ladder: intervals → keys → 7th chords → CAGED → circle of fifths.
9. Intermediate consolidation → advanced repertoire.

## Electric ladder (forks from acoustic at "strumming")
- Power chords + palm muting → alternate picking (Troy Grady mechanics) → string bending & vibrato (taught SEPARATELY, then combined) → legato (hammer-on/pull-off) → pentatonic box 1 → all 5 boxes → CAGED overlay → modes → blues-first soloing → economy/escape-motion picking → genre tracks (metal gallops/tremolo, funk 16ths).
- Gear concepts that change practice: amp, gain/distortion, effects. Tell learners to REDUCE gain/effects when doing pitch feedback.

## Song sequencing rule
Sequence songs by **chord count + barre requirement**, NOT genre: 2-chord → 3-chord → 4-chord (I–V–vi–IV) → barre-required → capo → fingerpicked.

## Daily practice templates
**Beginner ~20–25 min:** warmup 3m → spider 5m (@50–60 BPM, one note per click) → one-minute changes 4m (log count) → strumming 3m → song(s) 8–10m.
**Intermediate ~40–45 min:** two 25-min blocks + 5-min stretch. Push-tempo speed trainer (start 70–80% of ceiling, +5 BPM only after 3 clean reps) → 3-note-per-string scale sequences → subdivision-ladder rhythm drills → surgical deliberate practice on the hardest 4 bars.
**Retention:** streak loop with ONE "streak freeze" allowed per week. **RSI guardrails:** 25-min-on / 5-off, light grip, stop on pain.

## 爬格子 / Spider exercise (interactive module)
Chromatic 1-2-3-4 finger independence. Base: on each string play frets 1-2-3-4 (fingers index-middle-ring-pinky), ascend strings low→high, then descend 4-3-2-1 high→low. One note per metronome click. Variants/permutations: 1-3-2-4, 1-4-2-3, 2-4-1-3, etc. (6 useful permutations). Start ~50–60 BPM; raise +5 only when clean. UI: show which string/fret/finger, click with metronome, track best clean BPM.

## Tuning presets (tuner)
- Standard: E2 A2 D3 G3 B3 E4
- Drop D: D2 A2 D3 G3 B3 E4
- DADGAD: D2 A2 D3 G3 A3 D4
- Open G: D2 G2 D3 G3 B3 D4
- Half-step down: Eb2 Ab2 Db3 Gb3 Bb3 Eb4
Reference A=440 Hz. Show cents deviation; ±3¢ = in tune (green).

## AI tutor design
Two-tier (full vision): deterministic on-device real-time cues + LLM coaching at musical boundaries. **MVP = chat tier only**: send compact context JSON (page, song, bar, tempo, instrument, recent lessons, lang) + history to Gemini; it returns targeted, practical, bilingual coaching. Persona: encouraging but precise guitar teacher; gives concrete drills; references the user's current context; answers in the user's selected language. Avoid hallucinated tablature — when unsure about exact fingering, give method not fabricated specifics.

## Gemini API notes (verify current specifics at build time)
- Endpoint: `https://generativelanguage.googleapis.com/v1beta/models/<MODEL>:generateContent?key=API_KEY` (or header `x-goog-api-key`).
- Use a current **flash** model for chat (fast, generous free tier). VERIFY exact model id via web search when building (model names change; e.g. `gemini-2.5-flash` / `gemini-flash-latest`). Make it a const, easy to swap.
- Request body: `{ "system_instruction": {"parts":[{"text": <persona+context>}]}, "contents": [{"role":"user"|"model","parts":[{"text":...}]}] }`.
- Parse `candidates[0].content.parts[*].text`.
- Free tier is generous (user's choice) — but still keep calls at message granularity, never per-frame.

## Verified DON'Ts
- Don't route mic capture through alphaTab/Web Audio expecting tight latency (fine for tuner; not for play-along scoring — that's post-MVP native).
- Don't bundle GPL soundfonts (FlameStudios). Use alphaTab's shipped sonivox.sf3.
- Don't scrape/bundle copyrighted tabs. alphaTex/PD/original only.
- Don't promise live chord scoring on distorted electric.
- Don't put volatile state inside a cached LLM prefix (N/A for MVP non-cached, but keep in mind).
