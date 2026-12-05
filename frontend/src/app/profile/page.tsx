"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { RevealBlock, RevealHeadline } from "@/components/motion-primitives";
import { useAuth } from "@/context/AuthContext";
import { api, ApiCourse } from "@/lib/api";

const SKILL_OPTIONS = [
  "HTML/CSS",
  "JavaScript",
  "TypeScript",
  "Python",
  "PHP",
  "Laravel",
  "React",
  "Next.js",
  "SQL",
  "Git",
  "Docker",
  "REST APIs",
];

const GOAL_OPTIONS = [
  "AI Agents",
  "LLM Engineering",
  "RAG & Vector Search",
  "AI Interfaces",
  "Full-Stack AI",
  "Evals & Guardrails",
  "System Design",
];

export default function ProfilePage() {
  const { user, loading, openAuthModal, completeOnboarding, logout } =
    useAuth();

  const [skillsHave, setSkillsHave] = useState<string[]>(["JavaScript", "Git"]);
  const [learningGoals, setLearningGoals] = useState<string[]>([
    "AI Agents",
    "Full-Stack AI",
  ]);
  const [experienceLevel, setExperienceLevel] = useState<
    "student" | "junior" | "mid" | "senior"
  >("student");
  const [currentRole, setCurrentRole] = useState("IT Student");
  const [weeklyHours, setWeeklyHours] = useState(8);
  const [myCourses, setMyCourses] = useState<ApiCourse[]>([]);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.learner_profile) {
      setSkillsHave(user.learner_profile.skills_have);
      setLearningGoals(user.learner_profile.learning_goals);
      setExperienceLevel(user.learner_profile.experience_level);
      setCurrentRole(user.learner_profile.current_role ?? "IT Student");
      setWeeklyHours(user.learner_profile.weekly_hours);
    }
    if (user) {
      api
        .getMyCourses()
        .then((res) => setMyCourses(res.courses))
        .catch(() => {});
    }
  }, [user]);

  const toggle = (
    val: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    setSaving(true);
    try {
      await completeOnboarding({
        skills_have: skillsHave,
        learning_goals: learningGoals,
        experience_level: experienceLevel,
        current_role: currentRole,
        weekly_hours: weeklyHours,
      });
      setSavedNotice("Your IT skills and AI learning roadmap are saved.");
    } catch (err) {
      setSavedNotice(
        err instanceof Error ? err.message : "Could not save profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SiteShell>
      <section className="pt-32 pb-24 md:pb-36">
        <div className="mx-auto max-w-[1160px] px-5 md:px-10">
          <div className="mb-12 space-y-4">
            <RevealHeadline
              className="text-[clamp(2.6rem,5.4vw,5rem)] text-[#13213D]"
              lines={[
                { text: "Your studio" },
                { text: "profile & roadmap", accent: true, italic: true },
              ]}
            />
            <RevealBlock delay={0.1}>
              <p className="text-[16px] md:text-[18px] text-[#4A5672] max-w-[540px]">
                Manage your IT background, AI learning goals, and enrolled or
                published studio cohorts.
              </p>
            </RevealBlock>
          </div>

          {loading ? (
            <div className="paper-surface rounded-2xl p-8 border border-[#13213D]/12 font-mono-data text-[14px]">
              Loading studio profile...
            </div>
          ) : !user ? (
            <div className="paper-surface rounded-2xl p-8 md:p-12 border border-[#13213D]/12 max-w-[620px] space-y-5">
              <p className="font-handwriting text-[26px] text-[#1E4AA0]">
                Desk waiting for you
              </p>
              <h2 className="font-display text-[30px] text-[#13213D]">
                Sign in to view your profile
              </h2>
              <p className="text-[15px] text-[#4A5672] leading-relaxed">
                Sign in as an IT student/developer to save your current skills
                and AI learning goals, or as a teacher to publish new studio
                tracks.
              </p>
              <button
                type="button"
                onClick={openAuthModal}
                className="px-6 py-3 rounded-full bg-[#1E4AA0] hover:bg-[#13213D] text-[#F7F2E7] text-[15px] font-medium cursor-pointer transition-colors"
              >
                Sign in or create account
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Summary Card */}
              <aside className="lg:col-span-4 paper-surface rounded-2xl p-6 border border-[#13213D]/12 space-y-5">
                <div>
                  <span className="font-mono-data text-[12px] text-[#1E4AA0]">
                    {user.role === "teacher"
                      ? "Teacher / Mentor"
                      : "IT Student / Developer"}
                  </span>
                  <h2 className="font-display text-[28px] mt-1">{user.name}</h2>
                  <p className="text-[14px] text-[#4A5672]">{user.email}</p>
                </div>

                <div className="pt-4 border-t border-[#13213D]/12 flex flex-col gap-2.5">
                  <Link
                    href={
                      user.role === "teacher"
                        ? "/studio/teacher"
                        : "/studio/student"
                    }
                    className="w-full text-center px-4 py-2.5 rounded-full bg-[#F4B63F] text-[#13213D] text-[14px] font-medium hover:bg-[#1E4AA0] hover:text-[#F7F2E7] transition-colors"
                  >
                    Open {user.role === "teacher" ? "Teacher" : "Student"}{" "}
                    Studio
                  </Link>
                  <Link
                    href="/courses"
                    className="w-full text-center px-4 py-2.5 rounded-full border border-[#13213D]/20 text-[14px] hover:bg-[#E9DFCC] transition-colors"
                  >
                    Browse all courses
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full px-4 py-2.5 rounded-full border border-[#E2683C]/40 text-[#E2683C] hover:bg-[#E2683C] hover:text-[#FFFAF0] text-[14px] cursor-pointer transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              </aside>

              {/* Right Main Panel */}
              <div className="lg:col-span-8 space-y-8">
                {user.role === "client" && (
                  <form
                    onSubmit={handleSaveProfile}
                    className="paper-surface rounded-2xl p-6 md:p-8 border border-[#13213D]/12 space-y-6"
                  >
                    <h2 className="font-display text-[26px]">
                      Your IT Skills &amp; AI Goals
                    </h2>

                    {savedNotice && (
                      <div className="p-3.5 rounded-xl bg-[#F4B63F]/35 border border-[#F4B63F] text-[14px]">
                        {savedNotice}
                      </div>
                    )}

                    <div>
                      <label className="block text-[14px] font-medium mb-2">
                        Skills you already have
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {Array.from(
                          new Set([...SKILL_OPTIONS, ...skillsHave])
                        ).map((skill) => {
                          const active = skillsHave.includes(skill);
                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() =>
                                toggle(skill, skillsHave, setSkillsHave)
                              }
                              className={`px-3 py-1.5 rounded-full text-[13px] border cursor-pointer transition-colors ${
                                active
                                  ? "bg-[#1E4AA0] text-[#F7F2E7] border-[#1E4AA0]"
                                  : "bg-[#F7F2E7] text-[#13213D] border-[#13213D]/15"
                              }`}
                            >
                              {skill}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[14px] font-medium mb-2">
                        What you want to learn with AI
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {Array.from(
                          new Set([...GOAL_OPTIONS, ...learningGoals])
                        ).map((goal) => {
                          const active = learningGoals.includes(goal);
                          return (
                            <button
                              key={goal}
                              type="button"
                              onClick={() =>
                                toggle(goal, learningGoals, setLearningGoals)
                              }
                              className={`px-3 py-1.5 rounded-full text-[13px] border cursor-pointer transition-colors ${
                                active
                                  ? "bg-[#F4B63F] text-[#13213D] border-[#13213D]/30 font-medium"
                                  : "bg-[#F7F2E7] text-[#13213D] border-[#13213D]/15"
                              }`}
                            >
                              {goal}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={experienceLevel}
                        onChange={(e) =>
                          setExperienceLevel(
                            e.target.value as
                              | "student"
                              | "junior"
                              | "mid"
                              | "senior"
                          )
                        }
                        className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px]"
                      >
                        <option value="student">IT Student</option>
                        <option value="junior">Junior Dev</option>
                        <option value="mid">Mid-Level Dev</option>
                        <option value="senior">Senior Dev</option>
                      </select>

                      <input
                        type="text"
                        value={currentRole}
                        onChange={(e) => setCurrentRole(e.target.value)}
                        className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px]"
                      />

                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={weeklyHours}
                        onChange={(e) => setWeeklyHours(Number(e.target.value))}
                        className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px] font-mono-data"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-full bg-[#1E4AA0] hover:bg-[#13213D] text-[#F7F2E7] px-6 py-2.5 text-[14px] font-medium cursor-pointer disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save roadmap changes"}
                    </button>
                  </form>
                )}

                <div className="paper-surface rounded-2xl p-6 md:p-8 border border-[#13213D]/12">
                  <h2 className="font-display text-[26px] mb-4">
                    {user.role === "teacher"
                      ? `Published Courses (${myCourses.length})`
                      : `Enrolled Courses (${myCourses.length})`}
                  </h2>
                  {myCourses.length === 0 ? (
                    <p className="text-[15px] text-[#4A5672]">
                      {user.role === "teacher"
                        ? "You haven’t published any courses yet. Head to Teacher Studio to create one."
                        : "You aren’t enrolled in any tracks yet. Explore /courses to join a cohort."}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {myCourses.map((c) => (
                        <div
                          key={c.id}
                          className="p-4 rounded-xl bg-[#F7F2E7] border border-[#13213D]/10 flex items-center justify-between gap-4"
                        >
                          <div>
                            <h3 className="font-display text-[20px]">
                              {c.title}
                            </h3>
                            <p className="font-mono-data text-[12px] text-[#4A5672]">
                              {c.duration_weeks} weeks · {c.level} · {c.price === 0 ? "Free" : `${c.price} DZD`}
                            </p>
                          </div>
                          <Link
                            href="/courses"
                            className="link-sweep text-[14px] text-[#1E4AA0] font-medium"
                          >
                            View track →
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
