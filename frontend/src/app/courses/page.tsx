"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import {
  PerforatedStamp,
  RevealBlock,
  RevealHeadline,
} from "@/components/motion-primitives";
import { useAuth } from "@/context/AuthContext";
import { api, ApiCourse } from "@/lib/api";
import { COURSES } from "@/data/education";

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

  // Use live Laravel courses when available, or gracefully fall back to curated studio tracks
  const displayCourses: ApiCourse[] = useMemo(() => {
    if (apiCourses.length > 0) return apiCourses;
    return COURSES.map((c, idx) => ({
      id: idx + 1,
      teacher_id: 1,
      title: c.subtitle,
      slug: c.id,
      subtitle: c.format,
      description: c.note,
      track_number: c.number,
      level: "intermediate",
      duration_weeks: parseInt(c.duration, 10) || 6,
      max_seats: parseInt(c.seats, 10) || 12,
      price: c.price,
      tags: [c.title, "Applied AI"],
      prerequisites: ["Git", "REST APIs"],
      is_published: true,
      teacher: { id: 1, name: c.mentor, email: "elena@lumenandslate.edu" },
    }));
  }, [apiCourses]);

  const filteredCourses = useMemo(() => {
    return displayCourses.filter((c) => {
      if (levelFilter !== "all" && c.level !== levelFilter) return false;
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
  }, [displayCourses, levelFilter, onlyRecommended, search]);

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
            <div className="lg:col-span-7 space-y-5">
              <RevealHeadline
                className="text-[clamp(2.6rem,5.4vw,5rem)] text-[#13213D]"
                lines={[
                  { text: "All studio tracks," },
                  { text: "built for AI craft", accent: true, italic: true },
                ]}
              />
              <RevealBlock delay={0.1}>
                <p className="text-[16px] md:text-[18px] leading-[1.6] text-[#4A5672] max-w-[540px]">
                  Every cohort is capped for real code reviews, eval critiques,
                  and calm mentorship. Filter by level or match against your
                  saved IT stack.
                </p>
              </RevealBlock>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              {user?.role === "teacher" && (
                <Link
                  href="/studio/teacher"
                  className="px-5 py-2.5 rounded-full bg-[#1E4AA0] text-[#F7F2E7] text-[14px] font-medium hover:bg-[#13213D] transition-colors"
                >
                  + Publish new course
                </Link>
              )}
              <Link
                href="/profile"
                className="px-5 py-2.5 rounded-full border border-[#13213D]/20 bg-[#F7F2E7] hover:bg-[#E9DFCC] text-[14px] font-medium transition-colors"
              >
                {user ? "View my profile" : "Sign in for recommendations"}
              </Link>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="paper-surface rounded-2xl p-4 md:p-5 border border-[#13213D]/12 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(["all", "beginner", "intermediate", "advanced"] as const).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-4 py-1.5 rounded-full text-[13px] font-medium capitalize transition-colors cursor-pointer ${
                      levelFilter === lvl
                        ? "bg-[#13213D] text-[#F7F2E7]"
                        : "bg-[#F7F2E7] text-[#4A5672] hover:bg-[#E9DFCC]"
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
                      ? "bg-[#F4B63F] text-[#13213D]"
                      : "bg-[#F7F2E7] text-[#1E4AA0] border border-[#1E4AA0]/25"
                  }`}
                >
                  Matched to my goals
                </button>
              )}
            </div>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search AI agents, RAG, Laravel..."
              className="w-full md:w-[280px] rounded-full border border-[#13213D]/18 bg-[#F7F2E7] px-4 py-2 text-[14px] text-[#13213D]"
            />
          </div>

          {feedback && (
            <div className="mb-8 p-4 rounded-xl bg-[#F4B63F]/35 border border-[#F4B63F] text-[14px] text-[#13213D]">
              {feedback}
            </div>
          )}

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredCourses.map((course, idx) => {
              const isEnrolled = enrolledIds.includes(course.id);
              const stampColors = ["#1E4AA0", "#E2683C", "#F4B63F", "#13213D"];
              const stampColor = stampColors[idx % stampColors.length];

              return (
                <article
                  key={course.id}
                  className="paper-surface rounded-2xl p-6 border border-[#13213D]/12 shadow-[0_14px_38px_rgba(19,33,61,0.07)] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div>
                        <span className="font-mono-data text-[12px] text-[#4A5672]">
                          Track {course.track_number ?? `0${idx + 1}`} ·{" "}
                          <span className="capitalize">{course.level}</span>
                        </span>
                        <h2 className="font-display text-[26px] leading-tight text-[#13213D] mt-1">
                          {course.title}
                        </h2>
                        {course.subtitle && (
                          <p className="font-handwriting text-[22px] text-[#1E4AA0] leading-snug mt-0.5">
                            {course.subtitle}
                          </p>
                        )}
                      </div>
                      <PerforatedStamp
                        color={stampColor}
                        label={(course.price === 0 ? "Free" : `${course.price} DZD`)}
                        sublabel={`${course.duration_weeks}W`}
                      />
                    </div>

                    <p className="text-[15px] leading-[1.6] text-[#4A5672] mb-5">
                      {course.description}
                    </p>

                    {course.tags && course.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {course.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full bg-[#E9DFCC] text-[#13213D] text-[12px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#13213D]/12 flex items-center justify-between gap-3">
                    <div className="text-[12px] text-[#4A5672]">
                      <span className="font-mono-data block">
                        {course.learners_count ?? 0}/{course.max_seats} seats
                      </span>
                      <span>Mentor: {course.teacher?.name ?? "Elena M."}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/courses/${course.id}`}
                        className="px-4 py-2.5 rounded-full border border-[#13213D]/20 bg-[#F7F2E7] hover:bg-[#E9DFCC] text-[#13213D] text-[13px] font-medium transition-colors"
                      >
                        Watch videos
                      </Link>
                      <button
                        type="button"
                        disabled={isEnrolled}
                        onClick={() => handleEnroll(course.id)}
                        className="px-5 py-2.5 rounded-full bg-[#1E4AA0] hover:bg-[#13213D] text-[#F7F2E7] text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-45"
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
        </div>
      </section>
    </SiteShell>
  );
}
