"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { api, ApiCourse } from "@/lib/api";
import { EXPO_EASE } from "./motion-primitives";

export function StudioWorkspaceModal() {
  const {
    user,
    workspaceModalOpen,
    closeWorkspaceModal,
    openOnboardingModal,
    logout,
    courses,
    refreshCourses,
  } = useAuth();

  const [myCourses, setMyCourses] = useState<ApiCourse[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Teacher new course form
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">(
    "intermediate"
  );
  const [durationWeeks, setDurationWeeks] = useState(6);
  const [maxSeats, setMaxSeats] = useState(12);
  const [price, setPrice] = useState(240);
  const [tagsInput, setTagsInput] = useState("AI Agents, Python, Evals");
  const [submitting, setSubmitting] = useState(false);

  const loadMyCourses = async () => {
    if (!user) return;
    try {
      const res = await api.getMyCourses();
      setMyCourses(res.courses);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (workspaceModalOpen && user) {
      loadMyCourses();
      refreshCourses(user.role === "client");
    }
  }, [workspaceModalOpen, user]);

  const handleEnroll = async (courseId: number) => {
    setStatusMessage(null);
    try {
      const res = await api.enrollInCourse(courseId);
      setStatusMessage(res.message);
      await loadMyCourses();
      await refreshCourses(true);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Could not enroll"
      );
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setSubmitting(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await api.createCourse({
        title,
        subtitle,
        description,
        level,
        duration_weeks: durationWeeks,
        max_seats: maxSeats,
        price,
        tags,
        prerequisites: ["Git", "REST APIs"],
      });
      setStatusMessage(res.message);
      setTitle("");
      setSubtitle("");
      setDescription("");
      await loadMyCourses();
      await refreshCourses(false);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Could not create course"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCourse = async (courseId: number) => {
    setStatusMessage(null);
    try {
      await api.deleteCourse(courseId);
      setStatusMessage("Course removed.");
      await loadMyCourses();
      await refreshCourses(false);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "Could not delete course"
      );
    }
  };

  return (
    <AnimatePresence>
      {workspaceModalOpen && user && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Studio workspace"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#13213D]/45 overflow-y-auto"
          onClick={closeWorkspaceModal}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EXPO_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="paper-surface w-full max-w-[820px] max-h-[88vh] overflow-y-auto rounded-2xl border border-[#13213D]/15 shadow-[0_24px_60px_rgba(19,33,61,0.22)] p-6 md:p-8 text-[#13213D]"
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#13213D]/12">
              <div>
                <p className="font-mono-data text-[12px] text-[#1E4AA0]">
                  {user.role === "teacher"
                    ? "Teacher Studio"
                    : "IT Student & Dev Desk"}
                </p>
                <h2 className="font-display text-[30px] leading-tight mt-0.5">
                  {user.name}
                </h2>
                <p className="text-[13px] text-[#4A5672]">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={
                    user.role === "teacher"
                      ? "/studio/teacher"
                      : "/studio/student"
                  }
                  onClick={closeWorkspaceModal}
                  className="px-3.5 py-1.5 rounded-full bg-[#F4B63F] text-[#13213D] text-[13px] font-medium hover:bg-[#1E4AA0] hover:text-[#F7F2E7] transition-colors"
                >
                  Full workspace
                </Link>
                {user.role === "client" && (
                  <button
                    type="button"
                    onClick={() => {
                      closeWorkspaceModal();
                      openOnboardingModal();
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[#E9DFCC] hover:bg-[#F4B63F] text-[13px] font-medium cursor-pointer transition-colors"
                  >
                    Edit skills &amp; goals
                  </button>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="px-3.5 py-1.5 rounded-full border border-[#13213D]/20 hover:bg-[#E2683C] hover:text-[#FFFAF0] hover:border-transparent text-[13px] cursor-pointer transition-colors"
                >
                  Sign out
                </button>
                <button
                  type="button"
                  onClick={closeWorkspaceModal}
                  className="px-3.5 py-1.5 rounded-full bg-[#13213D] text-[#F7F2E7] text-[13px] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {statusMessage && (
              <div className="mt-4 p-3 rounded-xl bg-[#F4B63F]/30 border border-[#F4B63F] text-[14px]">
                {statusMessage}
              </div>
            )}

            {/* CLIENT VIEW */}
            {user.role === "client" && (
              <div className="mt-6 space-y-8">
                {user.learner_profile && (
                  <div className="p-4 rounded-xl bg-[#F7F2E7] border border-[#13213D]/10 space-y-2">
                    <p className="text-[13px] font-medium text-[#13213D]">
                      Your saved IT &amp; AI profile (
                      {user.learner_profile.experience_level} ·{" "}
                      {user.learner_profile.weekly_hours} hrs/wk)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {user.learner_profile.skills_have.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-full bg-[#1E4AA0]/10 text-[#1E4AA0] text-[12px]"
                        >
                          Have: {s}
                        </span>
                      ))}
                      {user.learner_profile.learning_goals.map((g) => (
                        <span
                          key={g}
                          className="px-2.5 py-0.5 rounded-full bg-[#F4B63F]/45 text-[#13213D] text-[12px]"
                        >
                          Goal: {g}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-display text-[22px] mb-3">
                    My enrolled courses ({myCourses.length})
                  </h3>
                  {myCourses.length === 0 ? (
                    <p className="text-[14px] text-[#4A5672]">
                      You haven’t enrolled in a cohort yet. Pick a recommended
                      track below.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {myCourses.map((c) => (
                        <div
                          key={c.id}
                          className="p-4 rounded-xl bg-[#F7F2E7] border border-[#13213D]/12"
                        >
                          <p className="font-display text-[19px]">{c.title}</p>
                          <p className="text-[13px] text-[#4A5672] mt-1">
                            {c.duration_weeks} weeks · {c.level}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-display text-[22px] mb-3">
                    Recommended AI &amp; IT courses
                  </h3>
                  <div className="space-y-3">
                    {courses.map((c) => {
                      const enrolled = myCourses.some((m) => m.id === c.id);
                      return (
                        <div
                          key={c.id}
                          className="p-4 rounded-xl bg-[#F7F2E7] border border-[#13213D]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display text-[20px]">
                                {c.title}
                              </span>
                              {typeof c.match_score === "number" &&
                                c.match_score > 0 && (
                                  <span className="font-mono-data text-[11px] px-2 py-0.5 rounded-full bg-[#F4B63F] text-[#13213D]">
                                    Match +{c.match_score}
                                  </span>
                                )}
                            </div>
                            <p className="text-[13px] text-[#4A5672] mt-1">
                              {c.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={enrolled}
                            onClick={() => handleEnroll(c.id)}
                            className="shrink-0 px-4 py-2 rounded-full bg-[#1E4AA0] hover:bg-[#13213D] text-[#F7F2E7] text-[13px] font-medium cursor-pointer disabled:opacity-45"
                          >
                            {enrolled ? "Enrolled" : `Enroll · ${c.price} DZD`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TEACHER VIEW */}
            {user.role === "teacher" && (
              <div className="mt-6 space-y-8">
                <form
                  onSubmit={handleCreateCourse}
                  className="p-5 rounded-xl bg-[#F7F2E7] border border-[#13213D]/12 space-y-4"
                >
                  <h3 className="font-display text-[22px]">
                    Add a new AI / IT course
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Course title (e.g. Prompt Engineering Lab)"
                      className="rounded-xl border border-[#13213D]/20 bg-[#FFFAF0] px-3 py-2 text-[14px]"
                    />
                    <input
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="Subtitle"
                      className="rounded-xl border border-[#13213D]/20 bg-[#FFFAF0] px-3 py-2 text-[14px]"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What will IT students and developers build?"
                    className="w-full rounded-xl border border-[#13213D]/20 bg-[#FFFAF0] px-3 py-2 text-[14px]"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <select
                      value={level}
                      onChange={(e) =>
                        setLevel(
                          e.target.value as
                            | "beginner"
                            | "intermediate"
                            | "advanced"
                        )
                      }
                      className="rounded-xl border border-[#13213D]/20 bg-[#FFFAF0] px-3 py-2 text-[14px]"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={durationWeeks}
                      onChange={(e) => setDurationWeeks(Number(e.target.value))}
                      placeholder="Weeks"
                      className="rounded-xl border border-[#13213D]/20 bg-[#FFFAF0] px-3 py-2 text-[14px] font-mono-data"
                    />
                    <input
                      type="number"
                      min={1}
                      value={maxSeats}
                      onChange={(e) => setMaxSeats(Number(e.target.value))}
                      placeholder="Max seats"
                      className="rounded-xl border border-[#13213D]/20 bg-[#FFFAF0] px-3 py-2 text-[14px] font-mono-data"
                    />
                    <input
                      type="number"
                      min={0}
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      placeholder="Price (DZD)"
                      className="rounded-xl border border-[#13213D]/20 bg-[#FFFAF0] px-3 py-2 text-[14px] font-mono-data"
                    />
                  </div>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="Comma-separated tags (e.g. AI Agents, Python, Evals)"
                    className="w-full rounded-xl border border-[#13213D]/20 bg-[#FFFAF0] px-3 py-2 text-[14px]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-[#1E4AA0] hover:bg-[#13213D] text-[#F7F2E7] px-6 py-2.5 text-[14px] font-medium cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? "Publishing..." : "Publish course"}
                  </button>
                </form>

                <div>
                  <h3 className="font-display text-[22px] mb-3">
                    Your published courses ({myCourses.length})
                  </h3>
                  <div className="space-y-3">
                    {myCourses.map((c) => (
                      <div
                        key={c.id}
                        className="p-4 rounded-xl bg-[#F7F2E7] border border-[#13213D]/12 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-display text-[20px]">{c.title}</p>
                          <p className="font-mono-data text-[12px] text-[#4A5672] mt-0.5">
                            {c.learners_count ?? 0}/{c.max_seats} seats ·{" "}
                            {c.price} DZD · {c.duration_weeks} wks
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(c.id)}
                          className="px-3.5 py-1.5 rounded-full border border-[#E2683C]/40 text-[#E2683C] hover:bg-[#E2683C] hover:text-[#FFFAF0] text-[13px] cursor-pointer transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
