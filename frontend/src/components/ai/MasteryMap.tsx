"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ai, MasteryItem } from "@/lib/ai";
import { useAuth } from "@/context/AuthContext";

const COLORS = {
  weak: { bg: "bg-[#E5533D]/12", text: "text-[#B4441E]", bar: "#E5533D", label: "Weak" },
  learning: { bg: "bg-[#F2B711]/18", text: "text-[#8A6A00]", bar: "#F2B711", label: "Learning" },
  mastered: { bg: "bg-[#03BE89]/15", text: "text-[#037A4E]", bar: "#03925D", label: "Mastered" },
};

/** Adaptive engine view: what the AI believes this student masters in this course. */
export function MasteryMap({ courseId }: { courseId: number }) {
  const { user } = useAuth();
  const [items, setItems] = useState<MasteryItem[]>([]);

  const load = useCallback(() => {
    if (user) ai.mastery(courseId).then(setItems).catch(() => {});
  }, [user, courseId]);

  useEffect(() => {
    load();
    const onChange = () => setTimeout(load, 300);
    window.addEventListener("mastery:changed", onChange);
    return () => window.removeEventListener("mastery:changed", onChange);
  }, [load]);

  if (!user) return null;

  return (
    <section className="rounded-2xl bg-white border border-[#002655]/10 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-[18px]">🎯 My mastery map</h3>
          <p className="text-[12.5px] text-[#4B5D78]">
            Updated by quizzes, Teach-back, Daily Review, your questions and stuck moments. The tutor adapts to it.
          </p>
        </div>
        <div className="hidden sm:flex gap-2 text-[11px]">
          {(Object.keys(COLORS) as (keyof typeof COLORS)[]).map((k) => (
            <span key={k} className={`px-2 py-0.5 rounded-full ${COLORS[k].bg} ${COLORS[k].text}`}>
              {COLORS[k].label}
            </span>
          ))}
        </div>
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-[13.5px] text-[#4B5D78]">
          No data yet. Ask the tutor, take the quiz or try Teach-back and your map appears here.
        </p>
      ) : (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {items.map((i) => {
            const c = COLORS[i.level];
            return (
              <div key={i.concept} className={`rounded-xl px-3 py-2 ${c.bg}`}>
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className={`font-medium truncate ${c.text}`} title={i.concept}>
                    {i.concept.replace(/^\d+\s*·\s*/, "")}
                  </span>
                  <span className="font-mono-data text-[11.5px] text-[#002655]">{Math.round(i.score * 100)}%</span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-white/70">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${i.score * 100}%`, background: c.bar }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
