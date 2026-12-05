"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { EXPO_EASE, RevealBlock, RevealHeadline } from "./motion-primitives";

// Half-cosine focus curve over 24 hours (0..24)
// Peaks around 09:45 (3.2 hrs) and 18:15 (3.4 hrs); troughs around 00:22 (0.6 hrs) and 13:30 (1.1 hrs)
const EXTREMA = [
  { t: 0.37, v: 0.6 },
  { t: 5.8, v: 3.2 },
  { t: 11.97, v: 0.7 },
  { t: 18.23, v: 3.4 },
  { t: 24.37, v: 0.6 },
];

function evaluateFocusCurve(hour: number): number {
  const h = Math.max(0, Math.min(24, hour));
  for (let i = 0; i < EXTREMA.length - 1; i++) {
    const a = EXTREMA[i];
    const b = EXTREMA[i + 1];
    if (h >= a.t && h <= b.t) {
      const ratio = (h - a.t) / (b.t - a.t);
      return a.v + ((b.v - a.v) * (1 - Math.cos(Math.PI * ratio))) / 2;
    }
  }
  return 0.8;
}

function formatClock(hour: number): string {
  const totalMins = Math.round(hour * 60);
  const hh = Math.floor(totalMins / 60) % 24;
  const mm = totalMins % 60;
  return `${hh.toString().padStart(2, "0")}:${mm.toString().padStart(2, "0")}`;
}

function AnimatedCounter({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const prefersReduced = useReducedMotion();
  const [val, setVal] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (!isInView || prefersReduced) {
      setVal(target);
      return;
    }
    const start = performance.now();
    const duration = 1400;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isInView, target, prefersReduced]);

  return <span ref={ref}>{val}</span>;
}

