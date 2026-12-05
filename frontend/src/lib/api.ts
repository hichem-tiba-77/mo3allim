export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export type UserRole = "client" | "teacher";

export interface LearnerProfile {
  id: number;
  user_id: number;
  skills_have: string[];
  learning_goals: string[];
  experience_level: "student" | "junior" | "mid" | "senior";
  current_role: string | null;
  weekly_hours: number;
}

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  has_completed_onboarding: boolean;
  learner_profile?: LearnerProfile | null;
}

export interface ApiCourseVideo {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  video_url: string;
  duration_seconds: number;
  order_index: number;
  is_preview: boolean;
  content?: string | null;
}

export interface ApiCourse {
  id: number;
  teacher_id: number;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string;
  track_number: string | null;
  level: "beginner" | "intermediate" | "advanced";
  duration_weeks: number;
  max_seats: number;
  price: number;
  tags: string[] | null;
  prerequisites: string[] | null;
  is_published: boolean;
  track?: string | null;
  language?: string | null;
  exercise?: string | null;
  learners_count?: number;
  match_score?: number;
  teacher?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface AuthResponse {
  user: ApiUser;
  token: string;
  requires_onboarding: boolean;
}

const TOKEN_KEY = "lumen_sanctum_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  if (res.status === 401) {
    setStoredToken(null);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data?.message ||
      (data?.errors ? Object.values(data.errors).flat().join(" ") : null) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}

export const api = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: UserRole;
  }) =>
    apiFetch<AuthResponse>("/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiFetch<AuthResponse>("/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  logout: () =>
    apiFetch<void>("/logout", {
      method: "POST",
    }),

  getUser: () =>
    apiFetch<{ user: ApiUser; requires_onboarding: boolean }>("/user"),

  submitOnboarding: (payload: {
    skills_have: string[];
    learning_goals: string[];
    experience_level: "student" | "junior" | "mid" | "senior";
    current_role?: string;
    weekly_hours: number;
  }) =>
    apiFetch<{
      message: string;
      user: ApiUser;
      learner_profile: LearnerProfile;
    }>("/onboarding", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getCourses: (recommended = false) =>
    apiFetch<{ courses: ApiCourse[] }>(
      `/courses${recommended ? "?recommended=1" : ""}`
    ),

  createCourse: (payload: {
    title: string;
    subtitle?: string;
    description: string;
    track_number?: string;
    level: "beginner" | "intermediate" | "advanced";
    duration_weeks: number;
    max_seats: number;
    price: number;
    tags: string[];
    prerequisites: string[];
  }) =>
    apiFetch<{ message: string; course: ApiCourse }>("/courses", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteCourse: (courseId: number) =>
    apiFetch<{ message: string }>(`/courses/${courseId}`, {
      method: "DELETE",
    }),

  enrollInCourse: (courseId: number) =>
    apiFetch<{ message: string; course: ApiCourse }>(
      `/courses/${courseId}/enroll`,
      { method: "POST" }
    ),

  getMyCourses: () =>
    apiFetch<{ role: UserRole; courses: ApiCourse[] }>("/my-courses"),

  getCourseVideos: (courseId: number | string) =>
    apiFetch<{ course: ApiCourse; videos: ApiCourseVideo[] }>(
      `/courses/${courseId}/videos`
    ),

  addCourseVideo: (
    courseId: number,
    payload: {
      title: string;
      description?: string;
      video_url: string;
      duration_seconds?: number;
      is_preview?: boolean;
    }
  ) =>
    apiFetch<{ message: string; video: ApiCourseVideo }>(
      `/courses/${courseId}/videos`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
};
