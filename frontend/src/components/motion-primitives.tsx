"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";

export const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const IN_OUT_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];

interface RevealHeadlineProps {
  lines: { text: string; accent?: boolean; italic?: boolean }[];
  className?: string;
  as?: "h2" | "h3" | "p";
}

export function RevealHeadline({
  lines,
  className = "",
  as: Tag = "h2",
}: RevealHeadlineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();

  return (
    <div ref={ref}>
      <Tag
        className={`font-display tracking-[-0.03em] leading-[1.02] ${className}`}
      >
        {lines.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className={`block ${line.accent ? "text-[#037A4E]" : "text-inherit"} ${
                line.italic ? "italic" : ""
              }`}
              initial={
                prefersReduced
                  ? { y: 0, rotate: 0, opacity: 1 }
                  : { y: "105%", rotate: 2 }
              }
              animate={
                isInView || prefersReduced
                  ? { y: 0, rotate: 0 }
                  : { y: "105%", rotate: 2 }
              }
              transition={{
                duration: 1.05,
                delay: i * 0.09,
                ease: EXPO_EASE,
              }}
            >
              {line.text}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

export function RevealBlock({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      animate={
        isInView || prefersReduced
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 28 }
      }
      transition={{ duration: 0.9, delay, ease: EXPO_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  strength?: number;
  className?: string;
  fillClassName?: string;
  ariaLabel?: string;
  type?: "button" | "submit";
}

export function MagneticButton({
  children,
  onClick,
  strength = 0.25,
  className = "",
  fillClassName = "bg-[#037A4E]",
  ariaLabel,
  type = "button",
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 18, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 200, damping: 18, mass: 0.5 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className={`relative overflow-hidden cursor-pointer select-none ${className}`}
    >
      <motion.span
        aria-hidden="true"
        className={`absolute inset-0 ${fillClassName}`}
        initial={{ y: "102%" }}
        animate={{ y: hovered ? "0%" : "102%" }}
        transition={{ duration: 0.45, ease: EXPO_EASE }}
      />
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}

export function EditorialImage({
  src,
  alt,
  className = "",
  imgClassName = "",
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-[#DCEEE6] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-70"
        >
          <circle cx="24" cy="18" r="7" fill="#F2B711" />
          <path
            d="M8 32C12 29 16 29 20 32C24 35 28 35 32 32C36 29 38 30 40 31"
            stroke="#037A4E"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M10 38C14 35 18 35 22 38C26 41 30 41 34 38C36 36.5 38 36.5 39 37"
            stroke="#7FDDBE"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="text-xs text-[#4B5D78] max-w-[180px]">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#DCEEE6] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}

export function PerforatedStamp({
  color,
  label,
  sublabel,
  className = "",
}: {
  color: string;
  label: string;
  sublabel?: string;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center stamp-perforated text-[#FFFFFF] select-none ${className}`}
      style={{ backgroundColor: color }}
    >
      <div className="px-2.5 py-2 flex flex-col items-center justify-center border border-[#FFFFFF]/35 min-w-[56px]">
        <span className="font-mono-data text-[13px] font-medium leading-none">
          {label}
        </span>
        {sublabel && (
          <span className="font-mono-data text-[10px] opacity-85 mt-1 leading-none">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
