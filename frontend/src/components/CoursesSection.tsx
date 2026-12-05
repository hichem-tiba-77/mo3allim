"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useTransform,
  useReducedMotion,
  PanInfo,
} from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { COURSES, CoursePostcard } from "@/data/education";
import {
  EXPO_EASE,
  EditorialImage,
  PerforatedStamp,
  RevealBlock,
  RevealHeadline,
} from "./motion-primitives";

interface CoursesSectionProps {
  onSelectCourseForEnrollment: (courseName: string) => void;
}

export function CoursesSection({
  onSelectCourseForEnrollment,
}: CoursesSectionProps) {
  const [order, setOrder] = useState<number[]>([0, 1, 2, 3, 4]);
  const [flipped, setFlipped] = useState(false);
  const stackRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(stackRef, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-200, 200], [-10, 10]);

  const activeIndex = order[0];

  const cycleNext = () => {
    setFlipped(false);
    setOrder((prev) => [...prev.slice(1), prev[0]]);
  };

  const cyclePrev = () => {
    setFlipped(false);
    setOrder((prev) => [prev[prev.length - 1], ...prev.slice(0, -1)]);
  };

  const bringToFront = (targetIdx: number) => {
    setFlipped(false);
    setOrder((prev) => {
      const pos = prev.indexOf(targetIdx);
      if (pos <= 0) return prev;
      return [...prev.slice(pos), ...prev.slice(0, pos)];
    });
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const dist = Math.hypot(info.offset.x, info.offset.y);
    const speed = Math.hypot(info.velocity.x, info.velocity.y);
    if (dist > 130 || speed > 650) {
      cycleNext();
    }
    dragX.set(0);
    dragY.set(0);
  };

  return (
    <section id="courses" className="py-24 md:py-36">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: Headline + Index */}
          <div className="lg:col-span-5 space-y-8">
            <RevealHeadline
              className="text-[clamp(2.6rem,5.4vw,5rem)] text-[#13213D]"
              lines={[
                { text: "Nine AI tracks," },
                { text: "sent home" },
                { text: "like postcards", accent: true, italic: true },
              ]}
            />

            <RevealBlock delay={0.1}>
              <p className="text-[16px] md:text-[18px] leading-[1.6] text-[#4A5672] max-w-[440px]">
                Every track explores a core pillar of applied AI. Drag a card
                to shuffle the stack, or tap it to read the syllabus on the
                back.
              </p>
            </RevealBlock>

            {/* Course Index */}
            <div className="divide-y divide-[#13213D]/12 border-y border-[#13213D]/12">
              {COURSES.map((course, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => bringToFront(idx)}
                    className="w-full py-3.5 px-2 flex items-center justify-between text-left hover:bg-[#E9DFCC]/45 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="relative w-3 h-3 flex items-center justify-center">
                        {isActive && (
                          <motion.span
                            layoutId="course-index-dot"
                            transition={{
                              type: "spring",
                              stiffness: 350,
                              damping: 30,
                            }}
                            className="w-2.5 h-2.5 rounded-full bg-[#F4B63F]"
                          />
                        )}
                      </span>
                      <span className="font-mono-data text-[13px] text-[#4A5672]">
                        {course.number}
                      </span>
                      <span className="font-display text-[20px] text-[#13213D]">
                        {course.subtitle}
                      </span>
                    </div>
                    <span className="font-mono-data text-[13px] text-[#4A5672]">
                      {course.price === 0 ? "Free" : `from ${course.price} DZD`}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-[14px] text-[#4A5672]">
              Four more foundational AI labs—evals, fine-tuning, voice, and
              safety—some tracks are free.
            </p>
          </div>

          {/* Right: 3D Draggable Postcard Stack */}
          <div
            ref={stackRef}
            className="lg:col-span-6 lg:col-start-7 flex flex-col items-center"
          >
            <div
              className="relative w-full max-w-[540px] aspect-[4/5] md:aspect-[3/2]"
              style={{ perspective: 1400 }}
            >
              {[...order].reverse().map((courseIdx, revPos) => {
                const stackPos = order.length - 1 - revPos; // 0 is top
                const course: CoursePostcard = COURSES[courseIdx];
                const isTop = stackPos === 0;
                const offsetX = stackPos * 14;
                const offsetY = -stackPos * 12;
                const scale = 1 - stackPos * 0.035;

                return (
                  <motion.div
                    key={course.id}
                    drag={isTop}
                    dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                    dragElastic={0.7}
                    onDragEnd={isTop ? handleDragEnd : undefined}
                    whileDrag={{ scale: 1.04, cursor: "grabbing" }}
                    onClick={isTop ? () => setFlipped((f) => !f) : undefined}
                    style={{
                      zIndex: order.length - stackPos,
                      x: isTop ? dragX : offsetX,
                      y: isTop ? dragY : offsetY,
                      rotate: isTop ? dragRotate : course.initialRotate,
                      transformStyle: "preserve-3d",
                    }}
                    initial={
                      prefersReduced
                        ? { y: offsetY, opacity: 1 }
                        : { y: 260, opacity: 0 }
                    }
                    animate={
                      isInView || prefersReduced
                        ? {
                            x: isTop ? 0 : offsetX,
                            y: isTop ? 0 : offsetY,
                            scale,
                            rotate: course.initialRotate,
                            opacity: 1,
                          }
                        : { y: 260, opacity: 0 }
                    }
                    transition={{
                      duration: 0.9,
                      delay: isInView ? stackPos * 0.12 : 0,
                      ease: EXPO_EASE,
                    }}
                    className={`absolute inset-0 ${
                      isTop ? "cursor-grab" : "pointer-events-none"
                    }`}
                  >
                    {/* 3D Flipper */}
                    <motion.div
                      animate={{ rotateY: isTop && flipped ? 180 : 0 }}
                      transition={{
                        duration: 0.9,
                        ease: [0.7, 0, 0.2, 1],
                      }}
                      style={{ transformStyle: "preserve-3d" }}
                      className="relative w-full h-full"
                    >
                      {/* FRONT */}
                      <div
                        style={{ backfaceVisibility: "hidden" }}
                        className="paper-surface absolute inset-0 rounded-xl p-3 md:p-4 shadow-[0_20px_50px_rgba(19,33,61,0.16)] border border-[#13213D]/12 flex flex-col"
                      >
                        <div className="relative flex-1 rounded-lg overflow-hidden">
                          <EditorialImage
                            src={course.image}
                            alt={course.alt}
                            className="w-full h-full"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0"
                            style={{
                              background: `linear-gradient(180deg, transparent 25%, ${course.tint} 100%)`,
                            }}
                          />

                          {/* Yellow numbered disc */}
                          <span className="absolute top-4 left-4 w-10 h-10 rounded-full bg-[#F4B63F] text-[#13213D] font-mono-data text-[13px] font-medium flex items-center justify-center shadow-sm">
                            {course.number}
                          </span>

                          {/* Greetings from + Course Title */}
                          <div className="absolute bottom-5 left-5 right-5 text-[#FFFAF0]">
                            <p className="font-handwriting text-[26px] md:text-[30px] leading-none text-[#F4B63F]">
                              Greetings from
                            </p>
                            <h3 className="font-display text-[clamp(2.8rem,5.4vw,5rem)] leading-[0.95] tracking-[-0.03em] mt-1">
                              {course.title}
                            </h3>
                          </div>
                        </div>
                      </div>

                      {/* BACK */}
                      <div
                        style={{
                          backfaceVisibility: "hidden",
                          transform: "rotateY(180deg)",
                        }}
                        className="paper-surface absolute inset-0 rounded-xl p-5 md:p-7 shadow-[0_20px_50px_rgba(19,33,61,0.16)] border border-[#13213D]/12 grid grid-cols-1 md:grid-cols-12 gap-5"
                      >
                        {/* Left half: Mentor note */}
                        <div className="md:col-span-6 flex flex-col justify-between md:border-r md:border-[#13213D]/12 md:pr-5">
                          <div>
                            <p className="font-mono-data text-[12px] text-[#4A5672] mb-3">
                              Track {course.number} · {course.subtitle}
                            </p>
                            <p className="font-handwriting text-[23px] md:text-[26px] leading-[1.25] text-[#1E4AA0]">
                              {course.note}
                            </p>
                          </div>
                          <p className="font-handwriting text-[24px] text-[#1E4AA0] mt-3">
                            {course.mentor} x
                          </p>
                        </div>

                        {/* Right half: Stamp, Postmark, 4 ruled lines, Enroll link */}
                        <div className="md:col-span-6 flex flex-col justify-between">
                          <div className="flex items-start justify-end gap-3 relative">
                            {/* Postmark */}
                            <div
                              aria-hidden="true"
                              className="w-16 h-16 rounded-full border border-[#13213D]/30 flex flex-col items-center justify-center text-center -rotate-12 -mr-4 mt-1"
                            >
                              <span className="font-mono-data text-[8px] text-[#4A5672]">
                                LUMEN
                              </span>
                              <span className="font-mono-data text-[8px] text-[#4A5672]">
                                2027
                              </span>
                            </div>
                            <PerforatedStamp
                              color={course.stampColor}
                              label={(course.price === 0 ? "Free" : `${course.price} DZD`)}
                              sublabel="TUITION"
                            />
                          </div>

                          <div className="space-y-2 my-3 text-[13px] text-[#13213D]">
                            <div className="border-b border-[#13213D]/15 pb-1 flex justify-between">
                              <span className="text-[#4A5672]">Track</span>
                              <span className="font-medium">
                                {course.subtitle}
                              </span>
                            </div>
                            <div className="border-b border-[#13213D]/15 pb-1 flex justify-between">
                              <span className="text-[#4A5672]">Cohort</span>
                              <span className="font-mono-data">
                                {course.duration} · {course.seats}
                              </span>
                            </div>
                            <div className="border-b border-[#13213D]/15 pb-1 flex justify-between">
                              <span className="text-[#4A5672]">Format</span>
                              <span>{course.format}</span>
                            </div>
                            <div className="border-b border-[#13213D]/15 pb-1 flex justify-between">
                              <span className="text-[#4A5672]">Tuition</span>
                              <span className="font-mono-data font-medium">
                                {course.price === 0 ? "Free" : `${course.price} DZD`}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectCourseForEnrollment(course.subtitle);
                            }}
                            className="link-sweep self-start font-medium text-[14px] text-[#1E4AA0] cursor-pointer"
                          >
                            Enroll in this course →
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>

            {/* Stack Controls */}
            <div className="mt-10 flex items-center gap-4">
              <button
                type="button"
                aria-label="Previous course postcard"
                onClick={cyclePrev}
                className="group w-11 h-11 rounded-full border border-[#13213D]/20 bg-[#F7F2E7] hover:bg-[#13213D] hover:text-[#F7F2E7] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="px-5 py-2.5 rounded-full border border-[#13213D]/20 bg-[#F7F2E7] hover:bg-[#13213D] hover:text-[#F7F2E7] text-[14px] font-medium transition-colors cursor-pointer"
              >
                {flipped ? "View cover" : "Read the back"}
              </button>

              <button
                type="button"
                aria-label="Next course postcard"
                onClick={cycleNext}
                className="group w-11 h-11 rounded-full border border-[#13213D]/20 bg-[#F7F2E7] hover:bg-[#13213D] hover:text-[#F7F2E7] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
