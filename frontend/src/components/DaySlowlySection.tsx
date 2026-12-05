"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { LEARNING_MOMENTS } from "@/data/education";
import {
  EXPO_EASE,
  EditorialImage,
  RevealBlock,
  RevealHeadline,
} from "./motion-primitives";

export function DaySlowlySection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReduced = useReducedMotion();
  const active = LEARNING_MOMENTS[activeIdx];

  // Sun trajectory along semi-ellipse from 6:00 to 21:00
  const minH = 6;
  const maxH = 21;
  const ratio = Math.min(
    1,
    Math.max(0, (active.hourDecimal - minH) / (maxH - minH))
  );

  // SVG viewBox 0 0 600 180; horizon at y=150; cx=300, rx=250, ry=115
  const cx = 300;
  const cy = 150;
  const rx = 250;
  const ry = 115;

  const sunX = 50 + ratio * 500;
  const normalizedX = (sunX - cx) / rx;
  const sunY = cy - ry * Math.sqrt(Math.max(0, 1 - normalizedX * normalizedX));

  // Total arc length approximation for dashoffset
  const arcPath = `M 50 150 A 250 115 0 0 1 550 150`;

  return (
    <section id="day-slowly" className="py-24 md:py-36">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <motion.div
          animate={{ backgroundColor: active.bgColor }}
          transition={{ duration: 1.1, ease: EXPO_EASE }}
          className="rounded-[28px] p-6 sm:p-10 md:p-14 border border-[#13213D]/10 shadow-[0_20px_60px_rgba(19,33,61,0.06)]"
        >
          {/* Header + Sun Trajectory */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
            <div className="lg:col-span-6 space-y-5">
              <RevealHeadline
                className="text-[clamp(2.6rem,5.4vw,5rem)] text-[#13213D]"
                lines={[
                  { text: "Learn AI," },
                  { text: "slowly", accent: true, italic: true },
                ]}
              />
              <RevealBlock delay={0.1}>
                <p className="text-[16px] md:text-[18px] leading-[1.6] text-[#4A5672] max-w-[460px]">
                  Nothing here is rushed into a weekend hype cycle. This is how
                  a Tuesday in our AI studio cohort unfolds from dawn to dusk.
                </p>
              </RevealBlock>
            </div>

            {/* Sun Trajectory Arc */}
            <div className="lg:col-span-6">
              <div className="relative w-full">
                <svg
                  viewBox="0 0 600 180"
                  className="w-full h-auto overflow-visible"
                  role="img"
                  aria-label={`Sun trajectory at ${active.time}`}
                >
                  {/* Horizon line */}
                  <line
                    x1="20"
                    y1="150"
                    x2="580"
                    y2="150"
                    stroke="#1E4AA0"
                    strokeWidth="1.5"
                    strokeOpacity="0.45"
                  />

                  {/* Dashed full arc ahead */}
                  <path
                    d={arcPath}
                    fill="none"
                    stroke="#1E4AA0"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                    strokeDasharray="5 6"
                  />

                  {/* Solid arc behind sun */}
                  <motion.path
                    d={arcPath}
                    fill="none"
                    stroke="#1E4AA0"
                    strokeWidth="2"
                    pathLength={1}
                    initial={{ pathLength: ratio }}
                    animate={{ pathLength: ratio }}
                    transition={{ type: "spring", stiffness: 60, damping: 18 }}
                  />

                  {/* Hour ticks */}
                  {[6, 9, 12, 15, 18, 21].map((h) => {
                    const r = (h - minH) / (maxH - minH);
                    const tx = 50 + r * 500;
                    return (
                      <text
                        key={h}
                        x={tx}
                        y="170"
                        textAnchor="middle"
                        className="font-mono-data text-[11px] fill-[#4A5672]"
                      >
                        {h.toString().padStart(2, "0")}:00
                      </text>
                    );
                  })}

                  {/* Glowing Sun */}
                  <motion.g
                    animate={{ x: sunX, y: sunY }}
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 60, damping: 18 }
                    }
                  >
                    <circle
                      cx="0"
                      cy="0"
                      r="36"
                      fill={active.sunColor}
                      opacity="0.24"
                    />
                    <circle cx="0" cy="0" r="24" fill={active.sunColor} />
                    <text
                      x="0"
                      y="-38"
                      textAnchor="middle"
                      className="font-mono-data text-[13px] font-medium fill-[#13213D]"
                    >
                      {active.time}
                    </text>
                  </motion.g>
                </svg>
              </div>
            </div>
          </div>

          {/* 5 Moments + Sticky Desktop Photo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 divide-y divide-[#13213D]/12 border-y border-[#13213D]/12">
              {LEARNING_MOMENTS.map((moment, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <div key={moment.id} className="py-5">
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() => setActiveIdx(idx)}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onFocus={() => setActiveIdx(idx)}
                      className="w-full text-left flex items-baseline gap-5 cursor-pointer group"
                    >
                      <span className="font-mono-data text-[14px] text-[#1E4AA0] shrink-0">
                        {moment.time}
                      </span>
                      <motion.span
                        animate={{
                          x: isActive ? 8 : 0,
                          opacity: isActive ? 1 : 0.45,
                        }}
                        transition={{ duration: 0.4, ease: EXPO_EASE }}
                        className="font-display text-[24px] md:text-[28px] text-[#13213D]"
                      >
                        {moment.title}
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: EXPO_EASE }}
                          className="overflow-hidden"
                        >
                          <p className="pt-3 pl-[62px] text-[15px] md:text-[16px] leading-[1.6] text-[#4A5672] max-w-[460px]">
                            {moment.description}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Desktop Sticky Photo with radial sunlight clip reveal */}
            <div className="hidden lg:block lg:col-span-5 lg:col-start-8 sticky top-28">
              <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-[#E9DFCC] shadow-[0_18px_48px_rgba(19,33,61,0.12)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={
                      prefersReduced
                        ? { clipPath: "circle(150% at 50% 0%)", scale: 1 }
                        : { clipPath: "circle(0% at 50% 0%)", scale: 1.15 }
                    }
                    animate={{ clipPath: "circle(150% at 50% 0%)", scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: EXPO_EASE }}
                    className="w-full h-full"
                  >
                    <EditorialImage
                      src={active.image}
                      alt={active.alt}
                      className="w-full h-full"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
