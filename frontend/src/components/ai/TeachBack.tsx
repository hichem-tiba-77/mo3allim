"use client";

import React, { useState } from "react";
import { ai, ChatTurn, TeachbackResult } from "@/lib/ai";
import { ChatBox } from "@/components/ai/ChatBox";

/**
 * "Teach it back": the student teaches the lesson to Sami, a fake beginner played by the AI.
 * Sami asks naive questions; "Evaluate me" scores the explanation against the lesson
 * and stores the gaps/misconceptions in the student's memory (Daily Review).
 */
export function TeachBack({
  courseId,
  videoId,
  lessonTitle,
}: {
  courseId: number;
  videoId?: number;
  lessonTitle?: string;
}) {
  const [history, setHistory] = useState<ChatTurn[]>([]);
  const [result, setResult] = useState<TeachbackResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [round, setRound] = useState(0);

  const studentTurns = history.filter((t) => t.role === "user").length;
  const opener = `Hey! I'm Sami, a first-year student and I know nothing about "${lessonTitle ?? "this lesson"}" 😅. Can you explain it to me? What is it for?`;

  const evaluate = async () => {
    if (!videoId) return;
    setLoading(true);
    setError(null);
    try {
      setResult(await ai.evaluateTeachback(videoId, courseId, history));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const restart = () => {
    setResult(null);
    setRound((r) => r + 1);
  };

  if (result) {
    const color = result.score >= 75 ? "#03925D" : result.score >= 45 ? "#F2B711" : "#E5533D";
    return (
      <div className="space-y-4 max-h-[560px] overflow-y-auto pr-1">
        <div className="flex items-center gap-4">
          <div
            className="h-20 w-20 shrink-0 rounded-full flex items-center justify-center font-display text-[26px] text-[#002655]"
            style={{ background: `conic-gradient(${color} ${result.score * 3.6}deg, #DCEEE6 0deg)` }}
          >
            <span className="h-[62px] w-[62px] rounded-full bg-[#FFFFFF] flex items-center justify-center">
              {result.score}
            </span>
          </div>
          <p dir="auto" className="text-[15px] font-medium">
            {result.verdict}
          </p>
        </div>

        {result.understood.length > 0 && (
          <Block title="✅ You explained well" items={result.understood.map((u) => ({ t: u }))} />
        )}
        {result.gaps.length > 0 && (
          <Block title="🕳️ You did not explain..." items={result.gaps.map((g) => ({ t: g.concept, d: g.why }))} />
        )}
        {result.misconceptions.length > 0 && (
          <Block
            title="⚠️ Not correct"
            items={result.misconceptions.map((m) => ({ t: m.concept, d: m.note }))}
            warn
          />
        )}
        <p dir="auto" className="rounded-lg bg-[#037A4E]/8 border border-[#037A4E]/20 p-3 text-[14px]">
          👉 {result.advice}
        </p>
        {(result.gaps.length > 0 || result.misconceptions.length > 0) && (
          <p className="text-[12px] font-mono-data text-[#037A4E]">
            🧠 Saved these to your Daily Review.
          </p>
        )}
        <button
          type="button"
          onClick={restart}
          className="px-4 py-2 rounded-full bg-[#002655] text-[#F1F7F4] text-[13px] cursor-pointer hover:bg-[#037A4E]"
        >
          ↻ Teach Sami again
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="font-mono-data text-[12px] text-[#037A4E] mb-2">
        Teach it back · explain the lesson to Sami, who knows nothing about it
      </p>
      <ChatBox
        key={`${videoId}-${round}`}
        mode="teachback"
        extra={{ course_id: courseId, video_id: videoId }}
        resetKey={`${videoId}-${round}`}
        opener={opener}
        onHistory={setHistory}
        loadingText="Sami is thinking..."
        placeholder="Explain it to Sami in your own words..."
        className="h-[400px]"
      />
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={evaluate}
          disabled={studentTurns < 1 || loading || !videoId}
          className="px-4 py-2 rounded-full bg-[#037A4E] text-[#F1F7F4] text-[13px] disabled:opacity-40 cursor-pointer hover:bg-[#002655]"
        >
          {loading ? "Evaluating..." : "🎯 Evaluate me"}
        </button>
        <span className="text-[12px] text-[#4B5D78]">
          {studentTurns < 2 ? "Explain at least 2 times for a fair score" : `${studentTurns} explanations`}
        </span>
      </div>
      {error && <p className="mt-2 text-[13px] text-[#B4441E]">⚠️ {error}</p>}
    </div>
  );
}

function Block({ title, items, warn }: { title: string; items: { t: string; d?: string }[]; warn?: boolean }) {
  return (
    <div
      className={`rounded-xl border p-3 ${
        warn ? "border-[#E5533D]/40 bg-[#E5533D]/8" : "border-[#002655]/12 bg-[#FFFFFF]"
      }`}
    >
      <p className="font-medium text-[14px] mb-1">{title}</p>
      <ul className="space-y-1.5 text-[13.5px]">
        {items.map((i, k) => (
          <li key={k} dir="auto">
            <span className="font-medium">{i.t}</span>
            {i.d && <span className="text-[#4B5D78]"> — {i.d}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
