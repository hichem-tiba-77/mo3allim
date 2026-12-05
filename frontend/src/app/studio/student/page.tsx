"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/RoleGuard";
import { SiteShell } from "@/components/SiteShell";
import { api, ApiCourse } from "@/lib/api";

function StudentStudioView() {
  const { user, courses, refreshCourses, openOnboardingModal, logout } =
    useAuth();
  const [myCourses, setMyCourses] = useState<ApiCourse[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const res = await api.getMyCourses();
      setMyCourses(res.courses);
    } catch {
      // ignore
    }
    await refreshCourses(true);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEnroll = async (courseId: number) => {
    setMessage(null);
    try {
      const res = await api.enrollInCourse(courseId);
      setMessage(res.message);
      await loadData();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Enrollment failed");
    }
  };

  return (
    <SiteShell>
      <div className="pt-32 pb-24 px-5 md:px-10">
        <div className="mx-auto max-w-[1160px] space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#13213D]/12">
          <div>
            <p className="font-mono-data text-[12px] text-[#1E4AA0]">
              Protected Route · IT Student &amp; Dev Desk
            </p>
            <h1 className="font-display text-[34px] md:text-[42px] leading-tight">
              Welcome, {user?.name}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openOnboardingModal}
              className="px-4 py-2 rounded-full bg-[#E9DFCC] hover:bg-[#F4B63F] text-[14px] font-medium cursor-pointer transition-colors"
            >
              Update skills &amp; goals
            </button>
            <Link
              href="/"
              className="px-4 py-2 rounded-full border border-[#13213D]/20 text-[14px] hover:bg-[#13213D] hover:text-[#F7F2E7] transition-colors"
            >
              Back to site
            </Link>
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-full border border-[#E2683C]/40 text-[#E2683C] hover:bg-[#E2683C] hover:text-[#FFFAF0] text-[14px] cursor-pointer transition-colors"
            >
              Sign out
            </button>
          </div>
        </header>

        {message && (
          <div className="p-4 rounded-xl bg-[#F4B63F]/30 border border-[#F4B63F] text-[14px]">
            {message}
          </div>
        )}

        {user?.learner_profile && (
          <section className="paper-surface rounded-2xl p-6 border border-[#13213D]/12 space-y-3">
            <h2 className="font-display text-[22px]">
              Your IT Stack &amp; AI Learning Roadmap
            </h2>
            <div className="flex flex-wrap gap-2">
              {user.learner_profile.skills_have.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 rounded-full bg-[#1E4AA0]/10 text-[#1E4AA0] text-[13px]"
                >
                  Have: {s}
                </span>
              ))}
              {user.learner_profile.learning_goals.map((g) => (
                <span
                  key={g}
                  className="px-3 py-1 rounded-full bg-[#F4B63F]/45 text-[#13213D] text-[13px]"
                >
                  Goal: {g}
                </span>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="font-display text-[26px] mb-4">
            Enrolled Courses ({myCourses.length})
          </h2>
          {myCourses.length === 0 ? (
            <p className="text-[15px] text-[#4A5672]">
              No courses enrolled yet. Choose a recommended AI track below.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myCourses.map((c) => (
                <div
                  key={c.id}
                  className="paper-surface rounded-xl p-5 border border-[#13213D]/12"
                >
                  <p className="font-display text-[22px]">{c.title}</p>
                  <p className="text-[14px] text-[#4A5672] mt-1">
                    {c.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="font-display text-[26px] mb-4">
            Recommended AI &amp; IT Courses
          </h2>
          <div className="space-y-3">
            {courses.map((c) => {
              const enrolled = myCourses.some((m) => m.id === c.id);
              return (
                <div
                  key={c.id}
                  className="paper-surface rounded-xl p-5 border border-[#13213D]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-[21px]">{c.title}</h3>
                      {typeof c.match_score === "number" &&
                        c.match_score > 0 && (
                          <span className="font-mono-data text-[11px] px-2.5 py-0.5 rounded-full bg-[#F4B63F]">
                            Match +{c.match_score}
                          </span>
                        )}
                    </div>
                    <p className="text-[14px] text-[#4A5672] mt-1">
                      {c.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={enrolled}
                    onClick={() => handleEnroll(c.id)}
                    className="shrink-0 px-5 py-2.5 rounded-full bg-[#1E4AA0] hover:bg-[#13213D] text-[#F7F2E7] text-[14px] font-medium cursor-pointer disabled:opacity-45"
                  >
                    {enrolled ? "Enrolled" : `Enroll · ${c.price === 0 ? "Free" : `${c.price} DZD`}`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      </div>
    </SiteShell>
  );
}

export default function StudentStudioPage() {
  return (
    <RoleGuard allowedRole="client">
      <StudentStudioView />
    </RoleGuard>
  );
}
