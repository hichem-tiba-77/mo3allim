"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { EXPO_EASE } from "./motion-primitives";

const SUGGESTED_SKILLS = [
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

const SUGGESTED_GOALS = [
  "AI Agents",
  "LLM Engineering",
  "RAG & Vector Search",
  "AI Interfaces",
  "Full-Stack AI",
  "Evals & Guardrails",
  "System Design",
  "Fine-Tuning",
];

export function OnboardingModal() {
  const {
    user,
    onboardingModalOpen,
    closeOnboardingModal,
    completeOnboarding,
  } = useAuth();

  const [skillsHave, setSkillsHave] = useState<string[]>(
    user?.learner_profile?.skills_have ?? ["JavaScript", "Git"]
  );
  const [learningGoals, setLearningGoals] = useState<string[]>(
    user?.learner_profile?.learning_goals ?? ["AI Agents", "Full-Stack AI"]
  );
  const [customSkill, setCustomSkill] = useState("");
  const [customGoal, setCustomGoal] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<
    "student" | "junior" | "mid" | "senior"
  >(user?.learner_profile?.experience_level ?? "student");
  const [currentRole, setCurrentRole] = useState(
    user?.learner_profile?.current_role ?? "IT Student"
  );
  const [weeklyHours, setWeeklyHours] = useState(
    user?.learner_profile?.weekly_hours ?? 8
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleItem = (
    item: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter(
      list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
    );
  };

  const addCustom = (
    value: string,
    clear: () => void,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (!list.includes(trimmed)) setter([...list, trimmed]);
    clear();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (skillsHave.length === 0 || learningGoals.length === 0) {
      setError("Please select at least one skill you have and one AI goal.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await completeOnboarding({
        skills_have: skillsHave,
        learning_goals: learningGoals,
        experience_level: experienceLevel,
        current_role: currentRole,
        weekly_hours: weeklyHours,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {onboardingModalOpen && user?.role === "client" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="First-login IT & AI skills onboarding"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#13213D]/45 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.4, ease: EXPO_EASE }}
            className="paper-surface w-full max-w-[620px] rounded-2xl border border-[#13213D]/15 shadow-[0_24px_60px_rgba(19,33,61,0.22)] p-6 md:p-8 text-[#13213D] my-8"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="font-handwriting text-[24px] text-[#1E4AA0] leading-none">
                  First-time studio setup
                </p>
                <h2 className="font-display text-[30px] md:text-[34px] leading-tight mt-1">
                  Tell us your stack &amp; AI goals
                </h2>
                <p className="text-[14px] text-[#4A5672] mt-1">
                  We save this to tailor your IT &amp; AI course roadmap.
                </p>
              </div>
              {user.has_completed_onboarding && (
                <button
                  type="button"
                  onClick={closeOnboardingModal}
                  className="px-3 py-1 rounded-full bg-[#E9DFCC] text-[13px] cursor-pointer"
                >
                  Close
                </button>
              )}
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-[#E2683C]/15 border border-[#E2683C]/40 text-[13px]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Skills you have */}
              <div>
                <label className="block text-[14px] font-medium mb-2">
                  1. Skills you already have (IT / Dev)
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {Array.from(
                    new Set([...SUGGESTED_SKILLS, ...skillsHave])
                  ).map((skill) => {
                    const active = skillsHave.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          toggleItem(skill, skillsHave, setSkillsHave)
                        }
                        className={`px-3 py-1.5 rounded-full text-[13px] border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#1E4AA0] text-[#F7F2E7] border-[#1E4AA0]"
                            : "bg-[#F7F2E7] text-[#13213D] border-[#13213D]/15 hover:bg-[#E9DFCC]"
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    placeholder="Add another skill (e.g. Rust, GraphQL)"
                    className="flex-1 rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addCustom(
                        customSkill,
                        () => setCustomSkill(""),
                        skillsHave,
                        setSkillsHave
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-[#E9DFCC] hover:bg-[#F4B63F] text-[13px] font-medium cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Learning goals */}
              <div>
                <label className="block text-[14px] font-medium mb-2">
                  2. What you want to learn next
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {Array.from(
                    new Set([...SUGGESTED_GOALS, ...learningGoals])
                  ).map((goal) => {
                    const active = learningGoals.includes(goal);
                    return (
                      <button
                        key={goal}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          toggleItem(goal, learningGoals, setLearningGoals)
                        }
                        className={`px-3 py-1.5 rounded-full text-[13px] border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#F4B63F] text-[#13213D] border-[#13213D]/30 font-medium"
                            : "bg-[#F7F2E7] text-[#13213D] border-[#13213D]/15 hover:bg-[#E9DFCC]"
                        }`}
                      >
                        {goal}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customGoal}
                    onChange={(e) => setCustomGoal(e.target.value)}
                    placeholder="Add another learning goal"
                    className="flex-1 rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      addCustom(
                        customGoal,
                        () => setCustomGoal(""),
                        learningGoals,
                        setLearningGoals
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-[#E9DFCC] hover:bg-[#F4B63F] text-[13px] font-medium cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Level & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[13px] text-[#4A5672] mb-1">
                    Level
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) =>
                      setExperienceLevel(
                        e.target.value as "student" | "junior" | "mid" | "senior"
                      )
                    }
                    className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px]"
                  >
                    <option value="student">IT Student</option>
                    <option value="junior">Junior Dev</option>
                    <option value="mid">Mid-Level Dev</option>
                    <option value="senior">Senior Dev</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] text-[#4A5672] mb-1">
                    Current role
                  </label>
                  <input
                    type="text"
                    value={currentRole}
                    onChange={(e) => setCurrentRole(e.target.value)}
                    className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px]"
                  />
                </div>

                <div>
                  <label className="block text-[13px] text-[#4A5672] mb-1">
                    Hours / week
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={weeklyHours}
                    onChange={(e) =>
                      setWeeklyHours(Math.max(1, Number(e.target.value)))
                    }
                    className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px] font-mono-data"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-full bg-[#1E4AA0] hover:bg-[#13213D] text-[#F7F2E7] py-3 text-[15px] font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {saving ? "Saving your roadmap..." : "Save skills & enter studio"}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
