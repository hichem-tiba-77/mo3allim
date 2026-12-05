"use client";

import React, { useState } from "react";
import { ChatBox } from "@/components/ai/ChatBox";
import { QuizPanel } from "@/components/ai/QuizPanel";
import { CodeChecker } from "@/components/ai/CodeChecker";

interface Props {
  courseId: number;
  videoId?: number;
  lessonTitle?: string;
  exercise?: string | null;
}

const TABS = [
  { id: "tutor", label: "🤖 AI Tutor" },
  { id: "quiz", label: "📝 Quiz" },
  { id: "code", label: "💻 Exercise" },
] as const;

/** Right-hand AI panel on the course page: Darija tutor for the current lesson, QCM, code checker. */
export function CourseAiPanel({ courseId, videoId, lessonTitle, exercise }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("tutor");

  return (
    <div className="paper-surface rounded-2xl p-5 md:p-6 border border-[#13213D]/14 flex flex-col">
      <div className="flex gap-2 mb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${
              tab === t.id ? "bg-[#13213D] text-[#F7F2E7]" : "bg-[#F7F2E7] text-[#13213D] hover:bg-[#E9DFCC]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "tutor" && (
        <>
          <p className="font-mono-data text-[12px] text-[#1E4AA0] mb-2">
            Ostad · ya3ref &laquo;{lessonTitle ?? "this lesson"}&raquo; · yahder Darija
          </p>
          <ChatBox
            mode="tutor"
            extra={{ course_id: courseId, video_id: videoId }}
            resetKey={videoId}
            className="h-[460px]"
            greeting="Salam! Ana Ostad, el tuteur ta3ek. Ma fhamtch 7aja f had le cours? Sa9sini b Darija, Français wla English."
            suggestions={["Fhemni had la partie b Darija", "3tini exemple concret", "chno howa volume w 3lach nesta3mlouh?"]}
          />
        </>
      )}
      {tab === "quiz" && (
        <div className="max-h-[560px] overflow-y-auto pr-1">
          <QuizPanel courseId={courseId} />
        </div>
      )}
      {tab === "code" && <CodeChecker courseId={courseId} exercise={exercise} />}
    </div>
  );
}
