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
    ["#F4F0E6", "#F8F2E1", "#F8EAD4", "#F5DCC8", "#F1D2C4"]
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
      className="min-h-screen w-full text-[#13213D] flex flex-col"
    >
      <Navbar onOpenEnroll={handleEnrollClick} />
      <main className="flex-1">{children}</main>
      <FooterSection footerRef={footerRef} onOpenEnroll={handleEnrollClick} />
      <GuideBubble />
    </motion.div>
  );
}
