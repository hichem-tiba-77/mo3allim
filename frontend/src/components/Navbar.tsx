"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useReducedMotion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { EXPO_EASE } from "./motion-primitives";

interface NavbarProps {
  onOpenEnroll: () => void;
}

export function Navbar({ onOpenEnroll }: NavbarProps) {
  const { user, openAuthModal } = useAuth();
  const { scrollY, scrollYProgress } = useScroll();
  const prefersReduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logoHovered, setLogoHovered] = useState(false);
  const [ctaHovered, setCtaHovered] = useState(false);

  useEffect(() => {
    const unsubY = scrollY.on("change", (latest) => {
      setScrolled(latest > 40);
    });
    const unsubP = scrollYProgress.on("change", (latest) => {
      setProgress(latest);
    });
    return () => {
      unsubY();
      unsubP();
    };
  }, [scrollY, scrollYProgress]);

  // Linear time mapping: 6:48 (408 mins) to 20:36 (1236 mins), rounded to 5 minutes
  const totalMinutes = Math.round((408 + progress * (1236 - 408)) / 5) * 5;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const timeFormatted = `${hours}:${mins.toString().padStart(2, "0")}`;

  let timeLabel = "Dusk";
  if (totalMinutes < 10 * 60) timeLabel = "Morning";
  else if (totalMinutes < 14 * 60) timeLabel = "Midday";
  else if (totalMinutes < 18 * 60) timeLabel = "Afternoon";
  else if (totalMinutes < 19 * 60 + 54) timeLabel = "Golden hour";

  const isCoralDot = totalMinutes >= 18 * 60 + 30;

  // Sun position along dashed arc: x from 3 to 29, arc y from 14 up to 3 and down to 14
  const angle = Math.PI * (1 - progress);
  const dotX = 16 + Math.cos(angle) * 12;
  const dotY = 15 - Math.sin(angle) * 10;

  return (
    <motion.header
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.6, ease: EXPO_EASE }}
      className="fixed top-3 left-0 right-0 z-40 px-4 md:px-10 pointer-events-none"
    >
      <nav
        aria-label="Primary navigation"
        className={`mx-auto max-w-[1360px] flex items-center justify-between rounded-full px-4 md:px-6 py-2.5 transition-all duration-500 pointer-events-auto ${
          scrolled
            ? "bg-[#F7F2E7] border border-[#13213D]/12 shadow-[0_8px_28px_rgba(19,33,61,0.08)]"
            : "bg-transparent border border-transparent"
        }`}
      >
        {/* Left: Logo + Brand */}
        <Link
          href="/"
          onMouseEnter={() => setLogoHovered(true)}
          onMouseLeave={() => setLogoHovered(false)}
          className="flex items-center gap-2.5 group rounded-full pr-2"
        >
          <motion.svg
            width="28"
            height="24"
            viewBox="0 0 28 24"
            fill="none"
            aria-hidden="true"
            animate={{ rotate: logoHovered || prefersReduced ? 0 : -8 }}
            transition={{ duration: 0.45, ease: EXPO_EASE }}
          >
            <circle cx="14" cy="9" r="5" fill="#F4B63F" />
            <path
              d="M3 16.5C6.5 14.5 9.5 14.5 13 16.5C16.5 18.5 19.5 18.5 25 16.5"
              stroke="#1E4AA0"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M5 20.5C8.5 18.5 11.5 18.5 15 20.5C18.5 22.5 21 22 24 20.5"
              stroke="#8FB0DD"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </motion.svg>
          <span className="font-display text-[19px] tracking-[-0.02em] text-[#13213D]">
            Lumen &amp; Slate
          </span>
        </Link>

        {/* Center: Links */}
        <div className="hidden md:flex items-center gap-7 text-[15px] font-medium text-[#13213D]">
          <Link href="/courses" className="link-sweep py-0.5">
            Courses
          </Link>
          <Link href="/roadmap" className="link-sweep py-0.5">
            My Roadmap
          </Link>
          <Link href="/explain" className="link-sweep py-0.5">
            Explain in Darija
          </Link>
          <Link href="/review" className="link-sweep py-0.5">
            Daily Review
          </Link>
          <Link href="/profile" className="link-sweep py-0.5">
            Profile
          </Link>
          <Link href="/#letters" className="link-sweep py-0.5">
            Letters
          </Link>
        </div>

        {/* Right: Sun Arc Clock + Enroll Pill */}
        <div className="flex items-center gap-4">
          <div
            className="hidden sm:flex items-center gap-2.5 text-[13px] text-[#13213D]"
            aria-label={`Studio time ${timeFormatted}, ${timeLabel}`}
          >
            <svg
              width="32"
              height="18"
              viewBox="0 0 32 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 15 A 12 10 0 0 1 28 15"
                stroke="#13213D"
                strokeOpacity="0.3"
                strokeWidth="1.2"
                strokeDasharray="2 2.5"
              />
              <circle
                cx={dotX}
                cy={dotY}
                r="3"
                fill={isCoralDot ? "#E2683C" : "#F4B63F"}
              />
            </svg>
            <span className="font-mono-data text-[13px] font-medium tabular-nums">
              {timeFormatted}
            </span>
            <span className="text-[#4A5672] text-[13px] hidden lg:inline">
              {timeLabel}
            </span>
          </div>

          {user ? (
            <Link
              href={
                user.role === "teacher" ? "/studio/teacher" : "/studio/student"
              }
              className="rounded-full border border-[#13213D]/20 bg-[#F7F2E7] hover:bg-[#E9DFCC] text-[#13213D] px-3.5 py-2 text-[13px] md:text-[14px] font-medium transition-colors"
            >
              My Studio
            </Link>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="rounded-full border border-[#13213D]/20 bg-[#F7F2E7] hover:bg-[#E9DFCC] text-[#13213D] px-3.5 py-2 text-[13px] md:text-[14px] font-medium cursor-pointer transition-colors"
            >
              Sign in
            </button>
          )}

          <button
            type="button"
            onClick={onOpenEnroll}
            onMouseEnter={() => setCtaHovered(true)}
            onMouseLeave={() => setCtaHovered(false)}
            className="relative overflow-hidden rounded-full bg-[#1E4AA0] text-[#F7F2E7] px-4 py-2 text-[14px] font-medium cursor-pointer transition-colors"
          >
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 bg-[#13213D]"
              initial={{ y: "102%" }}
              animate={{ y: ctaHovered ? "0%" : "102%" }}
              transition={{ duration: 0.4, ease: EXPO_EASE }}
            />
            <span className="relative z-10">Enroll in a cohort</span>
          </button>
        </div>
      </nav>
    </motion.header>
  );
}
