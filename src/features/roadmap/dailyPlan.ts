// Daily-session generator for the Roadmap. Owned by the Roadmap team.
//
// Produces a structured practice session (Warmup → Technique → Repertoire) per the
// templates in docs/RESEARCH.md:
//   Beginner ~20–25 min: warmup 3 → spider 5 (@50–60 BPM, one note/click)
//                         → one-minute changes 4 → strumming 3 → song(s) 8–10
//   Intermediate ~40–45 min: two ~25-min blocks + 5-min stretch. Push-tempo speed
//                         trainer (start 70–80% of ceiling, +5 BPM only after 3
//                         clean reps) → 3-note-per-string scale sequences
//                         → subdivision-ladder rhythm drills → surgical deliberate
//                         practice on the hardest 4 bars.
// Rhythm/timing is a recurring first-class block in every plan.

export type PlanLevel = "beginner" | "intermediate";

/** Where a block belongs in the session arc. */
export type PlanSection = "warmup" | "technique" | "repertoire";

export interface PlanBlock {
  /** Stable key. "spider" signals the page to embed the interactive trainer. */
  key: string;
  section: PlanSection;
  titleEn: string;
  titleZh: string;
  minutes: number;
  descEn: string;
  descZh: string;
}

export interface DailyPlan {
  level: PlanLevel;
  totalMinutes: number;
  blocks: PlanBlock[];
}

const BEGINNER_BLOCKS: PlanBlock[] = [
  {
    key: "warmup",
    section: "warmup",
    titleEn: "Warmup",
    titleZh: "热身",
    minutes: 3,
    descEn:
      "Loosen up: roll the wrists, slow chromatic runs, light grip. Stop on any pain — no pushing through.",
    descZh:
      "放松：转动手腕、缓慢的半音跑动、轻握。一旦疼痛就停——不要硬撑。",
  },
  {
    key: "spider",
    section: "technique",
    titleEn: "Spider exercise / 爬格子",
    titleZh: "爬格子",
    minutes: 5,
    descEn:
      "Chromatic 1-2-3-4 finger independence — one note per metronome click at ~50–60 BPM. Use the trainer below.",
    descZh:
      "半音 1-2-3-4 手指独立性——节拍器每响一下弹一个音，约 50–60 BPM。使用下方的训练器。",
  },
  {
    key: "one-minute-changes",
    section: "technique",
    titleEn: "One-minute chord changes",
    titleZh: "一分钟换和弦",
    minutes: 4,
    descEn:
      "Pick a chord pair, time 60 seconds, count clean changes, log the number. Beat yesterday by one.",
    descZh:
      "选一对和弦，计时 60 秒，数干净切换次数并记录。比昨天多换一次就好。",
  },
  {
    key: "strumming",
    section: "technique",
    titleEn: "Strumming with metronome",
    titleZh: "跟节拍器扫弦",
    minutes: 3,
    descEn:
      "Lock one strum pattern to the click. Keep the strumming hand moving even on the rests.",
    descZh:
      "把一个扫弦型锁在节拍上。即使遇到休止，也保持扫弦手的摆动。",
  },
  {
    key: "repertoire",
    section: "repertoire",
    titleEn: "Song(s)",
    titleZh: "练歌",
    minutes: 10,
    descEn:
      "Play a real song you enjoy. Slow enough to stay clean — music is the point, and it builds the streak.",
    descZh:
      "弹一首你喜欢的真实歌曲。慢到能保持干净——做音乐才是目的，也能延续连续打卡。",
  },
];

const INTERMEDIATE_BLOCKS: PlanBlock[] = [
  {
    key: "warmup",
    section: "warmup",
    titleEn: "Warmup & spider",
    titleZh: "热身与爬格子",
    minutes: 6,
    descEn:
      "Spider exercise to wake the hands — one note per click. Use the trainer below and nudge BPM only when clean.",
    descZh:
      "用爬格子唤醒双手——每拍一个音。使用下方训练器，干净后再小幅提速。",
  },
  {
    key: "speed-trainer",
    section: "technique",
    titleEn: "Push-tempo speed trainer",
    titleZh: "推速训练",
    minutes: 12,
    descEn:
      "Start at 70–80% of your ceiling. Raise +5 BPM ONLY after 3 clean reps in a row. Accuracy gates speed.",
    descZh:
      "从你上限的 70–80% 开始。只有连续 3 次干净后才 +5 BPM。准确度决定提速。",
  },
  {
    key: "scale-sequences",
    section: "technique",
    titleEn: "3-note-per-string scale sequences",
    titleZh: "每弦三音音阶模进",
    minutes: 8,
    descEn:
      "Run a 3-note-per-string pattern in sequences (3s, 4s) with strict alternate picking, locked to the metronome.",
    descZh:
      "用严格交替拨弦跑每弦三音的模进（三连、四连），全程锁在节拍器上。",
  },
  {
    key: "rhythm-ladder",
    section: "technique",
    titleEn: "Subdivision-ladder rhythm drill",
    titleZh: "细分阶梯节奏练习",
    minutes: 6,
    descEn:
      "Hold one tempo, cycle eighths → triplets → sixteenths, counting out loud. Timing trained on its own, every day.",
    descZh:
      "保持一个速度，循环八分→三连→十六分，并大声数拍。节奏每天单独训练。",
  },
  {
    key: "deliberate",
    section: "repertoire",
    titleEn: "Surgical practice: hardest 4 bars",
    titleZh: "外科式练习：最难的 4 小节",
    minutes: 8,
    descEn:
      "Isolate the 4 hardest bars of your current piece. Loop slowly, fix one problem, then speed up gradually.",
    descZh:
      "隔离当前曲子最难的 4 小节。慢速循环，解决一个问题，再逐步提速。",
  },
  {
    key: "repertoire",
    section: "repertoire",
    titleEn: "Full run-through",
    titleZh: "完整通弹",
    minutes: 5,
    descEn:
      "Play the whole piece end to end at a tempo you can keep clean. Then stretch — 25 on, 5 off.",
    descZh:
      "用能保持干净的速度从头到尾通弹一遍。然后拉伸——练 25 分钟、休 5 分钟。",
  },
];

/** Build today's session for the chosen level. */
export function generateDailyPlan(level: PlanLevel): DailyPlan {
  const blocks = level === "beginner" ? BEGINNER_BLOCKS : INTERMEDIATE_BLOCKS;
  const totalMinutes = blocks.reduce((n, b) => n + b.minutes, 0);
  return { level, totalMinutes, blocks };
}
