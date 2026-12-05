"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/RoleGuard";
import { SiteShell } from "@/components/SiteShell";
import { api, ApiCourse } from "@/lib/api";
import { TeacherAiPanel } from "@/components/ai/TeacherAiPanel";

function TeacherStudioView() {
  const { user, logout } = useAuth();
  const [myCourses, setMyCourses] = useState<ApiCourse[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">(
    "intermediate"
  );
  const [durationWeeks, setDurationWeeks] = useState(6);
  const [maxSeats, setMaxSeats] = useState(12);
  const [price, setPrice] = useState(250);
  const [tagsInput, setTagsInput] = useState("AI Agents, Python, Evals");
  const [submitting, setSubmitting] = useState(false);

  // Add video lesson form
  const [videoCourseId, setVideoCourseId] = useState<number | "">("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState(
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
  );
  const [videoDesc, setVideoDesc] = useState("");
  const [addingVideo, setAddingVideo] = useState(false);

  const loadCourses = async () => {
    try {
      const res = await api.getMyCourses();
      setMyCourses(res.courses);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const res = await api.createCourse({
        title,
        subtitle,
        description,
        level,
        duration_weeks: durationWeeks,
        max_seats: maxSeats,
        price,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        prerequisites: ["Git", "REST APIs"],
      });
      setMessage(res.message);
      setTitle("");
      setSubtitle("");
      setDescription("");
      await loadCourses();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not create course");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setMessage(null);
    try {
      await api.deleteCourse(id);
      setMessage("Course deleted.");
      await loadCourses();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not delete course");
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = videoCourseId || myCourses[0]?.id;
    if (!targetId) return;
    setMessage(null);
    setAddingVideo(true);
    try {
      const res = await api.addCourseVideo(Number(targetId), {
        title: videoTitle,
        video_url: videoUrl,
        description: videoDesc,
      });
      setMessage(res.message);
      setVideoTitle("");
      setVideoDesc("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not add video");
    } finally {
      setAddingVideo(false);
    }
  };

  return (
    <SiteShell>
      <div className="pt-32 pb-24 px-5 md:px-10">
        <div className="mx-auto max-w-[1160px] space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#13213D]/12">
          <div>
            <p className="font-mono-data text-[12px] text-[#1E4AA0]">
              Protected Route · Teacher &amp; Mentor Studio
            </p>
            <h1 className="font-display text-[34px] md:text-[42px] leading-tight">
              {user?.name}’s Courses
            </h1>
          </div>
          <div className="flex items-center gap-3">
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

        <TeacherAiPanel courses={myCourses} />

        {message && (
          <div className="p-4 rounded-xl bg-[#F4B63F]/30 border border-[#F4B63F] text-[14px]">
            {message}
          </div>
        )}

        <form
          onSubmit={handleCreate}
          className="paper-surface rounded-2xl p-6 border border-[#13213D]/12 space-y-4"
        >
          <h2 className="font-display text-[24px]">
            Publish a new AI / IT course
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Course title"
              className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[14px]"
            />
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Subtitle"
              className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[14px]"
            />
          </div>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Course syllabus & outcomes for IT students and devs"
            className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[14px]"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <select
              value={level}
              onChange={(e) =>
                setLevel(
                  e.target.value as "beginner" | "intermediate" | "advanced"
                )
              }
              className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px]"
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
              className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px] font-mono-data"
            />
            <input
              type="number"
              min={1}
              value={maxSeats}
              onChange={(e) => setMaxSeats(Number(e.target.value))}
              className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px] font-mono-data"
            />
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3 py-2 text-[14px] font-mono-data"
            />
          </div>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[14px]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#1E4AA0] hover:bg-[#13213D] text-[#F7F2E7] px-6 py-2.5 text-[14px] font-medium cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Publishing..." : "Publish course"}
          </button>
        </form>

        {myCourses.length > 0 && (
          <form
            onSubmit={handleAddVideo}
            className="paper-surface rounded-2xl p-6 border border-[#13213D]/12 space-y-4"
          >
            <h2 className="font-display text-[24px]">
              Add a video lesson to a course
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={videoCourseId || myCourses[0]?.id}
                onChange={(e) => setVideoCourseId(Number(e.target.value))}
                className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[14px]"
              >
                {myCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="Lesson title (e.g. 03 · Prompt Caching)"
                className="rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <input
              type="url"
              required
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Video MP4 URL"
              className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[14px]"
            />
            <textarea
              rows={2}
              value={videoDesc}
              onChange={(e) => setVideoDesc(e.target.value)}
              placeholder="Lesson summary / transcript notes for learners & AI mentor"
              className="w-full rounded-xl border border-[#13213D]/20 bg-[#F7F2E7] px-3.5 py-2.5 text-[14px]"
            />
            <button
              type="submit"
              disabled={addingVideo}
              className="rounded-full bg-[#F4B63F] hover:bg-[#1E4AA0] text-[#13213D] hover:text-[#F7F2E7] px-6 py-2.5 text-[14px] font-medium cursor-pointer transition-colors disabled:opacity-50"
            >
              {addingVideo ? "Adding..." : "Add video lesson"}
            </button>
          </form>
        )}

        <section className="space-y-3">
          <h2 className="font-display text-[26px]">
            Your Published Courses ({myCourses.length})
          </h2>
          {myCourses.map((c) => (
            <div
              key={c.id}
              className="paper-surface rounded-xl p-5 border border-[#13213D]/12 flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-display text-[21px]">{c.title}</h3>
                <p className="font-mono-data text-[12px] text-[#4A5672] mt-1">
                  {c.learners_count ?? 0}/{c.max_seats} seats · {c.price === 0 ? "Free" : `${c.price} DZD`} ·{" "}
                  {c.duration_weeks} wks
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(c.id)}
                className="px-4 py-2 rounded-full border border-[#E2683C]/40 text-[#E2683C] hover:bg-[#E2683C] hover:text-[#FFFAF0] text-[13px] cursor-pointer transition-colors"
              >
                Delete
              </button>
            </div>
          ))}
        </section>
      </div>
      </div>
    </SiteShell>
  );
}

export default function TeacherStudioPage() {
  return (
    <RoleGuard allowedRole="teacher">
      <TeacherStudioView />
    </RoleGuard>
  );
}
