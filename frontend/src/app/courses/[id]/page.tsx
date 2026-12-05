"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { RevealHeadline } from "@/components/motion-primitives";
import { api, ApiCourse, ApiCourseVideo } from "@/lib/api";
import { AiTab, CourseAiPanel } from "@/components/ai/CourseAiPanel";
import { SmartVideo } from "@/components/ai/SmartVideo";

const FALLBACK_VIDEOS: ApiCourseVideo[] = [
  {
    id: 1,
    course_id: 1,
    title: "01 · Architecture & Studio Setup",
    description:
      "Core concepts, mental models, and setting up your local AI studio environment.",
    video_url:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    duration_seconds: 315,
    order_index: 1,
    is_preview: true,
  },
  {
    id: 2,
    course_id: 1,
    title: "02 · Live Build & Evals Walkthrough",
    description:
      "Step-by-step live coding session covering edge cases, latency budgets, and evaluation traces.",
    video_url:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    duration_seconds: 480,
    order_index: 2,
    is_preview: false,
  },
];

function formatDuration(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function CourseVideoStudioContent() {
  const params = useParams<{ id: string }>();
  const courseId = params?.id ?? "1";

  const [course, setCourse] = useState<ApiCourse | null>(null);
  const [videos, setVideos] = useState<ApiCourseVideo[]>(FALLBACK_VIDEOS);
  const [activeIdx, setActiveIdx] = useState(0);
  const [aiTab, setAiTab] = useState<AiTab>("tutor");

  useEffect(() => {
    api
      .getCourseVideos(courseId)
      .then((res) => {
        setCourse(res.course);
        if (res.videos.length > 0) {
          setVideos(res.videos);
        }
      })
      .catch(() => {
        // Keep fallback vibe videos if backend is offline
      });
  }, [courseId]);

  const activeVideo = videos[activeIdx] ?? videos[0];

  return (
    <SiteShell>
      <section className="pt-32 pb-24 md:pb-36">
        <div className="mx-auto max-w-[1360px] px-5 md:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <Link
                href="/courses"
                className="link-sweep text-[14px] text-[#1E4AA0] font-medium"
              >
                ← Back to all courses
              </Link>
              <RevealHeadline
                className="text-[clamp(2.2rem,4.5vw,4rem)] text-[#13213D] mt-3"
                lines={[
                  { text: course?.title ?? "Studio Video Track" },
                  {
                    text: course?.subtitle ?? "Watch & build along",
                    accent: true,
                    italic: true,
                  },
                ]}
              />
            </div>

            <div className="font-mono-data text-[13px] text-[#4A5672] bg-[#F7F2E7] px-4 py-2 rounded-full border border-[#13213D]/12">
              {videos.length} lessons · Mentor:{" "}
              {course?.teacher?.name ?? "Elena M."}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Video Player Card */}
            <div className="lg:col-span-7 paper-surface rounded-2xl p-4 md:p-6 border border-[#13213D]/14 shadow-[0_18px_48px_rgba(19,33,61,0.08)]">
              <SmartVideo
                src={activeVideo.video_url}
                courseId={Number(courseId)}
                videoId={activeVideo.id}
                onAskMore={() => {
                  setAiTab("tutor");
                  document.getElementById("ai-panel")?.scrollIntoView({ behavior: "smooth" });
                }}
              />

              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="font-display text-[26px] text-[#13213D]">
                  {activeVideo.title}
                </h2>
                <span className="font-mono-data text-[13px] text-[#1E4AA0]">
                  {formatDuration(activeVideo.duration_seconds)}
                </span>
              </div>

              {(activeVideo.content || activeVideo.description) && (
                <p
                  dir="auto"
                  className="mt-3 text-[16px] leading-[1.7] text-[#4A5672] whitespace-pre-line"
                >
                  {activeVideo.content || activeVideo.description}
                </p>
              )}

              <p className="font-handwriting text-[23px] text-[#1E4AA0] mt-4">
                Lesson notes &amp; transcript are indexed for your AI study
                mentor.
              </p>
            </div>

            {/* Playlist Sidebar */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <CourseAiPanel
              courseId={Number(courseId)}
              videoId={activeVideo.id}
              lessonTitle={activeVideo.title}
              exercise={course?.exercise}
              tab={aiTab}
              onTabChange={setAiTab}
            />
            <aside className="paper-surface rounded-2xl p-5 md:p-6 border border-[#13213D]/14 space-y-3">
              <h3 className="font-display text-[22px] text-[#13213D] mb-2">
                Studio playlist
              </h3>

              {videos.map((v, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#1E4AA0] text-[#F7F2E7] border-[#1E4AA0]"
                        : "bg-[#F7F2E7] text-[#13213D] border-[#13213D]/12 hover:bg-[#E9DFCC]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[14px]">{v.title}</span>
                      <span className="font-mono-data text-[12px] opacity-80 shrink-0">
                        {formatDuration(v.duration_seconds)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </aside>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

export default function CourseVideoStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F0E6] flex items-center justify-center font-mono-data text-[14px] text-[#13213D]">
          Loading studio video...
        </div>
      }
    >
      <CourseVideoStudioContent />
    </Suspense>
  );
}
