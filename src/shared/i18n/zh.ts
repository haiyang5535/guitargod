// Chinese resources. Foundation seeds nav + common + per-feature title/subtitle.
// FEATURE TEAMS: append your own keys INSIDE your feature's object literal below.
// Append only — never delete or rename another namespace's keys.

export const nav = {
  player: "练习",
  tuner: "调音器",
  metronome: "节拍器",
  chords: "和弦",
  roadmap: "路线图",
  tutor: "AI 导师",
} as const;

export const common = {
  appName: "GuitarGod",
  language: "语言",
  english: "English",
  chinese: "中文",
  acoustic: "木吉他",
  electric: "电吉他",
  play: "播放",
  pause: "暂停",
  stop: "停止",
  loading: "加载中…",
  search: "搜索",
  start: "开始",
  comingTogether: "该功能正在搭建中…",
} as const;

export const player = {
  title: "练习 / 曲谱播放器",
  subtitle: "加载曲目，跟随曲谱，一起弹奏。",
} as const;

export const tuner = {
  title: "调音器",
  subtitle: "通过实时音高检测调音。",
} as const;

export const metronome = {
  title: "节拍器",
  subtitle: "用稳定的节拍锁定你的节奏。",
} as const;

export const chords = {
  title: "和弦",
  subtitle: "浏览和弦按法与指法图。",
} as const;

export const roadmap = {
  title: "路线图与每日练习",
  subtitle: "从第一个和弦到流畅演奏的进阶之路。",
} as const;

export const tutor = {
  title: "AI 导师",
  subtitle: "随时提问——结合你当前的练习内容。",
} as const;

export const zh = {
  nav,
  common,
  player,
  tuner,
  metronome,
  chords,
  roadmap,
  tutor,
} as const;

export default zh;
