"use client";

import React, { useEffect, useRef, useState } from "react";
import { ai, AiMode, ChatTurn } from "@/lib/ai";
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
  loadingText = "Ostad ykhamem...",
  opener,
}: ChatBoxProps) {
  const initial: ChatTurn[] = opener ? [{ role: "model", text: opener }] : [];
  const [history, setHistory] = useState<ChatTurn[]>(initial);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHistory(opener ? [{ role: "model", text: opener }] : []);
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
      const reply = await ai.ask({ mode, message, history: before, ...extra });
      setHistory((h) => [...h, { role: "model", text: reply }]);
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
          <div className="rounded-xl bg-[#F7F2E7] border border-[#13213D]/10 p-3 text-[14px] text-[#4A5672]">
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
                className="text-[13px] px-3 py-1.5 rounded-full border border-[#1E4AA0]/30 text-[#1E4AA0] hover:bg-[#1E4AA0] hover:text-[#F7F2E7] transition-colors cursor-pointer"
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
                  ? "bg-[#1E4AA0] text-[#F7F2E7] rounded-br-sm"
                  : "bg-[#FFFAF0] text-[#13213D] border border-[#13213D]/12 rounded-bl-sm"
              }`}
            >
              <AiText text={t.text} />
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-[13px] text-[#4A5672] font-mono-data animate-pulse">{loadingText}</div>
        )}
        {error && (
          <div className="rounded-xl bg-[#E2683C]/10 border border-[#E2683C]/40 text-[#B4441E] text-[13px] p-3">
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
          placeholder={placeholder ?? "Sa9si b Darija, Français wla English..."}
          className="flex-1 min-w-0 rounded-full border border-[#13213D]/20 bg-[#FFFAF0] px-4 py-2.5 text-[14px] outline-none focus:border-[#1E4AA0]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2.5 rounded-full bg-[#13213D] text-[#F7F2E7] text-[14px] font-medium disabled:opacity-40 cursor-pointer hover:bg-[#1E4AA0] transition-colors"
        >
          Send
        </button>
      </form>
    </div>
  );
}
