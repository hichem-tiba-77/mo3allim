"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { RevealHeadline } from "@/components/motion-primitives";
import { api, ApiCourse, ApiCourseVideo } from "@/lib/api";
import { AiTab, CourseAiPanel } from "@/components/ai/CourseAiPanel";
import { MasteryMap } from "@/components/ai/MasteryMap";
import type { AiSource } from "@/lib/ai";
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

  // RAG sources: clicking a lesson badge in an AI answer jumps to that lesson.
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("lesson");
    if (want) {
      const i = videos.findIndex((v) => String(v.id) === want);
      if (i >= 0) setActiveIdx(i);
    }
    const onOpen = (e: Event) => {
      const src = (e as CustomEvent<AiSource>).detail;
      const i = videos.findIndex((v) => v.id === src.video_id);
      if (i >= 0) {
        e.preventDefault();
        setActiveIdx(i);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    window.addEventListener("lesson:open", onOpen);
    return () => window.removeEventListener("lesson:open", onOpen);
  }, [videos]);

  const activeVideo = videos[activeIdx] ?? videos[0];

  return (
    <SiteShell>
      <section className="pt-32 pb-24 md:pb-36">
        <div className="mx-auto max-w-[1360px] px-5 md:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <Link
                href="/courses"
                className="link-sweep text-[14px] text-[#037A4E] font-medium"
              >
                ← Back to all courses
              </Link>
              <RevealHeadline
                className="text-[clamp(2.2rem,4.5vw,4rem)] text-[#002655] mt-3"
                lines={[
                  { text: course?.title ?? "Course" },
                  {
                    text: course?.subtitle ?? "Learn with your AI tutor",
                    accent: true,
                    italic: true,
                  },
                ]}
              />
            </div>

            <div className="font-mono-data text-[13px] text-[#4B5D78] bg-[#F1F7F4] px-4 py-2 rounded-full border border-[#002655]/12">
              {videos.length} lessons · Teacher:{" "}
              {course?.teacher?.name ?? "Mo3allim"}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Video Player Card */}
            <div className="lg:col-span-7 paper-surface rounded-2xl p-4 md:p-6 border border-[#002655]/14 shadow-[0_18px_48px_rgba(0,38,85,0.08)]">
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
                <h2 className="font-display text-[26px] text-[#002655]">
                  {activeVideo.title}
                </h2>
                <span className="font-mono-data text-[13px] text-[#037A4E]">
                  {formatDuration(activeVideo.duration_seconds)}
                </span>
              </div>

              {(activeVideo.content || activeVideo.description) && (
                <p
                  dir="auto"
                  className="mt-3 text-[16px] leading-[1.7] text-[#4B5D78] whitespace-pre-line"
                >
                  {activeVideo.content || activeVideo.description}
                </p>
              )}

              <p className="text-[14px] font-semibold tracking-wide text-[#037A4E] mt-4">
                Your AI tutor has read this lesson. Ask it anything in the panel.
              </p>
              <div className="mt-6">
                <MasteryMap courseId={Number(courseId)} />
              </div>
            </div>
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <CourseAiPanel
              courseId={Number(courseId)}
              videoId={activeVideo.id}
              lessonTitle={activeVideo.title}
              exercise={course?.exercise}
              tab={aiTab}
              onTabChange={setAiTab}
            />
            <aside className="paper-surface rounded-2xl p-5 md:p-6 border border-[#002655]/14 space-y-3">
              <h3 className="font-display text-[22px] text-[#002655] mb-2">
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
                        ? "bg-[#037A4E] text-[#F1F7F4] border-[#037A4E]"
                        : "bg-[#F1F7F4] text-[#002655] border-[#002655]/12 hover:bg-[#DCEEE6]"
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
        <div className="min-h-screen bg-[#F7FAF9] flex items-center justify-center font-mono-data text-[14px] text-[#002655]">
          Loading studio video...
        </div>
      }
    >
      <CourseVideoStudioContent />
    </Suspense>
  );
}
