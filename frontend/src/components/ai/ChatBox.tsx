"use client";

import React, { useEffect, useRef, useState } from "react";
import { ai, AiMeta, AiMode, AiSource, ChatTurn } from "@/lib/ai";
import { AiMetaLine } from "@/components/ai/AiMetaLine";

/** Open a lesson cited by the AI (the course page listens; other pages navigate). */
export function openLesson(s: AiSource) {
  const ev = new CustomEvent("lesson:open", { detail: s, cancelable: true });
  if (window.dispatchEvent(ev)) window.location.href = `/courses/${s.course_id}?lesson=${s.video_id}`;
}
import { AiText } from "@/components/ai/AiText";

interface ChatBoxProps {
  mode: Extract<AiMode, "tutor" | "guide" | "teachback">;
  /** Extra fields sent with every message (course_id, video_id...). */
  extra?: { course_id?: number; video_id?: number };
  placeholder?: string;
  suggestions?: string[];
  greeting?: string;
  className?: string;
  /** Clears the conversation when this changes (e.g. the selected lesson). */
  resetKey?: string | number;
  /** Called whenever the conversation changes (teach-back needs it to evaluate). */
  onHistory?: (history: ChatTurn[]) => void;
  loadingText?: string;
  /** First message shown as if the AI said it (also sent as history). */
  opener?: string;
}

export function ChatBox({
  mode,
  extra,
  placeholder,
  suggestions = [],
  greeting,
  className = "",
  resetKey,
  onHistory,
  loadingText = "Thinking...",
  opener,
}: ChatBoxProps) {
  const initial: ChatTurn[] = opener ? [{ role: "model", text: opener }] : [];
  const [history, setHistory] = useState<ChatTurn[]>(initial);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [metas, setMetas] = useState<Record<number, { meta?: AiMeta; sources?: AiSource[] }>>({});
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHistory(opener ? [{ role: "model", text: opener }] : []);
    setMetas({});
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  useEffect(() => {
    onHistory?.(history);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [history, loading]);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || loading) return;
    setInput("");
    setError(null);
    const before = history;
    setHistory([...before, { role: "user", text: message }]);
    setLoading(true);
    try {
      const res = await ai.askFull({ mode, message, history: before, ...extra });
      setMetas((m) => ({ ...m, [before.length + 1]: { meta: res.meta, sources: res.sources } }));
      setHistory((h) => [...h, { role: "model", text: res.reply }]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex flex-col min-h-0 ${className}`}>
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-[180px]">
        {greeting && history.length === initial.length && (
          <div className="rounded-xl bg-[#F1F7F4] border border-[#002655]/10 p-3 text-[14px] text-[#4B5D78]">
            <AiText text={greeting} />
          </div>
        )}
        {history.length === initial.length && suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                dir="auto"
                onClick={() => send(s)}
                className="text-[13px] px-3 py-1.5 rounded-full border border-[#037A4E]/30 text-[#037A4E] hover:bg-[#037A4E] hover:text-[#F1F7F4] transition-colors cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {history.map((t, i) => (
          <div key={i} className={`flex ${t.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[14px] ${
                t.role === "user"
                  ? "bg-[#037A4E] text-[#F1F7F4] rounded-br-sm"
                  : "bg-[#FFFFFF] text-[#002655] border border-[#002655]/12 rounded-bl-sm"
              }`}
            >
              <AiText text={t.text} />
              {t.role === "model" && metas[i] && (
                <AiMetaLine meta={metas[i].meta} sources={metas[i].sources} onSource={openLesson} />
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-[13px] text-[#4B5D78] font-mono-data animate-pulse">{loadingText}</div>
        )}
        {error && (
          <div className="rounded-xl bg-[#E5533D]/10 border border-[#E5533D]/40 text-[#B4441E] text-[13px] p-3">
            ⚠️ {error}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          dir="auto"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder ?? "Ask anything about this lesson..."}
          className="flex-1 min-w-0 rounded-full border border-[#002655]/20 bg-[#FFFFFF] px-4 py-2.5 text-[14px] outline-none focus:border-[#037A4E]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2.5 rounded-full bg-[#002655] text-[#F1F7F4] text-[14px] font-medium disabled:opacity-40 cursor-pointer hover:bg-[#037A4E] transition-colors"
        >
          Send
        </button>
      </form>
    </div>
  );
}
