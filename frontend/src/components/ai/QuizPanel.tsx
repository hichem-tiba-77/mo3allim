"use client";

import React, { useEffect, useState } from "react";
import { ai, Grade, QuizQuestion } from "@/lib/ai";
import { AiText } from "@/components/ai/AiText";

/** QCM tab: AI grader gives feedback + hint, reveals the answer only when the server says so. */
export function QuizPanel({ courseId }: { courseId: number }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ai.getQuiz(courseId).then(setQuestions).catch((e) => setError((e as Error).message));
  }, [courseId]);

  if (error) return <p className="text-[14px] text-[#B4441E]">⚠️ {error}</p>;
  if (questions.length === 0) return <p className="text-[14px] text-[#4A5672]">Mazal ma kayen hta QCM f had le cours.</p>;

  return (
    <div className="space-y-5">
      {questions.map((q, i) => (
        <QuestionCard key={q.id ?? i} index={i} q={q} />
      ))}
    </div>
  );
}

function QuestionCard({ q, index }: { q: QuizQuestion; index: number }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const done = grade?.correct || grade?.correct_answer_revealed;

  const submit = async () => {
    if (choice === null || !q.id) return;
    const next = attempt + 1;
    setLoading(true);
    setError(null);
    try {
      setGrade(await ai.gradeQcm(q.id, choice, next));
      setAttempt(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#13213D]/12 bg-[#FFFAF0] p-4">
      <p dir="auto" className="font-medium text-[15px] text-[#13213D]">
        {index + 1}. {q.question}
      </p>
      <div className="mt-3 grid gap-2">
        {q.options.map((opt, oi) => (
          <label
            key={oi}
            dir="auto"
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[14px] cursor-pointer transition-colors ${
              choice === oi ? "border-[#1E4AA0] bg-[#1E4AA0]/8" : "border-[#13213D]/12 hover:bg-[#F7F2E7]"
            }`}
          >
            <input
              type="radio"
              name={`q-${q.id ?? index}`}
              checked={choice === oi}
              disabled={!!done}
              onChange={() => setChoice(oi)}
            />
            {opt}
          </label>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={choice === null || loading || !!done}
          className="px-4 py-2 rounded-full bg-[#13213D] text-[#F7F2E7] text-[13px] disabled:opacity-40 cursor-pointer hover:bg-[#1E4AA0]"
        >
          {loading ? "Ostad ycorrigi..." : attempt === 0 ? "Check" : "Try again"}
        </button>
        {attempt > 0 && <span className="font-mono-data text-[12px] text-[#4A5672]">attempt {attempt}</span>}
      </div>
      {error && <p className="mt-2 text-[13px] text-[#B4441E]">⚠️ {error}</p>}
      {grade && (
        <div
          className={`mt-3 rounded-lg p-3 text-[14px] border ${
            grade.correct ? "bg-[#2E8B57]/10 border-[#2E8B57]/40" : "bg-[#F4B63F]/15 border-[#F4B63F]/60"
          }`}
        >
          <p className="font-medium">{grade.correct ? "✅ Sa7a!" : "❌ Machi hadi"}</p>
          <AiText text={grade.feedback} className="mt-1" />
          {grade.hint && <AiText text={`💡 ${grade.hint}`} className="mt-2 text-[#4A5672]" />}
          {grade.misconception && (
            <p className="mt-2 text-[12px] font-mono-data text-[#1E4AA0]">
              🧠 Ostad saved &ldquo;{grade.misconception}&rdquo; to your Daily Review
            </p>
          )}
          {grade.correct_answer_revealed && grade.correct_answer && !grade.correct && (
            <AiText text={`✔️ El jawab: **${grade.correct_answer}**`} className="mt-2" />
          )}
        </div>
      )}
    </div>
  );
}
