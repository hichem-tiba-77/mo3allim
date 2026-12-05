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

  if (!exercise) return <p className="text-[14px] text-[#4A5672]">Ma kayen hta exercice f had le cours.</p>;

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
      <div className="rounded-xl bg-[#F7F2E7] border border-[#13213D]/10 p-3 text-[14px]" dir="auto">
        <p className="font-mono-data text-[11px] text-[#1E4AA0] mb-1">EXERCICE</p>
        {exercise}
      </div>
      <textarea
        dir="ltr"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={8}
        placeholder="Paste your code / command here..."
        className="mt-3 w-full rounded-xl border border-[#13213D]/20 bg-[#0D1C3B] text-[#F7F2E7] font-mono-data text-[13px] p-3 outline-none"
      />
      <button
        type="button"
        onClick={check}
        disabled={!code.trim() || loading}
        className="mt-2 px-4 py-2 rounded-full bg-[#13213D] text-[#F7F2E7] text-[13px] disabled:opacity-40 cursor-pointer hover:bg-[#1E4AA0]"
      >
        {loading ? "Ostad ychouf el code..." : "Check my code"}
      </button>
      {error && <p className="mt-2 text-[13px] text-[#B4441E]">⚠️ {error}</p>}
      {grade && (
        <div
          className={`mt-3 rounded-lg p-3 text-[14px] border ${
            grade.correct ? "bg-[#2E8B57]/10 border-[#2E8B57]/40" : "bg-[#F4B63F]/15 border-[#F4B63F]/60"
          }`}
        >
          <p className="font-medium">{grade.correct ? "✅ Code s7i7!" : `❌ Mazal (attempt ${attempt})`}</p>
          <AiText text={grade.feedback} className="mt-1" />
          {grade.hint && <AiText text={`💡 ${grade.hint}`} className="mt-2 text-[#4A5672]" />}
          {grade.correct_answer_revealed && grade.correct_answer && (
            <AiText text={"✔️ Solution:\n```\n" + grade.correct_answer + "\n```"} className="mt-2" />
          )}
        </div>
      )}
    </div>
  );
}
