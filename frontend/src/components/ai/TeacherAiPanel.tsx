"use client";

import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { ai, QuizQuestion, StuckStats } from "@/lib/ai";
import { ApiCourse } from "@/lib/api";

/** Teacher studio: "Generate QCM with AI" + "Where students get stuck". */
export function TeacherAiPanel({ courses }: { courses: ApiCourse[] }) {
  const [courseId, setCourseId] = useState<number | "">("");
  const [draft, setDraft] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [stats, setStats] = useState<StuckStats[]>([]);

  const loadStats = () => ai.stats().then(setStats).catch((e) => setMsg((e as Error).message));
  useEffect(() => {
    loadStats();
  }, []);
  useEffect(() => {
    if (courseId === "" && courses.length > 0) setCourseId(courses[0].id);
  }, [courses, courseId]);

  const generate = async () => {
    if (courseId === "") return;
    setLoading(true);
    setMsg(null);
    setDraft([]);
    try {
      setDraft(await ai.generateQuiz(courseId, 4));
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const save = async () => {
    if (courseId === "" || draft.length === 0) return;
    try {
      await ai.saveQuiz(courseId, draft);
      setMsg(`${draft.length} questions saved. Students see them in the Quiz tab.`);
      setDraft([]);
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="paper-surface rounded-2xl p-6 border border-[#002655]/14">
        <h2 className="font-display text-[26px]">Generate QCM with AI</h2>
        <p className="text-[14px] text-[#4B5D78] mt-1">Gemini reads your lessons and drafts questions. Review, then save.</p>
        <div className="mt-4 flex gap-2">
          <select
            value={courseId}
            onChange={(e) => setCourseId(Number(e.target.value))}
            className="flex-1 rounded-full border border-[#002655]/20 bg-[#FFFFFF] px-4 py-2 text-[14px]"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={generate}
            disabled={loading || courseId === ""}
            className="px-4 py-2 rounded-full bg-[#037A4E] text-[#F1F7F4] text-[14px] disabled:opacity-40 cursor-pointer hover:bg-[#002655]"
          >
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
        {msg && <p className="mt-3 text-[14px]">{msg}</p>}
        {draft.length > 0 && (
          <div className="mt-4 space-y-3">
            {draft.map((q, i) => (
              <div key={i} className="rounded-xl bg-[#FFFFFF] border border-[#002655]/12 p-3 text-[14px]">
                <p dir="auto" className="font-medium">
                  {i + 1}. {q.question}
                </p>
                <ul className="mt-1 space-y-0.5">
                  {q.options.map((o, oi) => (
                    <li key={oi} dir="auto" className={`flex items-center gap-1.5 ${oi === q.correct_index ? "text-[#03925D] font-medium" : ""}`}>
                      {oi === q.correct_index ? <Check size={14} className="shrink-0" /> : <span className="w-3.5 text-center">·</span>}
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
                {q.explanation && (
                  <p dir="auto" className="mt-1 text-[13px] text-[#4B5D78]">
                    Explanation: {q.explanation}
                  </p>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={save}
              className="px-5 py-2 rounded-full bg-[#002655] text-[#F1F7F4] text-[14px] cursor-pointer hover:bg-[#037A4E]"
            >
              Save questions
            </button>
          </div>
        )}
      </section>

      <section className="paper-surface rounded-2xl p-6 border border-[#002655]/14">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[26px]">Where students get stuck</h2>
          <button type="button" onClick={loadStats} className="text-[13px] text-[#037A4E] cursor-pointer">
            Refresh
          </button>
        </div>
        <p className="text-[14px] text-[#4B5D78] mt-1">Questions asked to the AI tutor, per lesson.</p>
        <div className="mt-4 space-y-4">
          {stats.filter((c) => c.total_questions > 0).length === 0 && (
            <p className="text-[14px] text-[#4B5D78]">No tutor questions yet.</p>
          )}
          {stats
            .filter((c) => c.total_questions > 0)
            .map((c) => (
              <div key={c.course_id}>
                <p className="font-medium">
                  {c.title} <span className="font-mono-data text-[12px] text-[#037A4E]">· {c.total_questions} questions</span>
                </p>
                <table className="mt-2 w-full text-[13px]">
                  <tbody>
                    {c.sections.map((s) => (
                      <tr key={s.section_title} className="border-t border-[#002655]/10 align-top">
                        <td className="py-2 pr-2">{s.section_title}</td>
                        <td className="py-2 pr-2 font-mono-data text-[#E5533D] whitespace-nowrap">{s.questions}×</td>
                        <td className="py-2 text-[#4B5D78]">
                          {s.latest.map((q, i) => (
                            <div key={i} dir="auto">
                              &ldquo;{q}&rdquo;
                            </div>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
