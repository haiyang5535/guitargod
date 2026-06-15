// Player-feature i18n strings. Registered at import time onto the shared
// i18next instance so we never edit the shared en.ts / zh.ts files.
// Import this module for its side effect at the top of PlayerPage.
import i18n from "../../shared/i18n";

const en = {
  player: {
    title: "Tab Player",
    subtitle: "Render tab + notation, follow the cursor, loop and drill.",
    transport: "Transport",
    play: "Play",
    pause: "Pause",
    stop: "Stop",
    tempo: "Tempo",
    tempoOf: "of base",
    loop: "AB Loop",
    countIn: "Count-in",
    metronome: "Metronome",
    songs: "Songs",
    tracks: "Tracks",
    mute: "Mute",
    solo: "Solo",
    importFile: "Import file",
    importHint: "Open a .gp / .gp5 / .gpx / MusicXML file",
    bar: "Bar",
    beat: "Beat",
    bpm: "BPM",
    loading: "Loading engine…",
    loadError: "Could not start the player engine.",
    importError: "Could not read that file.",
    noScore: "Pick a song or import a file to begin.",
    acoustic: "Acoustic",
    electric: "Electric",
    instrument: "Instrument",
    audioReady: "Audio ready",
    audioOff: "Render only",
  },
};

const zh = {
  player: {
    title: "谱播放器",
    subtitle: "渲染六线谱与五线谱，跟随游标，循环精练。",
    transport: "控制",
    play: "播放",
    pause: "暂停",
    stop: "停止",
    tempo: "速度",
    tempoOf: "原速",
    loop: "AB 循环",
    countIn: "预备拍",
    metronome: "节拍器",
    songs: "曲目",
    tracks: "轨道",
    mute: "静音",
    solo: "独奏",
    importFile: "导入文件",
    importHint: "打开 .gp / .gp5 / .gpx / MusicXML 文件",
    bar: "小节",
    beat: "拍",
    bpm: "BPM",
    loading: "引擎加载中…",
    loadError: "无法启动播放引擎。",
    importError: "无法读取该文件。",
    noScore: "选择一首曲目或导入文件以开始。",
    acoustic: "木吉他",
    electric: "电吉他",
    instrument: "乐器",
    audioReady: "音频就绪",
    audioOff: "仅渲染",
  },
};

// deep=true, overwrite=true — additive, keyed under the `player` namespace prefix.
i18n.addResourceBundle("en", "translation", en, true, true);
i18n.addResourceBundle("zh", "translation", zh, true, true);

export {};
