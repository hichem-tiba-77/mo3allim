"use client";

import React, { useState } from "react";
import { ai, Grade } from "@/lib/ai";
import { AiText } from "@/components/ai/AiText";

/** Code / command exercise checked by the AI grader. */
export function CodeChecker({ courseId, exercise }: { courseId: number; exercise?: string | null }) {
  const [code, setCode] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!exercise) return <p className="text-[14px] text-[#4B5D78]">No exercise for this course yet.</p>;

  const check = async () => {
    const next = attempt + 1;
    setLoading(true);
    setError(null);
    try {
      setGrade(await ai.gradeCode(courseId, code, next));
      setAttempt(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="rounded-xl bg-[#F1F7F4] border border-[#002655]/10 p-3 text-[14px]" dir="auto">
        <p className="font-mono-data text-[11px] text-[#037A4E] mb-1">EXERCISE</p>
        {exercise}
      </div>
      <textarea
        dir="ltr"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={8}
        placeholder="Paste your code / command here..."
        className="mt-3 w-full rounded-xl border border-[#002655]/20 bg-[#001A3D] text-[#F1F7F4] font-mono-data text-[13px] p-3 outline-none"
      />
      <button
        type="button"
        onClick={check}
        disabled={!code.trim() || loading}
        className="mt-2 px-4 py-2 rounded-full bg-[#002655] text-[#F1F7F4] text-[13px] disabled:opacity-40 cursor-pointer hover:bg-[#037A4E]"
      >
        {loading ? "Reviewing your code..." : "Check my code"}
      </button>
      {error && <p className="mt-2 text-[13px] text-[#B4441E]">⚠️ {error}</p>}
      {grade && (
        <div
          className={`mt-3 rounded-lg p-3 text-[14px] border ${
            grade.correct ? "bg-[#03925D]/10 border-[#03925D]/40" : "bg-[#F2B711]/15 border-[#F2B711]/60"
          }`}
        >
          <p className="font-medium">{grade.correct ? "✅ Your code works!" : `❌ Not quite (attempt ${attempt})`}</p>
          <AiText text={grade.feedback} className="mt-1" />
          {grade.hint && <AiText text={`💡 ${grade.hint}`} className="mt-2 text-[#4B5D78]" />}
          {grade.correct_answer_revealed && grade.correct_answer && (
            <AiText text={"✔️ Solution:\n```\n" + grade.correct_answer + "\n```"} className="mt-2" />
          )}
        </div>
      )}
    </div>
  );
}
