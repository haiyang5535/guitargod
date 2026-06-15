// Tuner-owned i18n strings. Registered onto the shared i18next instance via
// addResourceBundle with deepMerge so the foundation's tuner.title/subtitle keys
// are preserved. Imported for side effects at the top of TunerPage.
import i18n from "../../shared/i18n";

const en = {
  tuner: {
    heading: "Chromatic Tuner",
    singleNote: "Single-note tuner",
    reference: "Reference A = 440 Hz",
    tuning: "Tuning",
    start: "Start mic",
    stop: "Stop",
    listening: "Listening…",
    idle: "Press Start and play one string",
    play: "Play a single string",
    note: "Note",
    frequency: "Frequency",
    deviation: "Cents",
    inTune: "In tune",
    flat: "Flat — tune up",
    sharp: "Sharp — tune down",
    flatShort: "♭",
    sharpShort: "♯",
    targets: "Target strings",
    tunings: {
      standard: "Standard",
      dropD: "Drop D",
      dadgad: "DADGAD",
      openG: "Open G",
      halfStepDown: "Half-step down",
    },
    errors: {
      "permission-denied":
        "Microphone access was blocked. Allow mic access in your settings, then press Start again.",
      "no-device":
        "No microphone was found. Connect a mic and try again.",
      unsupported:
        "Microphone capture is not available in this environment.",
      unknown: "Could not start the microphone. Please try again.",
    },
  },
};

const zh = {
  tuner: {
    heading: "半音调音器",
    singleNote: "单音调音器",
    reference: "参考音 A = 440 Hz",
    tuning: "调弦",
    start: "开启麦克风",
    stop: "停止",
    listening: "聆听中…",
    idle: "点击开始并弹奏一根弦",
    play: "请弹奏单根琴弦",
    note: "音名",
    frequency: "频率",
    deviation: "音分",
    inTune: "已准音",
    flat: "偏低 — 调高",
    sharp: "偏高 — 调低",
    flatShort: "♭",
    sharpShort: "♯",
    targets: "目标音",
    tunings: {
      standard: "标准调弦",
      dropD: "Drop D",
      dadgad: "DADGAD",
      openG: "开放 G",
      halfStepDown: "降半音",
    },
    errors: {
      "permission-denied":
        "麦克风访问被拒绝。请在系统设置中允许麦克风访问后重新点击开始。",
      "no-device": "未检测到麦克风。请连接麦克风后重试。",
      unsupported: "当前环境不支持麦克风采集。",
      unknown: "无法启动麦克风，请重试。",
    },
  },
};

// deepMerge=true, overwrite=true so we extend the namespace without clobbering
// the foundation-seeded tuner.title / tuner.subtitle.
i18n.addResourceBundle("en", "translation", en, true, true);
i18n.addResourceBundle("zh", "translation", zh, true, true);
