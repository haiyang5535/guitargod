// AI Tutor i18n. The tutor team owns this file. It registers the {tutor:{...}}
// keys it needs onto the shared i18next instance via addResourceBundle, WITHOUT
// touching the foundation-owned en.ts / zh.ts. Foundation already seeds
// tutor.title + tutor.subtitle; addResourceBundle with deep+overwrite merges
// these extra keys alongside those.
import i18n from "../../shared/i18n";

const en = {
  inputPlaceholder: "Ask your guitar tutor…",
  send: "Send",
  thinking: "Tutor is thinking…",
  emptyTitle: "Your AI guitar tutor",
  emptyHint:
    "Ask anything about technique, practice, or theory. I see what you're working on right now.",
  suggestionsTitle: "Try asking",
  errorTitle: "Couldn't reach the tutor",
  retry: "Retry",
  you: "You",
  tutorName: "Tutor",
  inputHint: "Enter to send · Shift+Enter for a new line",
  suggestTiming: "How do I fix my timing?",
  suggestPractice: "What should I practice today?",
  suggestBarre: "Explain barre chords",
} as const;

const zh = {
  inputPlaceholder: "向你的吉他导师提问……",
  send: "发送",
  thinking: "导师思考中……",
  emptyTitle: "你的 AI 吉他导师",
  emptyHint: "技术、练习或乐理，尽管问。我知道你此刻正在练什么。",
  suggestionsTitle: "试试问",
  errorTitle: "无法连接导师",
  retry: "重试",
  you: "你",
  tutorName: "导师",
  inputHint: "回车发送 · Shift+回车换行",
  suggestTiming: "怎么改善我的节奏感？",
  suggestPractice: "我今天该练什么？",
  suggestBarre: "讲讲横按和弦",
} as const;

// deep + overwrite=false: merge under the existing `tutor` namespace, keep the
// foundation's title/subtitle, never clobber other namespaces.
i18n.addResourceBundle("en", "translation", { tutor: en }, true, false);
i18n.addResourceBundle("zh", "translation", { tutor: zh }, true, false);

export {};
