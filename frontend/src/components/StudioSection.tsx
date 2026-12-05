"use client";

import React, { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { STUDIO_FACTS } from "@/data/education";
import { EXPO_EASE, RevealBlock } from "./motion-primitives";

// Initial 4x4 grid arranged in four 2x2 rosettes (0, 90, 270, 180)
const INITIAL_ROTATIONS = [
  0, 90, 0, 90,
  270, 180, 270, 180,
  0, 90, 0, 90,
  270, 180, 270, 180,
];

function BrushHighlight({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.8 });
  const prefersReduced = useReducedMotion();

  return (
    <span ref={ref} className="relative inline-block">
      <motion.span
        aria-hidden="true"
        className="absolute left-[-0.04em] right-[-0.04em] bottom-[0.06em] h-[0.42em] bg-[#F4B63F]/80 -z-10 rounded-sm origin-left"
        initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
        animate={isInView || prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.85, delay, ease: EXPO_EASE }}
      />
      {children}
    </span>
  );
}

function AzulejoTile({
  index,
  rotation,
  glazed,
  onHover,
  onClick,
}: {
  index: number;
  rotation: number;
  glazed: boolean;
  onHover: () => void;
  onClick: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const prefersReduced = useReducedMotion();
  const row = Math.floor(index / 4);
  const col = index % 4;
  const diagonalDelay = (row + col) * 0.06;

  const primary = glazed ? "#E2683C" : "#1E4AA0";
  const secondary = glazed ? "#F4B63F" : "#8FB0DD";
  const bg = glazed ? "#FFF4DF" : "#FFFAF0";

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-pressed={glazed}
      aria-label={`Azulejo tile ${index + 1}, ${
        glazed ? "glazed yellow and coral" : "classic blue"
      }`}
      onMouseEnter={onHover}
      onClick={onClick}
      initial={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
      animate={
        isInView || prefersReduced
          ? { scale: 1, opacity: 1 }
          : { scale: 0.6, opacity: 0 }
      }
      transition={{ duration: 0.6, delay: diagonalDelay, ease: EXPO_EASE }}
      className="aspect-square w-full rounded-[6px] overflow-hidden border border-[#13213D]/10 cursor-pointer shadow-[0_2px_8px_rgba(19,33,61,0.05)] focus-visible:z-10"
      style={{ backgroundColor: bg }}
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="w-full h-full block"
        animate={{ rotate: rotation }}
        transition={{ duration: 0.7, ease: EXPO_EASE }}
        aria-hidden="true"
      >
        {/* Quarter ring in bottom-right corner */}
        <path
          d="M 100 42 A 58 58 0 0 0 42 100"
          fill="none"
          stroke={primary}
          strokeWidth="12"
        />
        <path
          d="M 100 62 A 38 38 0 0 0 62 100"
          fill="none"
          stroke={secondary}
          strokeWidth="4"
        />
        {/* Four-petal flower motif */}
        <g transform="translate(36, 36)">
          <ellipse cx="0" cy="-11" rx="5.5" ry="9" fill={primary} />
          <ellipse cx="0" cy="11" rx="5.5" ry="9" fill={primary} />
          <ellipse cx="-11" cy="0" rx="9" ry="5.5" fill={primary} />
          <ellipse cx="11" cy="0" rx="9" ry="5.5" fill={primary} />
          <circle cx="0" cy="0" r="4" fill={secondary} />
        </g>
        {/* Small dot in top-left corner */}
        <circle cx="14" cy="14" r="4.5" fill={primary} />
      </motion.svg>
    </motion.button>
  );
}

export function StudioSection() {
  const [rotations, setRotations] = useState<number[]>(INITIAL_ROTATIONS);
  const [glazed, setGlazed] = useState<boolean[]>(Array(16).fill(false));

  const rotateTile = (i: number) => {
    setRotations((prev) => prev.map((r, idx) => (idx === i ? r + 90 : r)));
  };

  const toggleGlaze = (i: number) => {
    setGlazed((prev) => prev.map((g, idx) => (idx === i ? !g : g)));
  };

  const resetWall = () => {
    setRotations(INITIAL_ROTATIONS);
    setGlazed(Array(16).fill(false));
  };

  return (
    <section className="py-24 md:py-36">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Left: Editorial statement + paragraphs + 3 facts */}
          <div className="lg:col-span-6 space-y-8">
            <RevealBlock>
              <h2 className="font-display text-[clamp(1.9rem,3.3vw,3.15rem)] leading-[1.12] tracking-[-0.025em] text-[#13213D]">
                An independent AI school built for deep mastery,{" "}
                <BrushHighlight delay={0.1}>
                  taught live with real models
                </BrushHighlight>
                , with nine tracks, one shared table, and human critique{" "}
                <BrushHighlight delay={0.35}>at your own pace</BrushHighlight>.
              </h2>
            </RevealBlock>

            <RevealBlock
              delay={0.12}
              className="space-y-4 text-[16px] md:text-[18px] leading-[1.65] text-[#4A5672] max-w-[540px]"
            >
              <p>
                Elena and Tomás founded Lumen &amp; Slate to replace shallow AI
                hype with lasting engineering judgment. Every syllabus is built
                around live model evals, thoughtful AI interfaces, and resilient
                architecture.
              </p>
              <p>
                There are no generic prompt cheat-sheets. There is an open
                critique table, an AI mentor who reviews your traces line by
                line, and a calm cohort rhythm pinned to every week.
              </p>
            </RevealBlock>

            <RevealBlock
              delay={0.2}
              className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#13213D]/12"
            >
              {STUDIO_FACTS.map((fact) => (
                <div key={fact.value}>
                  <p className="font-display text-[44px] leading-none text-[#1E4AA0] mb-2">
                    {fact.value}
                  </p>
                  <p className="text-[14px] leading-[1.45] text-[#4A5672]">
                    {fact.caption}
                  </p>
                </div>
              ))}
            </RevealBlock>
          </div>

          {/* Right: Interactive 4x4 Azulejo Tile Wall */}
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="grid grid-cols-4 gap-2 sm:gap-2.5 p-3 sm:p-4 rounded-2xl bg-[#F7F2E7] border border-[#13213D]/10 shadow-[0_14px_40px_rgba(19,33,61,0.06)]">
              {rotations.map((rot, idx) => (
                <AzulejoTile
                  key={idx}
                  index={idx}
                  rotation={rot}
                  glazed={glazed[idx]}
                  onHover={() => rotateTile(idx)}
                  onClick={() => toggleGlaze(idx)}
                />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#4A5672]">
              <span>Hover to turn a tile, click to glaze it yellow.</span>
              <button
                type="button"
                onClick={resetWall}
                className="link-sweep font-medium text-[#1E4AA0] cursor-pointer"
              >
                Reset wall
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
