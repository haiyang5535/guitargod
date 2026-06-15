// Curriculum data for the Roadmap. Owned by the Roadmap team.
//
// Faithfully encodes the ACOUSTIC and ELECTRIC ladders from docs/RESEARCH.md as
// structured data. Lesson titles/descriptions are bilingual fields here (not i18n
// keys) so the curriculum stays a single self-contained, ordered source of truth.
//
// Ladder ORDER is the load-bearing fact (it is not copyrightable); the wording is
// authored fresh. Rhythm/timing appears as a recurring first-class skill in BOTH
// ladders — it is a separate skill from finger dexterity and is trained from day 1.

import type { Instrument } from "../../shared/types";

export type StageId = "beginner" | "intermediate" | "advanced";

/** Coarse skill tag — used for grouping/badges and to surface the rhythm track. */
export type Skill =
  | "setup"
  | "chords"
  | "changes"
  | "strumming"
  | "rhythm"
  | "barre"
  | "fingerstyle"
  | "capo"
  | "theory"
  | "repertoire"
  | "technique"
  | "picking"
  | "expression"
  | "legato"
  | "scales"
  | "soloing"
  | "genre";

export interface Lesson {
  /** Stable id used as the key in store.completedLessons. Never reuse/rename. */
  id: string;
  titleEn: string;
  titleZh: string;
  descEn: string;
  descZh: string;
  skill: Skill;
  instrument: Instrument;
}

export interface Stage {
  id: StageId;
  titleEn: string;
  titleZh: string;
  lessons: Lesson[];
}

export interface Ladder {
  instrument: Instrument;
  stages: Stage[];
}

/* -------------------------------------------------------------------------- */
/* ACOUSTIC LADDER                                                            */
/* setup → open chords (A,D,E,Am,Dm,Em,C,G) → change fluency → strumming →    */
/* deliberate rhythm → F/barre → fingerstyle → capo → theory → advanced       */
/* -------------------------------------------------------------------------- */