export function StudioPulseSection() {
  const chartRef = useRef<SVGSVGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();

  const defaultHour = 10.5; // 10:30
  const [hoverHour, setHoverHour] = useState<number | null>(null);
  const activeHour = hoverHour ?? defaultHour;

  const width = 560;
  const height = 220;
  const padL = 34;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (h: number) => padL + (h / 24) * plotW;
  const toY = (v: number) => padT + plotH - (v / 4.0) * plotH;

  // Build SVG path
  const linePoints: string[] = [];
  const areaPoints: string[] = [];
  for (let i = 0; i <= 96; i++) {
    const h = (i / 96) * 24;
    const x = toX(h);
    const y = toY(evaluateFocusCurve(h));
    linePoints.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    areaPoints.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const linePath = linePoints.join(" ");
  const areaPath = `${areaPoints.join(" ")} L${toX(24).toFixed(1)},${(
    padT + plotH
  ).toFixed(1)} L${toX(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const currentVal = evaluateFocusCurve(activeHour);
  const nextVal = evaluateFocusCurve(Math.min(24, activeHour + 0.15));
  const trendLabel = nextVal >= currentVal ? "and rising" : "and easing";

  const springX = useSpring(toX(activeHour), { stiffness: 260, damping: 30 });
  const springY = useSpring(toY(currentVal), { stiffness: 260, damping: 30 });

  useEffect(() => {
    springX.set(toX(activeHour));
    springY.set(toY(currentVal));
  }, [activeHour, currentVal, springX, springY]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!chartRef.current) return;
    const rect = chartRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const h = ((relX - padL) / plotW) * 24;
    setHoverHour(Math.max(0, Math.min(24, h)));
  };

  return (
    <section id="studio-pulse" className="py-24 md:py-36">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Metrics */}
          <div className="lg:col-span-5 space-y-8">
            <RevealHeadline
              className="text-[clamp(2.6rem,5.4vw,5rem)] text-[#13213D]"
              lines={[
                { text: "Live pulse" },
                { text: "in the AI lab", accent: true, italic: true },
              ]}
            />

            <RevealBlock delay={0.1}>
              <p className="text-[16px] md:text-[18px] leading-[1.6] text-[#4A5672] max-w-[440px]">
                Tomás pins the daily model &amp; cohort log to the studio board
                every morning at seven. Scrub across the chart to inspect deep
                AI building hours at any time of day.
              </p>
            </RevealBlock>

            <RevealBlock
              delay={0.18}
              className="grid grid-cols-2 gap-6 pt-4 border-t border-[#13213D]/12"
            >
              <div>
                <p className="text-[13px] text-[#4A5672] mb-1">
                  Active learners &amp; mentors
                </p>
                <p className="font-mono-data text-[24px] font-medium text-[#13213D]">
                  <AnimatedCounter target={23} /> cohorts ·{" "}
                  <AnimatedCounter target={18} /> mentors
                </p>
              </div>

              <div>
                <p className="text-[13px] text-[#4A5672] mb-1">
                  Weekly critique cadence
                </p>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-data text-[24px] font-medium text-[#13213D]">
                    14 hrs/wk
                  </span>
                  <motion.svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                    animate={
                      prefersReduced ? undefined : { rotate: [-8, 8, -8] }
                    }
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <circle
                      cx="10"
                      cy="10"
                      r="8"
                      stroke="#1E4AA0"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M10 4L12 10L10 16L8 10L10 4Z"
                      fill="#F4B63F"
                      stroke="#13213D"
                      strokeWidth="1"
                    />
                  </motion.svg>
                </div>
              </div>

              <div>
                <p className="text-[13px] text-[#4A5672] mb-1">
                  Project completion
                </p>
                <p className="font-mono-data text-[22px] font-medium text-[#13213D]">
                  94% at 11 wks
                </p>
              </div>

              <div>
                <p className="text-[13px] text-[#4A5672] mb-1">
                  Open studio hours
                </p>
                <p className="font-mono-data text-[22px] font-medium text-[#13213D]">
                  07:02 – 19:42
                </p>
              </div>
            </RevealBlock>
          </div>

          {/* Right: Paper Focus Curve Card */}
          <div ref={cardRef} className="lg:col-span-7">
            <div className="paper-surface rounded-2xl p-6 md:p-8 border border-[#13213D]/14 shadow-[0_18px_48px_rgba(19,33,61,0.08)]">
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
                <div>
                  <p className="font-mono-data text-[12px] text-[#4A5672]">
                    AI Studio Focus at Lumen &amp; Slate · Tuesday, July 13
                  </p>
                  <p className="font-display text-[28px] md:text-[34px] text-[#13213D] mt-1">
                    {currentVal.toFixed(1)} hrs{" "}
                    <span className="italic text-[#1E4AA0]">{trendLabel}</span>
                  </p>
                </div>
                <span className="font-mono-data text-[14px] px-3 py-1 rounded-full bg-[#E9DFCC] text-[#13213D]">
                  {formatClock(activeHour)}
                </span>
              </div>

              <svg
                ref={chartRef}
                viewBox={`0 0 ${width} ${height}`}
                role="img"
                aria-label="24-hour studio focus curve showing peaks at 05:48 and 18:14"
                onPointerMove={handlePointerMove}
                onPointerLeave={() => setHoverHour(null)}
                className="w-full h-auto touch-none cursor-crosshair select-none"
              >
                <defs>
                  <clipPath id="curveRevealClip">
                    <motion.rect
                      x="0"
                      y="0"
                      height={height}
                      initial={
                        prefersReduced ? { width: width } : { width: 0 }
                      }
                      animate={
                        isInView || prefersReduced
                          ? { width: width }
                          : { width: 0 }
                      }
                      transition={{ duration: 1.8, ease: EXPO_EASE }}
                    />
                  </clipPath>
                </defs>

                {/* Horizontal grid */}
                {[1, 2, 3].map((v) => (
                  <g key={v}>
                    <line
                      x1={padL}
                      y1={toY(v)}
                      x2={width - padR}
                      y2={toY(v)}
                      stroke="#13213D"
                      strokeOpacity="0.1"
                      strokeDasharray="3 4"
                    />
                    <text
                      x={padL - 8}
                      y={toY(v) + 4}
                      textAnchor="end"
                      className="font-mono-data text-[10px] fill-[#4A5672]"
                    >
                      {v}h
                    </text>
                  </g>
                ))}

                {/* X-axis hours */}
                {[0, 6, 12, 18, 24].map((h) => (
                  <text
                    key={h}
                    x={toX(h)}
                    y={height - 10}
                    textAnchor="middle"
                    className="font-mono-data text-[10px] fill-[#4A5672]"
                  >
                    {h.toString().padStart(2, "0")}:00
                  </text>
                ))}

                {/* Clipped area + stroke */}
                <g clipPath="url(#curveRevealClip)">
                  <path d={areaPath} fill="#1E4AA0" fillOpacity="0.14" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#1E4AA0"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </g>

                {/* Extrema labels */}
                <text
                  x={toX(5.8)}
                  y={toY(3.2) - 10}
                  textAnchor="middle"
                  className="font-mono-data text-[10px] fill-[#1E4AA0]"
                >
                  Peak 05:48
                </text>
                <text
                  x={toX(18.23)}
                  y={toY(3.4) - 10}
                  textAnchor="middle"
                  className="font-mono-data text-[10px] fill-[#1E4AA0]"
                >
                  Peak 18:14
                </text>

                {/* Scrubbing dashed line + yellow dot */}
                <motion.line
                  x1={springX}
                  x2={springX}
                  y1={padT}
                  y2={padT + plotH}
                  stroke="#13213D"
                  strokeOpacity="0.35"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <motion.circle
                  cx={springX}
                  cy={springY}
                  r="6"
                  fill="#F4B63F"
                  stroke="#13213D"
                  strokeWidth="1.8"
                />
              </svg>

              <p className="font-handwriting text-[23px] text-[#1E4AA0] mt-4">
                Deep AI building peaks around 11:30 — live eval critiques open from 14:00.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
