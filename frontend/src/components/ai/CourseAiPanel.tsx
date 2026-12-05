"use client";

import React, { useState } from "react";
import { ChatBox } from "@/components/ai/ChatBox";
import { QuizPanel } from "@/components/ai/QuizPanel";
import { CodeChecker } from "@/components/ai/CodeChecker";
import { TeachBack } from "@/components/ai/TeachBack";

interface Props {
  courseId: number;
  videoId?: number;
  lessonTitle?: string;
  exercise?: string | null;
  /** Optional controlled tab (the video nudge can switch to the tutor). */
  tab?: AiTab;
  onTabChange?: (tab: AiTab) => void;
}

export const AI_TABS = [
  { id: "tutor", label: "🤖 Tutor" },
  { id: "teach", label: "🎓 Teach it back" },
  { id: "quiz", label: "📝 Quiz" },
  { id: "code", label: "💻 Exercise" },
] as const;
export type AiTab = (typeof AI_TABS)[number]["id"];

/** Right-hand AI panel on the course page. */
export function CourseAiPanel({ courseId, videoId, lessonTitle, exercise, tab: controlled, onTabChange }: Props) {
  const [local, setLocal] = useState<AiTab>("tutor");
  const tab = controlled ?? local;
  const setTab = (t: AiTab) => (onTabChange ? onTabChange(t) : setLocal(t));

  return (
    <div id="ai-panel" className="paper-surface rounded-2xl p-5 md:p-6 border border-[#002655]/14 flex flex-col">
      <div className="flex flex-wrap gap-2 mb-4">
        {AI_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${
              tab === t.id ? "bg-[#002655] text-[#F1F7F4]" : "bg-[#F1F7F4] text-[#002655] hover:bg-[#DCEEE6]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "tutor" && (
        <>
          <p className="font-mono-data text-[12px] text-[#037A4E] mb-2">
            AI Tutor · knows &laquo;{lessonTitle ?? "this lesson"}&raquo; · remembers your mistakes
          </p>
          <ChatBox
            mode="tutor"
            extra={{ course_id: courseId, video_id: videoId }}
            resetKey={videoId}
            className="h-[460px]"
            greeting="Hi! I'm your AI tutor for this lesson. Stuck on something? Ask me in English, French or Darija."
            suggestions={["Explain this lesson simply", "Give me a concrete example", "What is a volume and why do we use it?"]}
          />
        </>
      )}
      {tab === "teach" && <TeachBack courseId={courseId} videoId={videoId} lessonTitle={lessonTitle} />}
      {tab === "quiz" && (
        <div className="max-h-[560px] overflow-y-auto pr-1">
          <QuizPanel courseId={courseId} />
        </div>
      )}
      {tab === "code" && <CodeChecker courseId={courseId} exercise={exercise} />}
    </div>
  );
}
