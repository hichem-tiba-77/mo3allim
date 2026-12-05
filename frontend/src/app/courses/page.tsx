"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { Search, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { api, ApiCourse } from "@/lib/api";

export default function CoursesCatalogPage() {
  const { user, courses: apiCourses, refreshCourses, openAuthModal } = useAuth();
  const [levelFilter, setLevelFilter] = useState<
    "all" | "beginner" | "intermediate" | "advanced"
  >("all");
  const [search, setSearch] = useState("");
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const [enrolledIds, setEnrolledIds] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    refreshCourses(user?.role === "client");
    if (user?.role === "client") {
      api
        .getMyCourses()
        .then((res) => setEnrolledIds(res.courses.map((c) => c.id)))
        .catch(() => {});
    }
  }, [user, refreshCourses]);

  const displayCourses: ApiCourse[] = apiCourses;
  const [trackFilter, setTrackFilter] = useState<string>("all");
  const tracks = useMemo(
    () => Array.from(new Set(apiCourses.map((c) => c.track).filter(Boolean))) as string[],
    [apiCourses]
  );

  const filteredCourses = useMemo(() => {
    return displayCourses.filter((c) => {
      if (levelFilter !== "all" && c.level !== levelFilter) return false;
      if (trackFilter !== "all" && c.track !== trackFilter) return false;
      if (onlyRecommended && (!c.match_score || c.match_score <= 0)) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${c.title} ${c.subtitle ?? ""} ${c.description} ${(
          c.tags ?? []
        ).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [displayCourses, levelFilter, trackFilter, onlyRecommended, search]);

  const handleEnroll = async (courseId: number) => {
    if (!user) {
      openAuthModal();
      return;
    }
    if (user.role !== "client") {
      setFeedback("Only IT students & devs (client role) can enroll in courses.");
      return;
    }
    setFeedback(null);
    try {
      const res = await api.enrollInCourse(courseId);
      setFeedback(res.message);
      setEnrolledIds((prev) =>
        prev.includes(courseId) ? prev : [...prev, courseId]
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not enroll.");
    }
  };

  return (
    <SiteShell>
      <section className="pt-32 pb-24 md:pb-36">
        <div className="mx-auto max-w-[1360px] px-5 md:px-10">
          {/* Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[13px] font-semibold tracking-[0.12em] text-[#037A4E] uppercase">Course catalog</p>
              <h1 className="font-display text-[clamp(2.4rem,4.6vw,3.8rem)] leading-[1.05]">
                Learn IT, <span className="brand-text-gradient">with a tutor in every lesson.</span>
              </h1>
              <p className="text-[17px] leading-[1.6] text-[#4B5D78] max-w-[560px]">
                Every course comes with an AI tutor that knows the lessons, quizzes, a code checker and Teach-back.
                Start with a free course, pay in DZD when you&apos;re ready.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              {user?.role === "teacher" && (
                <Link
                  href="/studio/teacher"
                  className="px-5 py-2.5 rounded-xl brand-gradient text-white text-[14px] font-semibold hover:brightness-110 transition"
                >
                  + Publish new course
                </Link>
              )}
              <Link
                href={user ? "/roadmap" : "/profile"}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#002655]/15 bg-white hover:border-[#002655]/30 text-[14px] font-semibold transition"
              >
                <Sparkles size={16} className="text-[#037A4E]" /> {user ? "My AI roadmap" : "Sign in for recommendations"}
              </Link>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="rounded-2xl bg-white p-4 md:p-5 border border-[#002655]/8 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {["all", ...tracks].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTrackFilter(t)}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                    trackFilter === t ? "brand-gradient text-white" : "bg-white border border-[#002655]/12 text-[#002655] hover:border-[#002655]/30"
                  }`}
                >
                  {t === "all" ? "All tracks" : t}
                </button>
              ))}
              <span className="mx-1 h-5 w-px bg-[#002655]/15" aria-hidden />
              {(["all", "beginner", "intermediate", "advanced"] as const).map(
                (lvl) => (
                  <button
                    key={lvl === "all" ? "All levels" : lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-4 py-1.5 rounded-full text-[13px] font-medium capitalize transition-colors cursor-pointer ${
                      levelFilter === lvl
                        ? "bg-[#002655] text-[#F1F7F4]"
                        : "bg-[#F1F7F4] text-[#4B5D78] hover:bg-[#DCEEE6]"
                    }`}
                  >
                    {lvl}
                  </button>
                )
              )}

              {user?.role === "client" && (
                <button
                  type="button"
                  onClick={() => setOnlyRecommended((v) => !v)}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                    onlyRecommended
                      ? "bg-[#F2B711] text-[#002655]"
                      : "bg-[#F1F7F4] text-[#037A4E] border border-[#037A4E]/25"
                  }`}
                >
                  Matched to my goals
                </button>
              )}
            </div>

            <label className="relative w-full md:w-[280px]">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4B5D78]" aria-hidden />
              <span className="sr-only">Search courses</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Docker, Git, React..."
                className="w-full rounded-xl border border-[#002655]/15 bg-white pl-10 pr-4 py-2.5 text-[14px] text-[#002655] outline-none focus:border-[#03925D] focus:ring-2 focus:ring-[#03BE89]/25"
              />
            </label>
          </div>

          {feedback && (
            <div className="mb-8 p-4 rounded-xl bg-[#F2B711]/35 border border-[#F2B711] text-[14px] text-[#002655]">
              {feedback}
            </div>
          )}

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredCourses.map((course, idx) => {
              const isEnrolled = enrolledIds.includes(course.id);
              return (
                <article
                  key={course.id}
                  className="group rounded-2xl bg-white p-6 border border-[#002655]/8 shadow-[0_1px_2px_rgba(0,38,85,0.04)] hover:shadow-[0_16px_40px_rgba(0,38,85,0.10)] hover:-translate-y-0.5 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2 text-[12px] font-semibold">
                        <span className="rounded-full bg-[#002655]/6 px-2.5 py-1">{course.track ?? "IT"}</span>
                        <span className="rounded-full bg-[#002655]/6 px-2.5 py-1 capitalize">{course.level}</span>
                      </div>
                      <span className={`font-display text-[17px] ${course.price === 0 ? "text-[#037A4E]" : ""}`}>
                        {course.price === 0 ? "Free" : `${course.price.toLocaleString("en-US")} DZD`}
                      </span>
                    </div>
                    <h2 className="font-display text-[22px] leading-snug text-[#002655] group-hover:text-[#037A4E] transition-colors">
                      <Link href={`/courses/${course.id}`}>{course.title}</Link>
                    </h2>
                    <p className="mt-1 mb-3 text-[13px] text-[#037A4E] font-medium">🤖 AI tutor · Quiz · Code checker · Teach-back</p>
                    <p className="text-[15px] leading-[1.6] text-[#4B5D78] mb-5">
                      {course.description}
                    </p>

                    {course.tags && course.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {course.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full bg-[#DCEEE6] text-[#002655] text-[12px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#002655]/12 flex items-center justify-between gap-3">
                    <div className="text-[12px] text-[#4B5D78]">
                      <span className="block font-semibold text-[#002655]">{course.teacher?.name ?? "Mo3allim teacher"}</span>
                      <span>{course.learners_count ?? 0} learners</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/courses/${course.id}`}
                        className="px-4 py-2.5 rounded-xl border border-[#002655]/15 bg-white hover:border-[#002655]/30 text-[#002655] text-[13px] font-semibold transition"
                      >
                        Open
                      </Link>
                      <button
                        type="button"
                        disabled={isEnrolled}
                        onClick={() => handleEnroll(course.id)}
                        className="px-4 py-2.5 rounded-xl brand-gradient hover:brightness-110 text-white text-[13px] font-semibold transition cursor-pointer disabled:opacity-50"
                      >
                        {isEnrolled
                          ? "Enrolled"
                          : user
                          ? "Enroll now"
                          : "Sign in to enroll"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {apiCourses.length === 0 && (
            <p className="text-[15px] text-[#4B5D78]">Loading courses... (the backend must be running on port 8000)</p>
          )}
          {apiCourses.length > 0 && filteredCourses.length === 0 && (
            <p className="text-[15px] text-[#4B5D78]">No course matches these filters.</p>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
