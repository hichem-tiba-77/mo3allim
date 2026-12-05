"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { AuthProvider } from "@/context/AuthContext";
import { AuthModal } from "@/components/AuthModal";
import { OnboardingModal } from "@/components/OnboardingModal";
import { StudioWorkspaceModal } from "@/components/StudioWorkspaceModal";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        {children}
        <AuthModal />
        <OnboardingModal />
        <StudioWorkspaceModal />
      </AuthProvider>
    </MotionConfig>
  );
}
