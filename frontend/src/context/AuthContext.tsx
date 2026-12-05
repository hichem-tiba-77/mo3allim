"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  api,
  ApiCourse,
  ApiUser,
  getStoredToken,
  setStoredToken,
  UserRole,
} from "@/lib/api";

interface AuthContextValue {
  user: ApiUser | null;
  loading: boolean;
  requiresOnboarding: boolean;
  authModalOpen: boolean;
  onboardingModalOpen: boolean;
  workspaceModalOpen: boolean;
  courses: ApiCourse[];
  refreshCourses: (recommended?: boolean) => Promise<void>;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  openOnboardingModal: () => void;
  closeOnboardingModal: () => void;
  openWorkspaceModal: () => void;
  closeWorkspaceModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: UserRole;
  }) => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: (payload: {
    skills_have: string[];
    learning_goals: string[];
    experience_level: "student" | "junior" | "mid" | "senior";
    current_role?: string;
    weekly_hours: number;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [requiresOnboarding, setRequiresOnboarding] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [onboardingModalOpen, setOnboardingModalOpen] = useState(false);
  const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
  const [courses, setCourses] = useState<ApiCourse[]>([]);

  const refreshCourses = useCallback(async (recommended = false) => {
    try {
      const res = await api.getCourses(recommended);
      setCourses(res.courses);
    } catch {
      // Backend might be offline during static preview; fail silently
    }
  }, []);

  useEffect(() => {
    const hydrate = async () => {
      const token = getStoredToken();
      if (token) {
        try {
          const data = await api.getUser();
          setUser(data.user);
          setRequiresOnboarding(data.requires_onboarding);
          if (data.requires_onboarding) {
            setOnboardingModalOpen(true);
          }
          await refreshCourses(data.user.role === "client");
        } catch {
          setStoredToken(null);
          await refreshCourses(false);
        }
      } else {
        await refreshCourses(false);
      }
      setLoading(false);
    };
    hydrate();
  }, [refreshCourses]);

  const login = async (email: string, password: string) => {
    const res = await api.login({ email, password });
    setStoredToken(res.token);
    setUser(res.user);
    setRequiresOnboarding(res.requires_onboarding);
    setAuthModalOpen(false);
    await refreshCourses(res.user.role === "client");
    if (res.requires_onboarding) {
      setOnboardingModalOpen(true);
    } else if (res.user.role === "teacher") {
      router.push("/studio/teacher");
    } else {
      router.push("/courses");
    }
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: UserRole;
  }) => {
    const res = await api.register(payload);
    setStoredToken(res.token);
    setUser(res.user);
    setRequiresOnboarding(res.requires_onboarding);
    setAuthModalOpen(false);
    await refreshCourses(res.user.role === "client");
    if (res.requires_onboarding) {
      setOnboardingModalOpen(true);
    } else if (res.user.role === "teacher") {
      router.push("/studio/teacher");
    } else {
      router.push("/courses");
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setStoredToken(null);
    setUser(null);
    setRequiresOnboarding(false);
    setWorkspaceModalOpen(false);
    setOnboardingModalOpen(false);
    await refreshCourses(false);
    router.push("/");
  };

  const completeOnboarding = async (payload: {
    skills_have: string[];
    learning_goals: string[];
    experience_level: "student" | "junior" | "mid" | "senior";
    current_role?: string;
    weekly_hours: number;
  }) => {
    const res = await api.submitOnboarding(payload);
    setUser(res.user);
    setRequiresOnboarding(false);
    setOnboardingModalOpen(false);
    await refreshCourses(true);
    router.push("/roadmap");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        requiresOnboarding,
        authModalOpen,
        onboardingModalOpen,
        workspaceModalOpen,
        courses,
        refreshCourses,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => setAuthModalOpen(false),
        openOnboardingModal: () => setOnboardingModalOpen(true),
        closeOnboardingModal: () => setOnboardingModalOpen(false),
        openWorkspaceModal: () => setWorkspaceModalOpen(true),
        closeWorkspaceModal: () => setWorkspaceModalOpen(false),
        login,
        register,
        logout,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
