"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { useAuth } from "@/context/AuthContext";
import { ai, ReviewQuestion, WeakPoint } from "@/lib/ai";
import { AiText } from "@/components/ai/AiText";

/** "Review of the day": spaced repetition on the student's OWN past mistakes (quizzes + teach-back). */
export default function ReviewPage() {
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const [items, setItems] = useState<WeakPoint[]>([]);
  const [questions, setQuestions] = useState<ReviewQuestion[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMemory = () => ai.memory().then(setItems).catch(() => {});
  useEffect(() => {
    if (user) loadMemory();
  }, [user]);

  const [answered, setAnswered] = useState(0);

  const start = async (all = false) => {
    setLoading(true);
    setError(null);
    setAnswered(0);
    try {
      const r = await ai.review(all);
      setQuestions(r.questions);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const open = items.filter((i) => !i.resolved_at);
  const mastered = items.filter((i) => i.resolved_at);
  const now = Date.now();
  const due = open.filter((i) => !i.next_review_at || Date.parse(i.next_review_at) <= now);
  const nextDue = open
    .filter((i) => i.next_review_at && Date.parse(i.next_review_at) > now)
    .map((i) => Date.parse(i.next_review_at as string))
    .sort((a, b) => a - b)[0];
  const whenLabel = (iso: string | null) => {
    if (!iso || Date.parse(iso) <= now) return "due now";
    const days = Math.ceil((Date.parse(iso) - now) / 86_400_000);
    return days <= 1 ? "due tomorrow" : `due in ${days} days`;
  };

  return (
    <SiteShell>
      <section className="pt-32 pb-24 px-5 md:px-10">
        <div className="mx-auto max-w-[980px]">
          <p className="font-mono-data text-[12px] text-[#037A4E]">AI memory · spaced repetition</p>
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight">Review of the day</h1>
          <p className="text-[16px] text-[#4B5D78] mt-2">
            Your AI tutor remembers every mistake you make in quizzes and in &laquo;Teach it back&raquo;. Spend 5 minutes a day on
            your own weak points until they stick (3 correct answers in a row = mastered).
          </p>

          {!authLoading && !user && (
            <button
              type="button"
              onClick={openAuthModal}
              className="mt-6 px-5 py-2.5 rounded-full bg-[#002655] text-[#F1F7F4] cursor-pointer"
            >
              Login to see your review
            </button>
          )}

          {user && (
            <div className="mt-8 grid gap-6 lg:grid-cols-5">
              <aside className="lg:col-span-2 paper-surface rounded-2xl p-5 border border-[#002655]/14 h-fit">
                <h2 className="font-display text-[22px]">🧠 My weak points</h2>
                {items.length === 0 && (
                  <p className="text-[14px] text-[#4B5D78] mt-2">
                    Nothing yet. Take a quiz or try &laquo;Teach it back&raquo; in a course, and your weak points will show up here.
                  </p>
                )}
                <ul className="mt-3 space-y-2">
                  {open.map((m) => (
                    <li key={m.id} className="rounded-lg bg-[#FFFFFF] border border-[#002655]/10 p-2.5 text-[13.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">{m.concept}</span>
                        <span className="font-mono-data text-[11px] text-[#E5533D] whitespace-nowrap">
                          {m.times_seen}× · {"●".repeat(m.streak)}
                          {"○".repeat(3 - Math.min(3, m.streak))}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#4B5D78] mt-0.5">
                        {m.source === "teachback" ? "🎓 teach-back" : "📝 quiz"}
                        {m.course ? ` · ${m.course.title}` : ""} ·{" "}
                        <span className={whenLabel(m.next_review_at) === "due now" ? "text-[#037A4E] font-semibold" : ""}>
                          {whenLabel(m.next_review_at)}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>
                {mastered.length > 0 && (
                  <p className="mt-4 text-[13px] text-[#03925D]">
                    ✅ Mastered: {mastered.map((m) => m.concept).join(", ")}
                  </p>
                )}
              </aside>

              <div className="lg:col-span-3">
                {(questions === null || questions.length === 0) && (
                  <div className="paper-surface rounded-2xl p-6 border border-[#002655]/14">
                    {open.length === 0 ? (
                      <>
                        <p className="text-[15px] font-medium">No weak points yet.</p>
                        <p className="text-[14px] text-[#4B5D78] mt-1">
                          Answer a quiz question wrong or try &laquo;Teach it back&raquo; in a course: every mistake you make is saved
                          here and comes back until you master it.
                        </p>
                        <Link
                          href="/courses/3"
                          className="mt-4 inline-block px-5 py-2.5 rounded-xl brand-gradient text-white text-[15px] font-semibold"
                        >
                          Take a quiz in Docker from zero
                        </Link>
                      </>
                    ) : (
                      <>
                        <p className="text-[15px]">
                          {due.length > 0
                            ? `${due.length} weak point${due.length > 1 ? "s are" : " is"} due today. The AI builds a quiz just for you.`
                            : `Nothing due today 👌${nextDue ? ` Next review ${whenLabel(new Date(nextDue).toISOString())}.` : ""}`}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-3">
                          {due.length > 0 && (
                            <button
                              type="button"
                              onClick={() => start(false)}
                              disabled={loading}
                              className="px-5 py-2.5 rounded-xl brand-gradient text-white text-[15px] font-semibold disabled:opacity-50 cursor-pointer"
                            >
                              {loading ? "Building your quiz..." : "▶ Start my 5-minute review"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => start(true)}
                            disabled={loading}
                            className="px-5 py-2.5 rounded-xl border border-[#002655]/15 bg-white text-[15px] font-semibold disabled:opacity-50 cursor-pointer hover:border-[#002655]/30"
                          >
                            {loading && due.length === 0 ? "Building your quiz..." : `Practice all ${open.length} weak point${open.length > 1 ? "s" : ""} now`}
                          </button>
                        </div>
                      </>
                    )}
                    {error && <p className="mt-3 text-[13px] text-[#B4441E]">⚠️ {error}</p>}
                  </div>
                )}
                {questions && questions.length > 0 && (
                  <div className="space-y-4">
                    {questions.map((q, i) => (
                      <ReviewCard
                        key={`${q.misconception_id}-${i}`}
                        q={q}
                        index={i}
                        onAnswered={() => {
                          setAnswered((n) => n + 1);
                          loadMemory();
                        }}
                      />
                    ))}
                    {answered >= questions.length && (
                      <div className="rounded-2xl bg-[#03BE89]/10 border border-[#03925D]/30 p-5">
                        <p className="font-display text-[18px]">Review done ✅</p>
                        <p className="text-[14px] text-[#4B5D78] mt-1">
                          Correct answers come back in 1, 3 then 7 days. Three in a row and the weak point is mastered.
                        </p>
                        <button
                          type="button"
                          onClick={() => setQuestions(null)}
                          className="mt-3 px-4 py-2 rounded-xl bg-white border border-[#002655]/15 text-[14px] font-semibold cursor-pointer"
                        >
                          Back to my weak points
                        </button>
                      </div>
                    )}
                    <Link href="/courses" className="inline-block text-[14px] text-[#037A4E] link-sweep">
                      ← Back to my courses
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}

function ReviewCard({ q, index, onAnswered }: { q: ReviewQuestion; index: number; onAnswered: () => void }) {
  const [choice, setChoice] = useState<number | null>(null);

  const pick = async (i: number) => {
    if (choice !== null) return;
    setChoice(i);
    await ai.reviewAnswer(q.misconception_id, i === q.correct_index).catch(() => {});
    onAnswered();
  };

  const correct = choice === q.correct_index;
  return (
    <div className="paper-surface rounded-2xl p-5 border border-[#002655]/14">
      <p className="font-mono-data text-[11px] text-[#E5533D]">WEAK POINT · {q.concept}</p>
      <p dir="auto" className="font-medium text-[15px] mt-1">
        {index + 1}. {q.question}
      </p>
      <div className="mt-3 grid gap-2">
        {q.options.map((o, i) => {
          const state =
            choice === null ? "" : i === q.correct_index ? "border-[#03925D] bg-[#03925D]/10" : i === choice ? "border-[#E5533D] bg-[#E5533D]/10" : "opacity-60";
          return (
            <button
              key={i}
              type="button"
              dir="auto"
              onClick={() => pick(i)}
              className={`text-left rounded-lg border border-[#002655]/12 px-3 py-2 text-[14px] cursor-pointer hover:bg-[#F1F7F4] ${state}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {choice !== null && (
        <div className="mt-3 text-[14px]">
          <p className="font-medium">{correct ? "✅ Correct! Next review in a few days." : "❌ Not yet. You will see this again tomorrow."}</p>
          <AiText text={q.explanation} className="mt-1 text-[#4B5D78]" />
        </div>
      )}
    </div>
  );
}
