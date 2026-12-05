"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { FooterSection } from "@/components/FooterSection";
import { useAuth } from "@/context/AuthContext";
import { GuideBubble } from "@/components/ai/GuideBubble";

interface SiteShellProps {
  children: React.ReactNode;
  onOpenEnroll?: () => void;
}

export function SiteShell({ children, onOpenEnroll }: SiteShellProps) {
  const { user, openAuthModal, openWorkspaceModal } = useAuth();
  const { scrollYProgress } = useScroll();
  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.3, 0.6, 0.85, 1],
    ["#F7FAF9", "#F5FAF8", "#F0F7F3", "#EBF5F0", "#E6F2EC"]
  );
  const footerRef = useRef<HTMLElement>(null);

  const handleEnrollClick = () => {
    if (onOpenEnroll) {
      onOpenEnroll();
      return;
    }
    if (user) {
      openWorkspaceModal();
    } else {
      openAuthModal();
    }
  };

  return (
    <motion.div
      style={{ backgroundColor }}
      className="min-h-screen w-full text-[#002655] flex flex-col"
    >
      <Navbar onOpenEnroll={handleEnrollClick} />
      <main className="flex-1">{children}</main>
      <FooterSection footerRef={footerRef} onOpenEnroll={handleEnrollClick} />
      <GuideBubble />
    </motion.div>
  );
}
