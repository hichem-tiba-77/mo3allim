"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { EnrollmentBar } from "@/components/EnrollmentBar";
import { StudioSection } from "@/components/StudioSection";
import { CoursesSection } from "@/components/CoursesSection";
import { DaySlowlySection } from "@/components/DaySlowlySection";
import { StudioPulseSection } from "@/components/StudioPulseSection";
import { LettersSection } from "@/components/LettersSection";
import { FooterSection } from "@/components/FooterSection";

export default function HomePage() {
  const router = useRouter();
  const { user, openAuthModal } = useAuth();
  const { scrollYProgress } = useScroll();
  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.3, 0.6, 0.85, 1],
    ["#F4F0E6", "#F8F2E1", "#F8EAD4", "#F5DCC8", "#F1D2C4"]
  );

  const footerRef = useRef<HTMLElement>(null);
  const [footerVisible, setFooterVisible] = useState(false);
  const [enrollSignal, setEnrollSignal] = useState(0);
  const [selectedCourseName, setSelectedCourseName] = useState<string | null>(
    null
  );

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setFooterVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const triggerOpenEnroll = (courseName?: string) => {
    if (courseName) {
      setSelectedCourseName(courseName);
      if (user) {
        router.push("/courses");
        return;
      }
      openAuthModal();
      return;
    }
    setEnrollSignal((n) => n + 1);
  };

  return (
    <motion.div
      style={{ backgroundColor }}
      className="min-h-screen w-full text-[#13213D]"
    >
      <Navbar onOpenEnroll={() => triggerOpenEnroll()} />

      <main>
        <HeroSection />
        <StudioSection />
        <CoursesSection
          onSelectCourseForEnrollment={(name) => triggerOpenEnroll(name)}
        />
        <DaySlowlySection />
        <StudioPulseSection />
        <LettersSection />
      </main>

      <FooterSection
        footerRef={footerRef}
        onOpenEnroll={() => triggerOpenEnroll()}
      />

      <EnrollmentBar
        footerVisible={footerVisible}
        externalOpenSignal={enrollSignal}
        selectedCourseName={selectedCourseName}
      />
    </motion.div>
  );
}