const acoustic: Ladder = {
  instrument: "acoustic",
  stages: [
    {
      id: "beginner",
      titleEn: "Beginner",
      titleZh: "入门",
      lessons: [
        {
          id: "ac-setup",
          titleEn: "Setup & body mechanics",
          titleZh: "持琴与身体机制",
          descEn:
            "Posture, pick grip, fretting thumb behind the neck, fingertips near the fret. Expect 2–4 weeks for calluses.",
          descZh:
            "坐姿、拨片握法、按弦拇指放在琴颈背后、指尖贴近品丝。茧通常 2–4 周长出。",
          skill: "setup",
          instrument: "acoustic",
        },
        {
          id: "ac-open-ade",
          titleEn: "First open chords: A, D, E",
          titleZh: "第一组开放和弦：A、D、E",
          descEn:
            "Your first three open chords. Play a simple 2-chord song this week — music from day one.",
          descZh:
            "你的前三个开放和弦。本周就用两个和弦弹一首简单的歌——第一天就开始做音乐。",
          skill: "chords",
          instrument: "acoustic",
        },
        {
          id: "ac-open-minor",
          titleEn: "Minor open chords: Am, Dm, Em",
          titleZh: "小调开放和弦：Am、Dm、Em",
          descEn:
            "Add the three core minor shapes. Em is the easiest chord on guitar — start there.",
          descZh: "加入三个核心小调指型。Em 是吉他上最简单的和弦——从它入手。",
          skill: "chords",
          instrument: "acoustic",
        },
        {
          id: "ac-open-cg",
          titleEn: "The big two: C and G",
          titleZh: "两大和弦：C 与 G",
          descEn:
            "C and G open the door to thousands of songs but ask for a bigger stretch. Take them slowly and cleanly.",
          descZh:
            "C 和 G 打开了成千上万首歌的大门，但跨度更大。慢慢来，干净地按响每根弦。",
          skill: "chords",
          instrument: "acoustic",
        },
        {
          id: "ac-rhythm-foundations",
          titleEn: "Rhythm foundations (away from the guitar)",
          titleZh: "节奏基础（先离开吉他）",
          descEn:
            "Rhythm is a SEPARATE skill — train it from day 1. Clap & count out loud with the metronome at ~60 BPM before you ever strum.",
          descZh:
            "节奏是一项独立技能——从第一天就练。先离开吉他，跟着 ~60 BPM 的节拍器拍手并大声数拍，再去扫弦。",
          skill: "rhythm",
          instrument: "acoustic",
        },
        {
          id: "ac-one-minute-changes",
          titleEn: "Chord-change fluency (one-minute changes)",
          titleZh: "和弦切换流畅度（一分钟换和弦）",
          descEn:
            "Time how many clean changes you make in 60 seconds for a chord pair. Target ~60/min before adding complexity. This gate matters.",
          descZh:
            "计时统计 60 秒内一对和弦能干净切换多少次。在增加难度前，目标约 60 次/分钟。这道关卡很关键。",
          skill: "changes",
          instrument: "acoustic",
        },
        {
          id: "ac-strumming-downs",
          titleEn: "Strumming: all-downs to a groove",
          titleZh: "扫弦：从全下扫到律动",
          descEn:
            "Start with steady down-strums locked to the metronome, keeping the strumming hand moving even on rests.",
          descZh:
            "从锁在节拍器上的稳定下扫开始，即使休止也保持扫弦手的摆动。",
          skill: "strumming",
          instrument: "acoustic",
        },
      ],
    },
    {
      id: "intermediate",
      titleEn: "Intermediate",
      titleZh: "进阶",
      lessons: [
        {
          id: "ac-strumming-patterns",
          titleEn: "Eighth-note strum patterns",
          titleZh: "八分音符扫弦型",
          descEn:
            "Move from all-downs to D-DU-UDU eighth-note patterns. Practice several with the metronome until they feel automatic.",
          descZh:
            "从全下扫进阶到 D-DU-UDU 八分音符型。配合节拍器练熟几种，直到下意识就能弹。",
          skill: "strumming",
          instrument: "acoustic",
        },
        {
          id: "ac-deliberate-rhythm",
          titleEn: "Deliberate rhythm training & subdivision ladder",
          titleZh: "刻意节奏训练与细分阶梯",
          descEn:
            "Count subdivisions out loud (1-and-2-and, 1-e-and-a). Hold tempo constant and change subdivision — the subdivision ladder. Accuracy over speed, always.",
          descZh:
            "大声数细分（1-and-2-and、1-e-and-a）。保持速度不变、切换细分——这就是细分阶梯。永远是准确优先于速度。",
          skill: "rhythm",
          instrument: "acoustic",
        },
        {
          id: "ac-partial-f",
          titleEn: "Partial F (the bridge to barre)",
          titleZh: "简化 F（通往横按的桥梁）",
          descEn:
            "Before full barre, learn the partial-F shape. It builds the finger strength and angle the full F needs.",
          descZh:
            "在完整横按之前先学简化 F 指型。它能练出完整 F 所需的指力和角度。",
          skill: "barre",
          instrument: "acoustic",
        },
        {
          id: "ac-barre-f",
          titleEn: "The F & barre chords — the wall",
          titleZh: "F 与横按和弦——那堵墙",
          descEn:
            "The famous wall. Recognizable in 4–8 weeks, natural in 3–6 months. Barre near the fret, roll the index slightly to its bony edge.",
          descZh:
            "著名的那堵墙。4–8 周能弹出形，3–6 个月才自然。横按贴近品丝，食指略向骨侧滚动。",
          skill: "barre",
          instrument: "acoustic",
        },
        {
          id: "ac-capo",
          titleEn: "Capo: play any key now",
          titleZh: "变调夹：现在就能弹任何调",
          descEn:
            "A capo lets you play in any key with open shapes before barre mastery — a shortcut to matching singers and songs.",
          descZh:
            "在掌握横按之前，变调夹让你用开放指型弹任何调——快速配合歌手与歌曲的捷径。",
          skill: "capo",
          instrument: "acoustic",
        },
        {
          id: "ac-fingerstyle",
          titleEn: "Travis & fingerstyle picking",
          titleZh: "Travis 与指弹拨弦",
          descEn:
            "Thumb keeps a steady bass while fingers pick the melody. Travis picking is the gateway to fingerstyle arrangements.",
          descZh:
            "拇指稳定弹奏低音，手指拨奏旋律。Travis 拨弦是通往指弹编曲的入口。",
          skill: "fingerstyle",
          instrument: "acoustic",
        },
        {
          id: "ac-theory-intervals-keys",
          titleEn: "Theory I: intervals & keys",
          titleZh: "乐理 I：音程与调",
          descEn:
            "Start the theory ladder: hear and name intervals, then understand what a key is and which chords belong to it.",
          descZh:
            "开启乐理阶梯：听辨并命名音程，再理解调是什么、哪些和弦属于这个调。",
          skill: "theory",
          instrument: "acoustic",
        },
      ],
    },
    {
      id: "advanced",
      titleEn: "Advanced",
      titleZh: "高级",
      lessons: [
        {
          id: "ac-theory-7ths",
          titleEn: "Theory II: 7th chords",
          titleZh: "乐理 II：七和弦",
          descEn:
            "Maj7, min7 and dominant 7 add color and motion. Learn where they live in a key and how they pull toward resolution.",
          descZh:
            "大七、小七与属七和弦带来色彩与动力。学习它们在调内的位置以及如何牵引解决。",
          skill: "theory",
          instrument: "acoustic",
        },
        {
          id: "ac-theory-caged",
          titleEn: "Theory III: CAGED system",
          titleZh: "乐理 III：CAGED 系统",
          descEn:
            "Five movable shapes (C-A-G-E-D) map any chord across the whole neck and connect chords to scales.",
          descZh:
            "五个可移动指型（C-A-G-E-D）把任意和弦铺满整个指板，并把和弦与音阶连起来。",
          skill: "theory",
          instrument: "acoustic",
        },
        {
          id: "ac-theory-circle",
          titleEn: "Theory IV: circle of fifths",
          titleZh: "乐理 IV：五度循环",
          descEn:
            "The map of key relationships. Use it to predict chord progressions, transpose, and find that 'one more' chord.",
          descZh:
            "调性关系的地图。用它预测和弦进行、转调，并找到那个“再来一个”的和弦。",
          skill: "theory",
          instrument: "acoustic",
        },
        {
          id: "ac-advanced-repertoire",
          titleEn: "Advanced repertoire & consolidation",
          titleZh: "高级曲目与巩固",
          descEn:
            "Bring it together on real pieces — barre-required and fingerpicked songs sequenced by difficulty, not genre.",
          descZh:
            "在真实作品中融会贯通——按难度（而非风格）排序的需横按与指弹曲目。",
          skill: "repertoire",
          instrument: "acoustic",
        },
      ],
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* ELECTRIC LADDER (forks from acoustic at "strumming")                       */
/* power chords/palm mute → alt picking → bends/vibrato → legato →            */
/* pentatonic box 1 → all 5 boxes → CAGED → modes → blues soloing → genres    */
/* -------------------------------------------------------------------------- */

const electric: Ladder = {
  instrument: "electric",
  stages: [
    {
      id: "beginner",
      titleEn: "Beginner",
      titleZh: "入门",
      lessons: [
        {
          id: "el-setup",
          titleEn: "Electric setup & gain discipline",
          titleZh: "电吉他设置与增益自律",
          descEn:
            "Amp, gain and effects change how practice sounds. Rule: REDUCE gain and effects whenever you need honest pitch feedback.",
          descZh:
            "音箱、增益与效果会改变练习的声音。原则：需要真实的音准反馈时，就调低增益与效果。",
          skill: "setup",
          instrument: "electric",
        },
        {
          id: "el-power-chords",
          titleEn: "Power chords & palm muting",
          titleZh: "强力和弦与闷音",
          descEn:
            "Two/three-note movable shapes plus right-hand palm muting — the rhythm engine of rock and metal.",
          descZh:
            "两到三音的可移动指型，加上右手掌闷——摇滚与金属的节奏引擎。",
          skill: "chords",
          instrument: "electric",
        },
        {
          id: "el-rhythm-foundations",
          titleEn: "Rhythm foundations (count out loud)",
          titleZh: "节奏基础（大声数拍）",
          descEn:
            "Timing is a first-class skill from day 1. Count subdivisions out loud at ~60 BPM; lock power-chord chugs to the click.",
          descZh:
            "从第一天起，节奏就是头等技能。在 ~60 BPM 大声数细分；把强力和弦的切音锁在节拍上。",
          skill: "rhythm",
          instrument: "electric",
        },
        {
          id: "el-alt-picking",
          titleEn: "Alternate picking mechanics",
          titleZh: "交替拨弦机制",
          descEn:
            "Down-up-down-up from the wrist/forearm. Build clean, even strokes slowly — efficient motion now prevents a speed wall later.",
          descZh:
            "来自手腕/前臂的下-上-下-上。慢练干净均匀的拨弦——现在高效的动作能避免日后撞上速度墙。",
          skill: "picking",
          instrument: "electric",
        },
      ],
    },
    {
      id: "intermediate",
      titleEn: "Intermediate",
      titleZh: "进阶",
      lessons: [
        {
          id: "el-bends-vibrato",
          titleEn: "String bending & vibrato",
          titleZh: "推弦与揉弦",
          descEn:
            "Taught SEPARATELY first, then combined. Bend to pitch (check against a fretted target), then add controlled vibrato.",
          descZh:
            "先分开教，再合并。把弦推到准确音高（用按弦目标音校对），再加入可控的揉弦。",
          skill: "expression",
          instrument: "electric",
        },
        {
          id: "el-legato",
          titleEn: "Legato: hammer-ons & pull-offs",
          titleZh: "连奏：击弦与勾弦",
          descEn:
            "Sound notes with the fretting hand alone. Legato builds smoothness and speed the pick can't reach on its own.",
          descZh:
            "仅用按弦手发声。连奏带来拨片无法单独实现的流畅与速度。",
          skill: "legato",
          instrument: "electric",
        },
        {
          id: "el-pentatonic-box1",
          titleEn: "Pentatonic box 1",
          titleZh: "五声音阶 Box 1",
          descEn:
            "The most-used scale shape in rock and blues. Memorize box 1 cold — it's the home base for your first solos.",
          descZh:
            "摇滚与布鲁斯中最常用的音阶指型。把 Box 1 背得滚瓜烂熟——它是你第一批独奏的大本营。",
          skill: "scales",
          instrument: "electric",
        },
        {
          id: "el-pentatonic-all-boxes",
          titleEn: "All 5 pentatonic boxes",
          titleZh: "五个五声音阶指型",
          descEn:
            "Connect boxes 1–5 so you can move freely up and down the neck instead of being trapped in one position.",
          descZh:
            "连接 Box 1–5，让你能在指板上自由上下移动，而不被困在一个把位。",
          skill: "scales",
          instrument: "electric",
        },
        {
          id: "el-rhythm-subdivision",
          titleEn: "Subdivision-ladder rhythm drills",
          titleZh: "细分阶梯节奏练习",
          descEn:
            "Hold one tempo and cycle eighths, triplets, sixteenths. Tightens picking-hand timing for gallops and 16th-note funk.",
          descZh:
            "保持一个速度，循环八分、三连、十六分。为加洛普与十六分放克收紧拨弦手的节奏。",
          skill: "rhythm",
          instrument: "electric",
        },
      ],
    },
    {
      id: "advanced",
      titleEn: "Advanced",
      titleZh: "高级",
      lessons: [
        {
          id: "el-caged-overlay",
          titleEn: "CAGED overlay on the neck",
          titleZh: "指板上的 CAGED 叠加",
          descEn:
            "Overlay CAGED chord shapes onto the pentatonic boxes so scales, arpeggios and chords share one mental map.",
          descZh:
            "把 CAGED 和弦指型叠加到五声音阶上，让音阶、琶音与和弦共享同一张心智地图。",
          skill: "theory",
          instrument: "electric",
        },
        {
          id: "el-modes",
          titleEn: "Modes",
          titleZh: "调式",
          descEn:
            "Dorian, Mixolydian, Phrygian and friends — each mode's color and the chords it sits over. Where sound meets theory.",
          descZh:
            "多利亚、混合利底亚、弗里几亚等等——每个调式的色彩以及它对应的和弦。声音与乐理在此相遇。",
          skill: "theory",
          instrument: "electric",
        },
        {
          id: "el-blues-soloing",
          titleEn: "Blues-first soloing",
          titleZh: "以布鲁斯为先的独奏",
          descEn:
            "Phrasing over a 12-bar blues: target chord tones, leave space, and tell a story instead of running scales.",
          descZh:
            "在 12 小节布鲁斯上的乐句：瞄准和弦音、留白，讲一个故事而不是机械跑音阶。",
          skill: "soloing",
          instrument: "electric",
        },
        {
          id: "el-economy-picking",
          titleEn: "Economy & escape-motion picking",
          titleZh: "经济拨弦与逃逸动作",
          descEn:
            "Advanced picking mechanics (Troy Grady's escape motions) that unlock real speed across string changes.",
          descZh:
            "高级拨弦机制（Troy Grady 的逃逸动作），在跨弦时解锁真正的速度。",
          skill: "picking",
          instrument: "electric",
        },
        {
          id: "el-genre-tracks",
          titleEn: "Genre tracks: metal & funk",
          titleZh: "风格专线：金属与放克",
          descEn:
            "Apply it all to style: metal gallops and tremolo picking, funk 16th-note muting and chord stabs.",
          descZh:
            "把一切应用到风格上：金属加洛普与轮拨，放克十六分闷音与和弦点奏。",
          skill: "genre",
          instrument: "electric",
        },
      ],
    },
  ],
};

export const LADDERS: Record<Instrument, Ladder> = {
  acoustic,
  electric,
};

/** Total lesson count for a ladder (for progress badges). */
export function lessonCount(instrument: Instrument): number {
  return LADDERS[instrument].stages.reduce(
    (n, s) => n + s.lessons.length,
    0,
  );
}
