// AI Tutor — chat interface backed by Gemini (via the Rust `ai_chat` command).
// The tutor team OWNS this file (overwrites the foundation placeholder).
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useT } from "../../shared/i18n";
import { useStore } from "../../shared/store";
import { Panel, Button } from "../../shared/ui";
import { chat, type ChatMessage } from "./geminiClient";
import "./strings"; // registers the {tutor:{...}} i18n bundle

interface UiMessage {
  role: "user" | "model";
  content: string;
}

export default function TutorPage() {
  const { t } = useT();
  const tutorContext = useStore((s) => s.tutorContext);
  const instrument = useStore((s) => s.player.instrument);

  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Acoustic = amber accent, electric = red accent-2 — matches the design tokens.
  // NOTE: full literal class strings (not interpolated) so Tailwind v4's JIT
  // scanner keeps them.
  const isElectric = instrument === "electric";
  const accentText = isElectric ? "text-accent-2" : "text-accent";
  const accentDot = isElectric ? "bg-accent-2" : "bg-accent";
  const bubbleAccent = isElectric ? "bg-accent-2" : "bg-accent";

  // Keep the message list pinned to the latest message / loading indicator.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      setError(null);
      setInput("");

      const userMsg: UiMessage = { role: "user", content: trimmed };
      // History sent to the model = everything so far + the new user turn.
      const history: ChatMessage[] = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      setMessages((prev) => [...prev, userMsg]);
      setLoading(true);

      try {
        const context = tutorContext();
        const reply = await chat(history, context);
        setMessages((prev) => [...prev, { role: "model", content: reply }]);
      } catch (e) {
        // Surface the backend error string; restore the input so it isn't lost.
        const msg = typeof e === "string" ? e : (e as Error)?.message ?? String(e);
        setError(msg);
        setInput(trimmed);
        // Drop the optimistic user message so retry doesn't duplicate it.
        setMessages((prev) => prev.slice(0, -1));
      } finally {
        setLoading(false);
        inputRef.current?.focus();
      }
    },
    [loading, messages, tutorContext],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(input);
    }
  };

  const suggestions = [
    t("tutor.suggestTiming"),
    t("tutor.suggestPractice"),
    t("tutor.suggestBarre"),
  ];

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-full flex-col gap-3">
      <header className="shrink-0">
        <h1 className="text-2xl font-semibold">{t("tutor.title")}</h1>
        <p className="text-sm text-muted">{t("tutor.subtitle")}</p>
      </header>

      <Panel className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Message list */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-4 overflow-y-auto p-4"
          role="log"
          aria-live="polite"
        >
          {isEmpty ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className={`text-lg font-semibold ${accentText}`}>
                {t("tutor.emptyTitle")}
              </div>
              <p className="max-w-md text-sm text-muted">
                {t("tutor.emptyHint")}
              </p>
            </div>
          ) : (
            messages.map((m, i) => (
              <MessageBubble
                key={i}
                msg={m}
                bubbleAccent={bubbleAccent}
                youLabel={t("tutor.you")}
                tutorLabel={t("tutor.tutorName")}
              />
            ))
          )}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted">
              <span
                className={`inline-block h-2 w-2 animate-pulse rounded-full ${accentDot}`}
              />
              {t("tutor.thinking")}
            </div>
          )}
        </div>

        {/* Error banner */}
        {error && (
          <div className="mx-4 mb-2 flex items-start justify-between gap-3 rounded-lg border border-bad/40 bg-bad/10 p-3 text-sm">
            <div className="min-w-0">
              <div className="font-medium text-bad">{t("tutor.errorTitle")}</div>
              <div className="mt-0.5 break-words text-muted">{error}</div>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => void send(input)}
              disabled={loading || !input.trim()}
            >
              {t("tutor.retry")}
            </Button>
          </div>
        )}

        {/* Suggestion chips */}
        <div className="flex flex-wrap gap-2 px-4 pb-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void send(s)}
              disabled={loading}
              className="rounded-full border border-border bg-panel-2 px-3 py-1.5 text-xs text-muted transition hover:border-border hover:text-text disabled:opacity-50 disabled:pointer-events-none"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Composer */}
        <div className="border-t border-border p-3">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder={t("tutor.inputPlaceholder")}
              className="max-h-40 min-h-[2.5rem] flex-1 resize-none rounded-lg border border-border bg-panel-2 px-3 py-2 text-sm text-text placeholder:text-muted focus:border-border focus:outline-none"
            />
            <Button
              onClick={() => void send(input)}
              disabled={loading || !input.trim()}
            >
              {t("tutor.send")}
            </Button>
          </div>
          <p className="mt-1.5 text-[11px] text-muted">{t("tutor.inputHint")}</p>
        </div>
      </Panel>
    </div>
  );
}

function MessageBubble({
  msg,
  bubbleAccent,
  youLabel,
  tutorLabel,
}: {
  msg: UiMessage;
  bubbleAccent: string;
  youLabel: string;
  tutorLabel: string;
}) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
      <span className="mb-1 px-1 text-[11px] text-muted">
        {isUser ? youLabel : tutorLabel}
      </span>
      <div
        className={
          isUser
            ? `max-w-[85%] rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm text-bg ${bubbleAccent}`
            : "max-w-[85%] rounded-2xl rounded-tl-sm border border-border bg-panel-2 px-4 py-2.5 text-sm text-text"
        }
      >
        <span className="whitespace-pre-wrap">{msg.content}</span>
      </div>
    </div>
  );
}
