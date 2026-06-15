// Roadmap feature i18n strings. Owned by the Roadmap team.
// Registered onto the shared i18next instance via addResourceBundle. Deep-merged
// into the default `translation` namespace WITHOUT overwriting the foundation-seeded
// roadmap.title / roadmap.subtitle keys (deep: true, overwrite: false).
import i18n from "../../shared/i18n";

const en = {
  roadmap: {
    // Ladder chrome
    acoustic: "Acoustic",
    electric: "Electric",
    chooseLadder: "Choose your path",
    stageBeginner: "Beginner",
    stageIntermediate: "Intermediate",
    stageAdvanced: "Advanced",
    lessonsComplete: "{{done}}/{{total}} done",
    rhythmTrack: "Rhythm",
    markDone: "Mark lesson complete",
    // Today's practice
    todayTitle: "Today's Practice",
    todaySubtitle: "Warmup → Technique → Repertoire",
    levelBeginner: "Beginner",
    levelIntermediate: "Intermediate",
    sectionWarmup: "Warmup",
    sectionTechnique: "Technique",
    sectionRepertoire: "Repertoire",
    minutes: "{{count}} min",
    totalTime: "~{{count}} min total",
    // Streak
    streak: "Streak",
    days_one: "{{count}} day",
    days_other: "{{count}} days",
    practicedToday: "I practiced today",
    practicedAlready: "Logged for today ✓",
    streakHint: "One streak freeze allowed per week — life happens.",
    // Spider trainer
    spiderTitle: "Spider exercise / 爬格子",
    spiderDesc:
      "Chromatic 1-2-3-4 finger independence. One note per click. Start ~50–60 BPM, raise +5 only when clean.",
    variant: "Pattern",
    bpm: "BPM",
    start: "Start",
    stop: "Stop",
    string: "String",
    fret: "Fret",
    finger: "Finger",
    ascending: "Ascending",
    descending: "Descending",
    saveBest: "Save best clean BPM",
    bestBpm: "Best clean",
    noBest: "—",
    fingerIndex: "Index (1)",
    fingerMiddle: "Middle (2)",
    fingerRing: "Ring (3)",
    fingerPinky: "Pinky (4)",
  },
} as const;

const zh = {
  roadmap: {
    acoustic: "民谣/原声",
    electric: "电吉他",
    chooseLadder: "选择你的路线",
    stageBeginner: "入门",
    stageIntermediate: "进阶",
    stageAdvanced: "高级",
    lessonsComplete: "已完成 {{done}}/{{total}}",
    rhythmTrack: "节奏",
    markDone: "标记课程完成",
    todayTitle: "今日练习",
    todaySubtitle: "热身 → 技巧 → 曲目",
    levelBeginner: "入门",
    levelIntermediate: "进阶",
    sectionWarmup: "热身",
    sectionTechnique: "技巧",
    sectionRepertoire: "曲目",
    minutes: "{{count}} 分钟",
    totalTime: "约 {{count}} 分钟",
    streak: "连续打卡",
    days_one: "{{count}} 天",
    days_other: "{{count}} 天",
    practicedToday: "我今天练习了",
    practicedAlready: "今日已打卡 ✓",
    streakHint: "每周允许一次“连续保护”——生活总有意外。",
    spiderTitle: "爬格子",
    spiderDesc:
      "半音 1-2-3-4 手指独立性。每拍一个音。从约 50–60 BPM 开始，干净后再 +5。",
    variant: "指序",
    bpm: "BPM",
    start: "开始",
    stop: "停止",
    string: "弦",
    fret: "品",
    finger: "手指",
    ascending: "上行",
    descending: "下行",
    saveBest: "保存最佳干净 BPM",
    bestBpm: "最佳",
    noBest: "—",
    fingerIndex: "食指 (1)",
    fingerMiddle: "中指 (2)",
    fingerRing: "无名指 (3)",
    fingerPinky: "小指 (4)",
  },
} as const;

// deep + no-overwrite so we keep the foundation's roadmap.title/subtitle.
i18n.addResourceBundle("en", "translation", en, true, false);
i18n.addResourceBundle("zh", "translation", zh, true, false);
