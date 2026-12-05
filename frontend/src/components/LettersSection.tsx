"use client";

import React, { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ALUMNI_LETTERS } from "@/data/education";
import {
  EXPO_EASE,
  PerforatedStamp,
  RevealBlock,
  RevealHeadline,
} from "./motion-primitives";

export function LettersSection() {
  const gridRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(gridRef, { once: true, amount: 0.2 });
  const prefersReduced = useReducedMotion();

  return (
    <section id="letters" className="py-24 md:py-36">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="max-w-[620px] mb-14 md:mb-20 space-y-5">
          <RevealHeadline
            className="text-[clamp(2.6rem,5.4vw,5rem)] text-[#13213D]"
            lines={[
              { text: "Notes from" },
              { text: "AI builders", accent: true, italic: true },
            ]}
          />
          <RevealBlock delay={0.1}>
            <p className="text-[16px] md:text-[18px] leading-[1.6] text-[#4A5672]">
              Graduates leave a postcard on the studio table after shipping
              their AI capstone. We pin our favorites beside the critique wall.
            </p>
          </RevealBlock>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start pb-8"
        >
          {ALUMNI_LETTERS.map((letter, idx) => (
            <motion.article
              key={letter.id}
              initial={
                prefersReduced
                  ? { y: letter.offsetY, rotate: letter.rotate, opacity: 1 }
                  : { y: 80 + letter.offsetY, rotate: letter.rotate * 3, opacity: 0 }
              }
              animate={
                isInView || prefersReduced
                  ? { y: letter.offsetY, rotate: letter.rotate, opacity: 1 }
                  : { y: 80 + letter.offsetY, rotate: letter.rotate * 3, opacity: 0 }
              }
              whileHover={
                prefersReduced
                  ? undefined
                  : {
                      y: letter.offsetY - 12,
                      rotate: 0,
                      scale: 1.02,
                      transition: { duration: 0.45, ease: EXPO_EASE },
                    }
              }
              transition={{
                duration: 1.0,
                delay: idx * 0.12,
                ease: EXPO_EASE,
              }}
              className="paper-surface rounded-xl p-6 md:p-7 border border-[#13213D]/12 shadow-[0_18px_45px_rgba(19,33,61,0.1)] flex flex-col justify-between min-h-[290px]"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="w-16 h-16 rounded-full border border-[#13213D]/25 flex items-center justify-center text-center -rotate-6 px-2">
                  <span className="font-mono-data text-[9px] leading-tight text-[#4A5672]">
                    {letter.postmark}
                  </span>
                </div>
                <PerforatedStamp
                  color={letter.stampColor}
                  label={letter.stampLabel}
                  sublabel="POST"
                />
              </div>

              <p className="font-handwriting text-[24px] md:text-[26px] leading-[1.28] text-[#1E4AA0] mb-6">
                {letter.quote}
              </p>

              <div className="pt-3 border-t border-[#13213D]/12 flex items-center justify-between text-[13px]">
                <span className="font-medium text-[#13213D]">
                  {letter.author}
                </span>
                <span className="font-mono-data text-[#4A5672]">
                  {letter.city}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
