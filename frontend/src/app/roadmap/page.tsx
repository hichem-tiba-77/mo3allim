"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { useAuth } from "@/context/AuthContext";
import { ai, Roadmap, RoadmapCourse } from "@/lib/ai";
import { AiText } from "@/components/ai/AiText";

function price(p: number) {
  return p === 0 ? "Free" : `${p.toLocaleString("fr-DZ")} DZD`;
}

function CourseChip({ c }: { c: RoadmapCourse }) {
  return (
    <Link
      href={`/courses/${c.id}`}
      className="inline-flex items-center gap-2 rounded-full border border-[#1E4AA0]/30 bg-[#FFFAF0] px-3 py-1.5 text-[13px] text-[#1E4AA0] hover:bg-[#1E4AA0] hover:text-[#F7F2E7] transition-colors"
    >
      📘 {c.title} <span className="font-mono-data text-[11px] opacity-80">{price(c.price)}</span>
    </Link>
  );
}

export default function RoadmapPage() {
  const { user, loading: authLoading, openAuthModal, openOnboardingModal } = useAuth();
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) ai.getRoadmap().then(setRoadmap).catch(() => {});
  }, [user]);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      setRoadmap(await ai.generateRoadmap());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SiteShell>
      <section className="pt-32 pb-24 px-5 md:px-10">
        <div className="mx-auto max-w-[920px]">
          <p className="font-mono-data text-[12px] text-[#1E4AA0]">AI · Personal learning path</p>
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight">My roadmap</h1>
          <p className="text-[16px] text-[#4A5672] mt-2">
            Ostad yakhdem roadmap 3la 7sab niveau ta3ek, wach ta3ref, l&apos;objectif w l&apos;wa9t li 3andek.
          </p>

          {!authLoading && !user && (
            <button
              type="button"
              onClick={openAuthModal}
              className="mt-6 px-5 py-2.5 rounded-full bg-[#13213D] text-[#F7F2E7] cursor-pointer"
            >
              Login to get your roadmap
            </button>
          )}

          {user && (
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={generate}
                disabled={loading}
                className="px-5 py-2.5 rounded-full bg-[#1E4AA0] text-[#F7F2E7] text-[15px] disabled:opacity-50 cursor-pointer hover:bg-[#13213D]"
              >
                {loading ? "Ostad ykhamem f roadmap ta3ek..." : roadmap ? "↻ Regenerate roadmap" : "✨ Generate my roadmap"}
              </button>
              <button
                type="button"
                onClick={openOnboardingModal}
                className="px-5 py-2.5 rounded-full border border-[#13213D]/20 text-[15px] cursor-pointer hover:bg-[#E9DFCC]"
              >
                Edit my skills &amp; goals
              </button>
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-xl bg-[#E2683C]/10 border border-[#E2683C]/40 text-[#B4441E] text-[14px] p-3">
              ⚠️ {error}
            </p>
          )}

          {roadmap && (
            <div className="mt-10">
              <div className="paper-surface rounded-2xl p-6 border border-[#13213D]/14">
                <AiText text={roadmap.summary} className="text-[16px]" />
                {roadmap.recommended_courses.length > 0 && (
                  <div className="mt-4">
                    <p className="font-mono-data text-[12px] text-[#1E4AA0] mb-2">START WITH</p>
                    <div className="flex flex-wrap gap-2">
                      {roadmap.recommended_courses.map((c) => (
                        <CourseChip key={c.id} c={c} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <ol className="mt-8 relative border-l-2 border-[#1E4AA0]/30 ml-4 space-y-8">
                {roadmap.steps.map((s, i) => (
                  <li key={i} className="pl-8 relative">
                    <span className="absolute -left-[17px] top-0 h-8 w-8 rounded-full bg-[#1E4AA0] text-[#F7F2E7] flex items-center justify-center font-mono-data text-[13px]">
                      {i + 1}
                    </span>
                    <div className="flex flex-wrap items-baseline gap-3">
                      <h3 className="font-display text-[22px]">{s.title}</h3>
                      <span className="font-mono-data text-[12px] text-[#E2683C]">~{s.weeks} weeks</span>
                    </div>
                    <AiText text={s.description} className="mt-1 text-[15px] text-[#4A5672]" />
                    {s.courses.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {s.courses.map((c) => (
                          <CourseChip key={c.id} c={c} />
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
