"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { HERO_IMAGE } from "@/data/education";
import { EXPO_EASE } from "./motion-primitives";

function TideWaveLine({
  pointerRef,
}: {
  pointerRef: React.MutableRefObject<{
    x: number;
    y: number;
    active: boolean;
    energy: number;
  }>;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const frontPathRef = useRef<SVGPathElement>(null);
  const backPathRef = useRef<SVGPathElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    let rafId = 0;
    let time = 0;

    const buildPath = (
      width: number,
      baseY: number,
      amp: number,
      t: number,
      phaseShift: number,
      px: number,
      energy: number
    ) => {
      const step = 12;
      const points: string[] = [];
      for (let x = 0; x <= width + step; x += step) {
        const wave =
          Math.sin(x * 0.011 + t * 1.1 + phaseShift) * amp +
          Math.sin(x * 0.027 - t * 0.7 + phaseShift) * amp * 0.45;

        let gaussian = 0;
        if (energy > 0.005) {
          const dist = x - px;
          const sigma = 110;
          const envelope = Math.exp(-(dist * dist) / (2 * sigma * sigma));
          const ripple = Math.sin(dist * 0.06 - t * 3.5) * 4;
          gaussian = (-30 * envelope + ripple * envelope) * energy;
        }

        const y = baseY + wave + gaussian;
        points.push(`${x === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return points.join(" ");
    };

    const renderFrame = () => {
      const svg = svgRef.current;
      const front = frontPathRef.current;
      const back = backPathRef.current;
      if (svg && front && back) {
        const width = svg.clientWidth || 1200;
        svg.setAttribute("viewBox", `0 0 ${width} 96`);

        const p = pointerRef.current;
        p.energy *= 0.96;
        if (!p.active && p.energy < 0.01) p.energy = 0;

        front.setAttribute(
          "d",
          buildPath(width, 54, 7.5, time, 0, p.x, p.energy)
        );
        back.setAttribute(
          "d",
          buildPath(width, 48, 6, time, 1.4, p.x, p.energy * 0.75)
        );
      }

      if (!prefersReduced) {
        time += 0.018;
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced, pointerRef]);

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, delay: 1.2, ease: EXPO_EASE }}
      className="w-full overflow-hidden pointer-events-none"
    >
      <svg
        ref={svgRef}
        className="w-full h-24 block"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          ref={backPathRef}
          fill="none"
          stroke="#8FB0DD"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          ref={frontPathRef}
          fill="none"
          stroke="#1E4AA0"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  );
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);

  const pointerRef = useRef({
    x: 0,
    y: 0,
    active: false,
    energy: 0,
  });
  const lastXRef = useRef<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const leftWordX = useTransform(scrollYProgress, [0, 1], ["0%", "-14%"]);
  const rightWordX = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const archScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const innerPhotoY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const sunY = useTransform(scrollYProgress, [0, 1], ["0%", "-60%"]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const dx = lastXRef.current !== null ? Math.abs(x - lastXRef.current) : 0;
    lastXRef.current = x;
    pointerRef.current.x = x;
    pointerRef.current.active = true;
    pointerRef.current.energy = Math.min(
      1,
      pointerRef.current.energy + 0.08 + dx * 0.008
    );
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    lastXRef.current = null;
  };

  const leftLetters = "Learn".split("");
  const rightLetters = "AI".split("");

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative pt-24 md:pt-28 pb-6 overflow-x-clip"
    >
      {/* Cool dawn layer fading over 2.4s */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-[#C9D4E4] pointer-events-none z-20"
          initial={{ opacity: 0.85 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 2.4, delay: 0.25, ease: EXPO_EASE }}
        />
      )}

      <h1 className="sr-only">
        Lumen &amp; Slate, a nine-track AI studio education platform
      </h1>

      <div className="mx-auto max-w-[1360px] px-5 md:px-10 relative z-10">
        {/* Desktop 3-column / Mobile stacked */}
        <div className="flex flex-col md:grid md:grid-cols-12 items-center gap-6 md:gap-0 pt-4 md:pt-8">
          {/* Left word: Lumen */}
          <motion.div
            style={prefersReduced ? undefined : { x: leftWordX }}
            className="md:col-span-4 md:justify-self-end md:-mr-10 z-20 select-none"
          >
            <div
              aria-hidden="true"
              className="font-display text-[clamp(5.2rem,10.4vw,10.5rem)] leading-[0.9] tracking-[-0.04em] text-[#13213D] flex"
            >
              {leftLetters.map((char, idx) => (
                <span key={idx} className="inline-block overflow-hidden pb-2">
                  <motion.span
                    className="inline-block"
                    initial={
                      prefersReduced
                        ? { y: 0, rotate: 0 }
                        : { y: "110%", rotate: 6 }
                    }
                    animate={{ y: 0, rotate: 0 }}
                    transition={{
                      duration: 1.1,
                      delay: 0.95 + idx * 0.065,
                      ease: EXPO_EASE,
                    }}
                  >
                    {char}
                  </motion.span>
                </span>
              ))}
            </div>
          </motion.div>

          {/* Center Arch + Sun */}
          <div className="md:col-span-4 flex justify-center relative w-full">
            <motion.div
              style={prefersReduced ? undefined : { scale: archScale }}
              className="relative w-[86vw] max-w-[470px] md:w-full min-w-[280px] aspect-[4/5]"
            >
              {/* AI Bot Orb behind top-right corner */}
              <motion.div
                style={prefersReduced ? undefined : { y: sunY }}
                className="absolute -top-10 -right-10 w-[54%] aspect-square z-0 pointer-events-none"
                aria-hidden="true"
              >
                <motion.div
                  initial={
                    prefersReduced
                      ? { y: 0, scale: 1, backgroundColor: "#F4B63F" }
                      : { y: "150%", scale: 0.7, backgroundColor: "#E2683C" }
                  }
                  animate={{ y: 0, scale: 1, backgroundColor: "#F4B63F" }}
                  transition={{ duration: 2.4, delay: 0.2, ease: EXPO_EASE }}
                  className="w-full h-full rounded-full relative flex items-center justify-center shadow-[0_12px_36px_rgba(244,182,63,0.35)]"
                >
                  {/* 24 short rotating rays */}
                  <motion.svg
                    viewBox="0 0 120 120"
                    className="absolute -inset-6 w-[calc(100%+48px)] h-[calc(100%+48px)] animate-spin-40s"
                    initial={prefersReduced ? { opacity: 0.8 } : { opacity: 0 }}
                    animate={{ opacity: 0.85 }}
                    transition={{ duration: 1.2, delay: 1.5 }}
                  >
                    {Array.from({ length: 24 }).map((_, i) => {
                      const deg = (i * 360) / 24;
                      return (
                        <line
                          key={i}
                          x1="60"
                          y1="2"
                          x2="60"
                          y2="10"
                          stroke="#F4B63F"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          transform={`rotate(${deg} 60 60)`}
                        />
                      );
                    })}
                  </motion.svg>

                  {/* Friendly AI Bot Mentor SVG */}
                  <svg
                    viewBox="0 0 80 80"
                    className="w-[58%] h-[58%] relative z-10 translate-x-2 -translate-y-2"
                    fill="none"
                  >
                    {/* Antenna + AI spark */}
                    <line
                      x1="40"
                      y1="10"
                      x2="40"
                      y2="20"
                      stroke="#13213D"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <circle cx="40" cy="8" r="4" fill="#1E4AA0" />
                    {/* Bot head */}
                    <rect
                      x="18"
                      y="20"
                      width="44"
                      height="34"
                      rx="12"
                      fill="#FFFAF0"
                      stroke="#13213D"
                      strokeWidth="2.6"
                    />
                    {/* Side ears / nodes */}
                    <rect
                      x="12"
                      y="31"
                      width="6"
                      height="12"
                      rx="3"
                      fill="#1E4AA0"
                    />
                    <rect
                      x="62"
                      y="31"
                      width="6"
                      height="12"
                      rx="3"
                      fill="#1E4AA0"
                    />
                    {/* Visor */}
                    <rect
                      x="24"
                      y="27"
                      width="32"
                      height="18"
                      rx="7"
                      fill="#13213D"
                    />
                    {/* Glowing eyes */}
                    <circle cx="33" cy="36" r="3" fill="#F4B63F" />
                    <circle cx="47" cy="36" r="3" fill="#F4B63F" />
                    {/* Smile / wave */}
                    <path
                      d="M34 49C36.5 51 43.5 51 46 49"
                      stroke="#1E4AA0"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    {/* Graduation / neural sparkle */}
                    <path
                      d="M58 14L59.8 18.2L64 20L59.8 21.8L58 26L56.2 21.8L52 20L56.2 18.2L58 14Z"
                      fill="#E2683C"
                    />
                  </svg>
                </motion.div>
              </motion.div>

              {/* 1px blue arch outline 12px outside photo */}
              <motion.div
                aria-hidden="true"
                initial={
                  prefersReduced
                    ? { clipPath: "inset(0 0 0 0)" }
                    : { clipPath: "inset(100% 0 0 0)" }
                }
                animate={{ clipPath: "inset(0 0 0 0)" }}
                transition={{ duration: 1.8, delay: 0.35, ease: EXPO_EASE }}
                className="absolute -inset-3 rounded-t-[999px] border border-[#1E4AA0] pointer-events-none z-10"
              />

              {/* Arched photo container */}
              <motion.div
                initial={
                  prefersReduced
                    ? { clipPath: "inset(0 0 0 0)" }
                    : { clipPath: "inset(100% 0 0 0)" }
                }
                animate={{ clipPath: "inset(0 0 0 0)" }}
                transition={{ duration: 1.6, delay: 0.55, ease: EXPO_EASE }}
                className="relative w-full h-full rounded-t-[999px] overflow-hidden bg-[#E9DFCC] z-10 shadow-[0_24px_60px_rgba(19,33,61,0.08)]"
              >
                <motion.div
                  style={prefersReduced ? undefined : { y: innerPhotoY }}
                  initial={prefersReduced ? { scale: 1 } : { scale: 1.3 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 2.4, delay: 0.55, ease: EXPO_EASE }}
                  className="w-full h-full"
                >
                  {imgFailed ? (
                    <div
                      role="img"
                      aria-label={HERO_IMAGE.alt}
                      className="w-full h-full bg-[#E9DFCC] flex items-center justify-center p-8 text-center text-[#4A5672] text-sm"
                    >
                      {HERO_IMAGE.alt}
                    </div>
                  ) : (
                    <img
                      src={HERO_IMAGE.src}
                      alt={HERO_IMAGE.alt}
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  )}
                </motion.div>
              </motion.div>
            </motion.div>
          </div>

          {/* Right word: & Slate */}
          <motion.div
            style={prefersReduced ? undefined : { x: rightWordX }}
            className="md:col-span-4 md:justify-self-start md:-ml-10 z-20 select-none"
          >
            <div
              aria-hidden="true"
              className="font-display text-[clamp(5.2rem,10.4vw,10.5rem)] leading-[0.9] tracking-[-0.04em] text-[#13213D] flex items-baseline"
            >
              <span className="inline-block overflow-hidden pb-2 mr-3 md:mr-4">
                <motion.span
                  className="inline-block text-[#1E4AA0]"
                  initial={
                    prefersReduced
                      ? { scale: 1, rotate: 0, opacity: 1 }
                      : { scale: 0.4, rotate: -30, opacity: 0 }
                  }
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ duration: 1.0, delay: 1.3, ease: EXPO_EASE }}
                >
                  &amp;
                </motion.span>
              </span>
              {rightLetters.map((char, idx) => (
                <span key={idx} className="inline-block overflow-hidden pb-2">
                  <motion.span
                    className="inline-block"
                    initial={
                      prefersReduced
                        ? { y: 0, rotate: 0 }
                        : { y: "110%", rotate: 6 }
                    }
                    animate={{ y: 0, rotate: 0 }}
                    transition={{
                      duration: 1.1,
                      delay: 1.4 + idx * 0.065,
                      ease: EXPO_EASE,
                    }}
                  >
                    {char}
                  </motion.span>
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom hero metadata + intro copy + circular stamp link */}
        <div className="mt-10 md:mt-14 grid grid-cols-1 md:grid-cols-12 items-end gap-8">
          <motion.div
            initial={
              prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.85, ease: EXPO_EASE }}
            className="md:col-span-4 order-1 md:order-1 flex items-center gap-6"
          >
            <div>
              <p className="font-mono-data text-[13px] text-[#13213D]">
                AI Education Platform · Cohort 04
              </p>
              <p className="font-mono-data text-[13px] text-[#4A5672] mt-0.5">
                9 Live Tracks · Mentored Learning
              </p>
            </div>
          </motion.div>

          <motion.p
            initial={
              prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 1.7, ease: EXPO_EASE }}
            className="md:col-span-5 order-3 md:order-2 text-[17px] md:text-[19px] leading-[1.55] text-[#4A5672]"
          >
            An AI education studio built for deep mastery—learn LLM engineering,
            autonomous agents, and full-stack AI with live mentors.
          </motion.p>

          <motion.div
            initial={
              prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }
            }
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 1.85, ease: EXPO_EASE }}
            className="md:col-span-3 order-2 md:order-3 flex md:justify-end"
          >
            <a
              href="#courses"
              aria-label="Explore the nine studio courses"
              className="group relative w-[104px] h-[104px] flex items-center justify-center rounded-full"
            >
              <svg
                viewBox="0 0 104 104"
                className="w-full h-full animate-spin-40s"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="heroStampCircle"
                    d="M 52, 52 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                  />
                </defs>
                <text className="font-mono-data text-[8.3px] fill-[#13213D] tracking-[0.06em]">
                  <textPath href="#heroStampCircle">
                    Nine AI tracks · one desk · since 2021 · open year-round ·
                  </textPath>
                </text>
              </svg>
              <span className="absolute w-11 h-11 rounded-full bg-[#F4B63F] flex items-center justify-center text-[#13213D] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-125">
                <ArrowDown className="w-4 h-4" />
              </span>
            </a>
          </motion.div>
        </div>
      </div>

      {/* Interactive Tide / Rhythm Wave Line */}
      <div className="mt-6 md:mt-8">
        <TideWaveLine pointerRef={pointerRef} />
      </div>
    </section>
  );
}
