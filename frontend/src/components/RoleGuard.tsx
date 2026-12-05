"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/lib/api";

interface RoleGuardProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export function RoleGuard({ allowedRole, children }: RoleGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/");
      return;
    }
    if (user.role !== allowedRole) {
      router.replace(
        user.role === "teacher" ? "/studio/teacher" : "/studio/student"
      );
    }
  }, [user, loading, allowedRole, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7FAF9] flex items-center justify-center text-[#002655] font-mono-data text-[14px]">
        Verifying studio session...
      </div>
    );
  }

  if (!user || user.role !== allowedRole) {
    return (
      <div className="min-h-screen bg-[#F7FAF9] flex flex-col items-center justify-center p-6 text-center text-[#002655]">
        <p className="font-mono-data text-[13px] text-[#E5533D] mb-2">
          403 · Restricted Studio Route
        </p>
        <h1 className="font-display text-[32px] mb-2">
          Redirecting to your workspace...
        </h1>
        <p className="text-[15px] text-[#4B5D78]">
          This route is reserved for {allowedRole === "teacher" ? "teachers" : "IT students & devs"}.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
