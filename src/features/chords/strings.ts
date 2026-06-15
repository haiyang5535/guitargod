// Chords feature i18n. We deep-merge extra `chords.*` keys onto the existing
// `translation` namespace on the configured i18next instance, WITHOUT overwriting
// the foundation-seeded `chords.title` / `chords.subtitle` keys (deep=true,
// overwrite=false). Import this once, at the top of ChordsPage.
import i18n from "../../shared/i18n";

const en = {
  chords: {
    searchPlaceholder: "Search chords (e.g. Am, G7, F)…",
    type: {
      all: "All",
      open: "Open",
      barre: "Barre",
      power: "Power",
      "7th": "7th",
    },
    instrument: {
      all: "All",
      acoustic: "Acoustic",
      electric: "Electric",
    },
    notes: "Notes",
    empty: "No chords match your filters.",
    count_one: "{{count}} chord",
    count_other: "{{count}} chords",
    filterType: "Chord type",
    filterInstrument: "Instrument",
  },
};

const zh = {
  chords: {
    searchPlaceholder: "搜索和弦（如 Am、G7、F）…",
    type: {
      all: "全部",
      open: "开放",
      barre: "横按",
      power: "强力",
      "7th": "七和弦",
    },
    instrument: {
      all: "全部",
      acoustic: "木吉他",
      electric: "电吉他",
    },
    notes: "音符",
    empty: "没有符合筛选条件的和弦。",
    count_one: "{{count}} 个和弦",
    count_other: "{{count}} 个和弦",
    filterType: "和弦类型",
    filterInstrument: "乐器",
  },
};

// deep = true  -> merge into existing nested `chords` object
// overwrite = false -> keep foundation's title/subtitle if already present
i18n.addResourceBundle("en", "translation", en, true, false);
i18n.addResourceBundle("zh", "translation", zh, true, false);
