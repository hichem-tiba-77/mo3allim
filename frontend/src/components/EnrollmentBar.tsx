"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useReducedMotion,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { EXPO_EASE, MagneticButton } from "./motion-primitives";

interface EnrollmentBarProps {
  footerVisible: boolean;
  externalOpenSignal: number;
  selectedCourseName?: string | null;
}

const MONTHS = [
  {
    name: "July 2027",
    daysInMonth: 31,
    startOffset: 3, // July 1, 2027 is Thursday (0=Mon..6=Sun -> 3)
    monthIndex: 6,
  },
  {
    name: "August 2027",
    daysInMonth: 31,
    startOffset: 6, // Aug 1, 2027 is Sunday
    monthIndex: 7,
  },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function formatShortDate(monthIdx: number, day: number) {
  const d = new Date(2027, monthIdx, day);
  const wd = d.toLocaleDateString("en-US", { weekday: "short" });
  const mo = d.toLocaleDateString("en-US", { month: "short" });
  return `${wd}, ${mo} ${day}`;
}

export function EnrollmentBar({
  footerVisible,
  externalOpenSignal,
  selectedCourseName,
}: EnrollmentBarProps) {
  const { scrollY } = useScroll();
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const [barVisible, setBarVisible] = useState(true);
  const [activePopover, setActivePopover] = useState<
    "dates" | "learners" | null
  >(null);
  const [monthCursor, setMonthCursor] = useState(0);

  // Selected days represented as continuous day index from July 1 (1..62)
  const [startDay, setStartDay] = useState<number>(10); // Jul 10
  const [endDay, setEndDay] = useState<number>(13); // Jul 13
  const [hoverDay, setHoverDay] = useState<number | null>(null);
  const [selectingEnd, setSelectingEnd] = useState(false);

  const [learners, setLearners] = useState(2);
  const [prevLearners, setPrevLearners] = useState(2);
  const [checkState, setCheckState] = useState<
    "idle" | "checking" | "available"
  >("idle");

  // Scroll hide/show logic
  useEffect(() => {
    let lastY = 0;
    const unsub = scrollY.on("change", (latest) => {
      if (latest > 400 && latest > lastY + 4) {
        setBarVisible(false);
        setActivePopover(null);
      } else if (latest < lastY - 4 || latest <= 400) {
        setBarVisible(true);
      }
      lastY = latest;
    });
    return () => unsub();
  }, [scrollY]);

  // External open trigger from Navbar or Course Postcard
  useEffect(() => {
    if (externalOpenSignal > 0) {
      setBarVisible(true);
      setActivePopover("dates");
      setCheckState("idle");
    }
  }, [externalOpenSignal]);

  // Escape & outside click
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePopover(null);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setActivePopover(null);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const dayCount = Math.max(1, endDay - startDay);
  const totalTuition = dayCount * 210;

  const toMonthAndDay = (absDay: number) => {
    if (absDay <= 31) return { monthIndex: 6, day: absDay, label: "July" };
    return { monthIndex: 7, day: absDay - 31, label: "August" };
  };

  const startInfo = toMonthAndDay(startDay);
  const endInfo = toMonthAndDay(endDay);

  const handleDayClick = (absDay: number) => {
    setCheckState("idle");
    if (!selectingEnd) {
      setStartDay(absDay);
      if (absDay >= endDay) {
        setEndDay(absDay + 1);
      }
      setSelectingEnd(true);
    } else {
      if (absDay <= startDay) {
        setStartDay(absDay);
        setEndDay(absDay + 1);
      } else {
        setEndDay(absDay);
      }
      setSelectingEnd(false);
      setTimeout(() => {
        setActivePopover("learners");
      }, 450);
    }
  };

  const handleCheck = () => {
    if (checkState === "available") {
      setActivePopover(null);
      const el = document.getElementById("courses");
      el?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setActivePopover(null);
    setCheckState("checking");
    setTimeout(() => {
      setCheckState("available");
    }, 1100);
  };

  const updateLearners = (delta: number) => {
    const next = Math.min(4, Math.max(1, learners + delta));
    if (next !== learners) {
      setPrevLearners(learners);
      setLearners(next);
      setCheckState("idle");
    }
  };

  const activeMonth = MONTHS[monthCursor];

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 md:bottom-6 left-0 right-0 z-40 px-4 pointer-events-none flex justify-center"
    >
      <motion.div
        initial={prefersReduced ? { y: 0, opacity: 1 } : { y: 140, opacity: 0 }}
        animate={{
          y: barVisible ? 0 : 140,
          opacity: barVisible ? 1 : 0,
          x: footerVisible ? -24 : 0,
        }}
        transition={{
          duration: 0.65,
          delay: barVisible ? 0 : 0,
          ease: EXPO_EASE,
        }}
        className="relative w-full max-w-[680px] pointer-events-auto"
      >
        {/* Popover above the bar */}
        <AnimatePresence>
          {activePopover === "dates" && (
            <motion.div
              role="dialog"
              aria-label="Select cohort dates"
              initial={
                prefersReduced
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 16, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.35, ease: EXPO_EASE }}
              className="paper-surface absolute bottom-[calc(100%+14px)] left-0 right-0 md:right-auto md:w-[400px] rounded-2xl border border-[#13213D]/15 shadow-[0_20px_50px_rgba(19,33,61,0.16)] p-5 text-[#13213D]"
            >
              {selectedCourseName && (
                <p className="text-xs text-[#1E4AA0] font-medium mb-2">
                  Track selected: {selectedCourseName}
                </p>
              )}
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  aria-label="Previous month"
                  disabled={monthCursor === 0}
                  onClick={() => setMonthCursor(0)}
                  className="p-1.5 rounded-full hover:bg-[#E9DFCC] disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="overflow-hidden h-6 flex items-center">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeMonth.name}
                      initial={{ x: monthCursor === 1 ? 24 : -24, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: monthCursor === 1 ? -24 : 24, opacity: 0 }}
                      transition={{ duration: 0.25, ease: EXPO_EASE }}
                      className="font-display text-[17px]"
                    >
                      {activeMonth.name}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={monthCursor === 1}
                  onClick={() => setMonthCursor(1)}
                  className="p-1.5 rounded-full hover:bg-[#E9DFCC] disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
                {WEEKDAYS.map((wd) => (
                  <span
                    key={wd}
                    className="font-mono-data text-[11px] text-[#4A5672]"
                  >
                    {wd}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: activeMonth.startOffset }).map((_, i) => (
                  <span key={`empty-${i}`} />
                ))}
                {Array.from({ length: activeMonth.daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const absDay =
                    activeMonth.monthIndex === 6 ? dayNum : 31 + dayNum;
                  const isStart = absDay === startDay;
                  const isEnd = absDay === endDay;
                  const effectiveEnd =
                    selectingEnd && hoverDay && hoverDay > startDay
                      ? hoverDay
                      : endDay;
                  const inRange =
                    absDay > startDay && absDay < effectiveEnd;

                  return (
                    <button
                      key={absDay}
                      type="button"
                      aria-pressed={isStart || isEnd}
                      aria-label={`${activeMonth.name.split(" ")[0]} ${dayNum}`}
                      onClick={() => handleDayClick(absDay)}
                      onMouseEnter={() => setHoverDay(absDay)}
                      onMouseLeave={() => setHoverDay(null)}
                      className={`relative h-9 rounded-full font-mono-data text-[13px] flex items-center justify-center cursor-pointer transition-colors ${
                        inRange ? "bg-[#8FB0DD]/25" : "hover:bg-[#E9DFCC]/70"
                      } ${isStart || isEnd ? "text-[#F7F2E7]" : "text-[#13213D]"}`}
                    >
                      {isStart && (
                        <motion.span
                          layoutId="calendar-start-dot"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0.5 rounded-full bg-[#1E4AA0]"
                        />
                      )}
                      {isEnd && (
                        <motion.span
                          layoutId="calendar-end-dot"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0.5 rounded-full bg-[#1E4AA0]"
                        />
                      )}
                      <span className="relative z-10">{dayNum}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-[#13213D]/10 flex items-center justify-between text-[13px]">
                <span className="text-[#4A5672]">
                  {dayCount} {dayCount === 1 ? "day" : "days"} in studio
                </span>
                <span className="font-mono-data font-medium text-[#13213D]">
                  from {totalTuition} DZD
                </span>
              </div>
            </motion.div>
          )}

          {activePopover === "learners" && (
            <motion.div
              role="dialog"
              aria-label="Select number of learners"
              initial={
                prefersReduced
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 16, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.35, ease: EXPO_EASE }}
              className="paper-surface absolute bottom-[calc(100%+14px)] left-0 right-0 md:left-auto md:right-24 md:w-[290px] rounded-2xl border border-[#13213D]/15 shadow-[0_20px_50px_rgba(19,33,61,0.16)] p-5 text-[#13213D]"
            >
              <p className="font-display text-[18px] mb-4">Who’s joining?</p>
              <div className="flex items-center justify-between mb-4">
                <span className="text-[14px] text-[#4A5672]">
                  Studio seats (max 4)
                </span>
                <div className="flex items-center gap-3">
                  <motion.button
                    type="button"
                    aria-label="Decrease seats"
                    whileTap={{ scale: 0.9 }}
                    disabled={learners <= 1}
                    onClick={() => updateLearners(-1)}
                    className="w-8 h-8 rounded-full border border-[#13213D]/20 flex items-center justify-center hover:bg-[#E9DFCC] disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </motion.button>
                  <div
                    aria-live="polite"
                    className="w-6 h-6 overflow-hidden flex items-center justify-center font-mono-data text-[16px] font-medium"
                  >
                    <AnimatePresence mode="popLayout">
                      <motion.span
                        key={learners}
                        initial={{
                          y: learners > prevLearners ? 14 : -14,
                          opacity: 0,
                        }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{
                          y: learners > prevLearners ? -14 : 14,
                          opacity: 0,
                        }}
                        transition={{ duration: 0.2 }}
                      >
                        {learners}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <motion.button
                    type="button"
                    aria-label="Increase seats"
                    whileTap={{ scale: 0.9 }}
                    disabled={learners >= 4}
                    onClick={() => updateLearners(1)}
                    className="w-8 h-8 rounded-full border border-[#13213D]/20 flex items-center justify-center hover:bg-[#E9DFCC] disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </motion.button>
                </div>
              </div>

              {/* 4 seat bars filling in blue */}
              <div className="grid grid-cols-4 gap-2" aria-hidden="true">
                {[1, 2, 3, 4].map((slot) => (
                  <div
                    key={slot}
                    className={`h-2 rounded-full transition-colors duration-300 ${
                      slot <= learners ? "bg-[#1E4AA0]" : "bg-[#E9DFCC]"
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Floating Bar */}
        <div className="bg-[#F7F2E7] border border-[#13213D]/15 rounded-full shadow-[0_14px_40px_rgba(19,33,61,0.14)] p-1.5 pl-4 md:pl-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 md:gap-4 min-w-0">
            <button
              type="button"
              onClick={() =>
                setActivePopover(activePopover === "dates" ? null : "dates")
              }
              className="text-left py-1.5 px-2 rounded-full hover:bg-[#E9DFCC]/70 transition-colors cursor-pointer truncate"
            >
              <span className="block text-[11px] text-[#4A5672] leading-tight">
                Start
              </span>
              <span className="font-mono-data text-[13px] font-medium text-[#13213D]">
                {formatShortDate(startInfo.monthIndex, startInfo.day)}
              </span>
            </button>

            {/* Small wavy arrow */}
            <svg
              width="18"
              height="8"
              viewBox="0 0 18 8"
              fill="none"
              aria-hidden="true"
              className="hidden sm:block shrink-0 text-[#4A5672]"
            >
              <path
                d="M1 4C3.5 1.5 6.5 6.5 9 4C11.5 1.5 14 4 16.5 4M14 1.5L17 4L14 6.5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <button
              type="button"
              onClick={() =>
                setActivePopover(activePopover === "dates" ? null : "dates")
              }
              className="text-left py-1.5 px-2 rounded-full hover:bg-[#E9DFCC]/70 transition-colors cursor-pointer truncate"
            >
              <span className="block text-[11px] text-[#4A5672] leading-tight">
                Finish
              </span>
              <span className="font-mono-data text-[13px] font-medium text-[#13213D]">
                {formatShortDate(endInfo.monthIndex, endInfo.day)}
              </span>
            </button>

            <span
              aria-hidden="true"
              className="hidden md:block h-6 w-px bg-[#13213D]/15"
            />

            <button
              type="button"
              onClick={() =>
                setActivePopover(
                  activePopover === "learners" ? null : "learners"
                )
              }
              className="hidden md:block text-left py-1.5 px-2 rounded-full hover:bg-[#E9DFCC]/70 transition-colors cursor-pointer"
            >
              <span className="block text-[11px] text-[#4A5672] leading-tight">
                Learners
              </span>
              <span className="font-mono-data text-[13px] font-medium text-[#13213D]">
                {learners} {learners === 1 ? "seat" : "seats"}
              </span>
            </button>
          </div>

          <MagneticButton
            strength={0.25}
            onClick={handleCheck}
            fillClassName="bg-[#1E4AA0]"
            className="shrink-0 rounded-full bg-[#F4B63F] text-[#13213D] hover:text-[#F7F2E7] px-4 md:px-6 py-3 text-[13px] md:text-[14px] font-medium transition-colors duration-300"
          >
            <AnimatePresence mode="wait">
              {checkState === "idle" && (
                <motion.span
                  key="idle"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="hidden md:inline">Check seats</span>
                  <span className="md:hidden">Check</span>
                </motion.span>
              )}
              {checkState === "checking" && (
                <motion.span
                  key="checking"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2"
                >
                  <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  <span className="hidden sm:inline">Checking the cohort</span>
                  <span className="sm:hidden">Checking…</span>
                </motion.span>
              )}
              {checkState === "available" && (
                <motion.span
                  key="available"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  4 tracks open from {totalTuition} DZD
                </motion.span>
              )}
            </AnimatePresence>
          </MagneticButton>
        </div>
      </motion.div>
    </div>
  );
}
