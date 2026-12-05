"use client";

import React, { useMemo, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  EXPO_EASE,
  MagneticButton,
  RevealHeadline,
} from "./motion-primitives";

interface FooterSectionProps {
  footerRef: React.RefObject<HTMLElement | null>;
  onOpenEnroll: () => void;
}

export function FooterSection({ footerRef, onOpenEnroll }: FooterSectionProps) {
  const logoRef = useRef<HTMLDivElement>(null);
  const logoInView = useInView(logoRef, { once: true, amount: 0.2 });
  const prefersReduced = useReducedMotion();

  // Deterministic 34 stars so SSR and client match cleanly
  const stars = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => ({
        left: `${((i * 37 + 11) % 96) + 2}%`,
        top: `${((i * 23 + 7) % 52) + 4}%`,
        size: (i % 3) + 1.5,
        duration: `${3 + (i % 4) * 1.1}s`,
        delay: `${(i % 7) * 0.45}s`,
      })),
    []
  );

  const logoChars = "Lumen & Slate".split("");

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#001A3D] text-[#F1F7F4] rounded-t-[28px] overflow-hidden pt-20 md:pt-28"
    >
      {/* 34 Twinkling Stars */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        {stars.map((s, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#F1F7F4] animate-twinkle"
            style={
              {
                left: s.left,
                top: s.top,
                width: s.size,
                height: s.size,
                "--twinkle-duration": s.duration,
                "--twinkle-delay": s.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Crescent Moon (yellow shadow on transparent circle) */}
      <div
        aria-hidden="true"
        className="absolute top-12 right-8 md:top-16 md:right-16 w-14 h-14 rounded-full pointer-events-none"
        style={{
          boxShadow: "inset -10px 6px 0 0 #F2B711",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 md:px-10">
        {/* Top CTA row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 pb-16 border-b border-[#7FDDBE]/20">
          <RevealHeadline
            className="text-[clamp(2.6rem,5.4vw,5rem)] text-[#F1F7F4]"
            lines={[
              { text: "Come for the AI," },
              { text: "stay for the craft.", accent: false, italic: true },
            ]}
          />

          <div className="shrink-0">
            <MagneticButton
              strength={0.4}
              onClick={onOpenEnroll}
              fillClassName="bg-[#F1F7F4]"
              className="w-[180px] h-[180px] md:w-[208px] md:h-[208px] rounded-full bg-[#F2B711] text-[#002655] font-display text-[22px] leading-tight px-6 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-110"
            >
              Reserve your seat
            </MagneticButton>
          </div>
        </div>

        {/* 4 Contact / Navigation Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-14 text-[15px]">
          <div>
            <p className="text-[#7FDDBE] text-[13px] mb-2">Write to us</p>
            <a
              href="mailto:hello@lumenandslate.edu"
              className="link-sweep text-[#F1F7F4]"
            >
              hello@lumenandslate.edu
            </a>
          </div>

          <div>
            <p className="text-[#7FDDBE] text-[13px] mb-2">Call Elena</p>
            <a
              href="tel:+351283190442"
              className="link-sweep font-mono-data text-[#F1F7F4]"
            >
              +351 283 190 442
            </a>
          </div>

          <div>
            <p className="text-[#7FDDBE] text-[13px] mb-2">Find the studio</p>
            <p className="text-[#F1F7F4]/90 leading-relaxed">
              Rua do Farol 9, 7630-174
              <br />
              Luz Velha, Portugal
            </p>
          </div>

          <div>
            <p className="text-[#7FDDBE] text-[13px] mb-2">Elsewhere</p>
            <div className="flex flex-col items-start gap-1.5">
              <a href="#courses" className="link-sweep">
                Syllabus
              </a>
              <a href="#day-slowly" className="link-sweep">
                Journal
              </a>
              <a href="#letters" className="link-sweep">
                Alumni Press
              </a>
            </div>
          </div>
        </div>

        {/* Full-width rising letters logo */}
        <div
          ref={logoRef}
          aria-hidden="true"
          className="pt-6 pb-10 select-none overflow-hidden"
        >
          <div className="font-display text-[clamp(3.6rem,13.5vw,13.5rem)] leading-[0.88] tracking-[-0.04em] flex flex-wrap justify-center">
            {logoChars.map((ch, idx) => (
              <span
                key={idx}
                className={`inline-block overflow-hidden pb-2 ${
                  ch === " " ? "w-[0.26em]" : ""
                }`}
              >
                <motion.span
                  className={`inline-block ${
                    ch === "&" ? "text-[#F2B711]" : "text-[#F1F7F4]"
                  }`}
                  initial={
                    prefersReduced ? { y: 0 } : { y: "105%" }
                  }
                  animate={
                    logoInView || prefersReduced ? { y: 0 } : { y: "105%" }
                  }
                  transition={{
                    duration: 0.95,
                    delay: idx * 0.05,
                    ease: EXPO_EASE,
                  }}
                >
                  {ch}
                </motion.span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Drifting Wave Bands */}
      <div className="relative h-20 md:h-24 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          className="absolute bottom-4 left-0 w-[200%] h-14 animate-wave-26 opacity-35"
        >
          <path
            d="M0,30 Q150,5 300,30 T600,30 T900,30 T1200,30 L1200,60 L0,60 Z"
            fill="#7FDDBE"
          />
        </svg>
        <svg
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          className="absolute bottom-2 left-0 w-[200%] h-12 animate-wave-18 opacity-45"
        >
          <path
            d="M0,30 Q150,55 300,30 T600,30 T900,30 T1200,30 L1200,60 L0,60 Z"
            fill="#037A4E"
          />
        </svg>
        <svg
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-[200%] h-10 animate-wave-12"
        >
          <path
            d="M0,25 Q150,0 300,25 T600,25 T900,25 T1200,25 L1200,60 L0,60 Z"
            fill="#00132E"
          />
        </svg>
      </div>

      {/* Bottom Bar */}
      <div className="bg-[#00132E] px-5 md:px-10 py-6">
        <div className="mx-auto max-w-[1360px] flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#7FDDBE]">
          <p>© 2027 Lumen &amp; Slate. Nine AI tracks, one shared desk.</p>
          <a href="#top" className="link-sweep text-[#F1F7F4]">
            Back to sunrise ↑
          </a>
        </div>
        <div
          data-credit="onepaste"
          className="mx-auto max-w-[1360px] mt-3 text-[12px] text-[#7FDDBE]/75 text-center sm:text-left"
        >
          Design :{" "}
          <a
            href="https://onepaste.dev/?utm_source=credit&utm_medium=footer&utm_campaign=alder-tide"
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline hover:no-underline text-[#7FDDBE]/75"
          >
            onepaste
          </a>
        </div>
      </div>
    </footer>
  );
}
