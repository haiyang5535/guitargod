// Metronome feature i18n strings. Owned by the Metronome team.
// Registered onto the shared i18next instance via addResourceBundle. We deep-merge
// into the default `translation` namespace WITHOUT overwriting the foundation-seeded
// metronome.title / metronome.subtitle keys (deep: true, overwrite: false).
import i18n from "../../shared/i18n";

const en = {
  metronome: {
    bpm: "BPM",
    tempo: "Tempo",
    timeSignature: "Time signature",
    subdivision: "Subdivision",
    accentFirst: "Accent beat 1",
    start: "Start",
    stop: "Stop",
    tapTempo: "Tap tempo",
    tapHint: "Keep tapping…",
    beat: "Beat",
    decrease: "Decrease BPM",
    increase: "Increase BPM",
    running: "Running",
    stopped: "Stopped",
    sub1: "1/4",
    sub2: "1/8",
    sub3: "Triplet",
    sub4: "1/16",
  },
} as const;

const zh = {
  metronome: {
    bpm: "BPM",
    tempo: "速度",
    timeSignature: "拍号",
    subdivision: "细分",
    accentFirst: "强调第一拍",
    start: "开始",
    stop: "停止",
    tapTempo: "点击测速",
    tapHint: "继续点击…",
    beat: "拍",
    decrease: "降低 BPM",
    increase: "提高 BPM",
    running: "运行中",
    stopped: "已停止",
    sub1: "1/4",
    sub2: "1/8",
    sub3: "三连音",
    sub4: "1/16",
  },
} as const;

// deep + no-overwrite so we don't clobber the foundation's metronome.title/subtitle.
i18n.addResourceBundle("en", "translation", en, true, false);
i18n.addResourceBundle("zh", "translation", zh, true, false);
