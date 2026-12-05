import { API_BASE_URL, getStoredToken } from "@/lib/api";

/** Client for the AI endpoints (see AI-kit-Darija-tutor.md). Gemini is only called by Laravel. */

export type AiMode =
  | "tutor"
  | "guide"
  | "explain"
  | "roadmap"
  | "grader"
  | "quiz"
  | "teachback"
  | "teachback_eval"
  | "nudge";
export interface ChatTurn {
  role: "user" | "model";
  text: string;
}
export interface RoadmapCourse {
  id: number;
  title: string;
  track: string | null;
  level: string;
  price: number;
}
export interface Roadmap {
  summary: string;
  recommended_course_ids: number[];
  recommended_courses: RoadmapCourse[];
  steps: {
    title: string;
    weeks: number;
    description: string;
    course_ids: number[];
    courses: RoadmapCourse[];
  }[];
}
export interface Grade {
  correct: boolean;
  feedback: string;
  hint: string;
  correct_answer_revealed: boolean;
  correct_answer: string | null;
  misconception?: string | null;
}
export interface TeachbackResult {
  score: number;
  verdict: string;
  understood: string[];
  gaps: { concept: string; why: string }[];
  misconceptions: { concept: string; note: string }[];
  advice: string;
}
export interface WeakPoint {
  id: number;
  concept: string;
  note: string | null;
  source: "quiz" | "teachback";
  times_seen: number;
  streak: number;
  next_review_at: string | null;
  resolved_at: string | null;
  course?: { id: number; title: string } | null;
}
export interface ReviewQuestion {
  misconception_id: number;
  concept: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}
export interface QuizQuestion {
  id?: number;
  question: string;
  options: string[];
  correct_index?: number;
  explanation?: string;
}
export interface StuckStats {
  course_id: number;
  title: string;
  total_questions: number;
  sections: { section_title: string; questions: number; latest: string[] }[];
}

/** Router / token meta returned with every AI answer. */
export interface AiMeta {
  model: string;
  reason: string;
  cached: boolean;
  prompt_tokens: number;
  output_tokens: number;
  latency_ms: number;
  cost_usd: number;
  adapted?: string[];
}
export interface AiSource {
  video_id: number;
  course_id: number;
  course_title: string;
  lesson: string;
}
export interface AiAnswer {
  reply: string;
  meta?: AiMeta;
  sources?: AiSource[];
}
export interface MasteryItem {
  concept: string;
  score: number;
  evidence: number;
  level: "weak" | "learning" | "mastered";
  course_id: number | null;
}
export interface UsageStats {
  calls: number;
  prompt_tokens: number;
  output_tokens: number;
  cost_usd: number;
  baseline_cost_usd: number;
  savings_pct: number;
  cache_hit_pct: number;
  lite_pct: number;
  avg_latency_ms: number;
  cost_per_student_month_dzd: number;
  usd_to_dzd: number;
  by_mode: { mode: string; calls: number; tokens: number; cost: number; cached: number }[];
  by_model: { model: string; calls: number; tokens: number; cost: number }[];
  recent: {
    mode: string;
    model: string;
    route_reason: string;
    prompt_tokens: number;
    output_tokens: number;
    latency_ms: number;
    cached: number | boolean;
    cost_usd: number;
    created_at: string;
  }[];
}

async function call<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error("Please sign in to use the AI tutor.");
  if (!res.ok || data.ok === false) {
    throw new Error(
      data.error ||
        data.message ||
        (data.errors ? Object.values(data.errors).flat().join(" ") : `AI error (${res.status})`)
    );
  }
  // Learning signals changed: let the mastery map refresh itself.
  if (path === "/ai/chat" || path.startsWith("/ai/review/answer")) {
    if (typeof window !== "undefined") window.dispatchEvent(new Event("mastery:changed"));
  }
  return data as T;
}

export interface ChatRequest {
  mode: AiMode;
  message?: string;
  context?: Record<string, unknown>;
  history?: ChatTurn[];
  course_id?: number;
  video_id?: number;
  question_id?: number;
  /** Photos / PDF (base64) for the Explain mode. */
  attachments?: { mime: string; data: string; name?: string }[];
}

export const ai = {
  /** Text modes (tutor, guide, explain): returns the reply string. */
  ask: (req: ChatRequest) =>
    call<{ reply: string }>("/ai/chat", { method: "POST", body: JSON.stringify(req) }).then((r) => r.reply),

  /** Text modes with router meta + RAG sources. */
  askFull: (req: ChatRequest) =>
    call<AiAnswer>("/ai/chat", { method: "POST", body: JSON.stringify(req) }),

  mastery: (courseId?: number) =>
    call<{ items: MasteryItem[] }>(`/ai/mastery${courseId ? `?course_id=${courseId}` : ""}`).then((r) => r.items),
  usage: () => call<{ data: UsageStats }>("/ai/usage").then((r) => r.data),

  /** JSON modes (roadmap, grader, quiz): returns `data`. */
  json: <T>(req: ChatRequest) =>
    call<{ data: T }>("/ai/chat", { method: "POST", body: JSON.stringify(req) }).then((r) => r.data),

  generateRoadmap: () => ai.json<Roadmap>({ mode: "roadmap" }),
  getRoadmap: () => call<{ data: Roadmap | null }>("/ai/roadmap").then((r) => r.data),

  gradeQcm: (questionId: number, studentIndex: number, attempt: number) =>
    ai.json<Grade>({
      mode: "grader",
      question_id: questionId,
      context: { student_index: studentIndex, attempt },
    }),
  gradeCode: (courseId: number, code: string, attempt: number) =>
    ai.json<Grade>({ mode: "grader", course_id: courseId, message: code, context: { kind: "code", attempt } }),

  getQuiz: (courseId: number) =>
    call<{ questions: QuizQuestion[] }>(`/courses/${courseId}/quiz`).then((r) => r.questions),

  // Teach-back: evaluate the conversation where the student explained the lesson
  evaluateTeachback: (videoId: number, courseId: number, history: ChatTurn[]) =>
    ai.json<TeachbackResult>({ mode: "teachback_eval", video_id: videoId, course_id: courseId, history }),

  // Proactive help when the player detects the student is stuck
  nudge: (videoId: number, courseId: number, context: { signal: string; at: string; position_pct: number }) =>
    ai.ask({ mode: "nudge", video_id: videoId, course_id: courseId, context }),

  // Misconception memory + spaced repetition
  memory: () => call<{ items: WeakPoint[] }>("/ai/memory").then((r) => r.items),
  review: (all = false) => call<{ questions: ReviewQuestion[]; due: number }>(`/ai/review${all ? "?all=1" : ""}`),
  reviewAnswer: (misconceptionId: number, correct: boolean) =>
    call<{ item: WeakPoint }>("/ai/review/answer", {
      method: "POST",
      body: JSON.stringify({ misconception_id: misconceptionId, correct }),
    }),

  // Teacher
  generateQuiz: (courseId: number, count = 4) =>
    call<{ data: { questions: QuizQuestion[] } }>(`/teacher/courses/${courseId}/quiz/generate`, {
      method: "POST",
      body: JSON.stringify({ count }),
    }).then((r) => r.data.questions),
  saveQuiz: (courseId: number, questions: QuizQuestion[]) =>
    call<{ ok: boolean }>(`/teacher/courses/${courseId}/quiz`, {
      method: "POST",
      body: JSON.stringify({ questions }),
    }),
  stats: () => call<{ courses: StuckStats[] }>("/teacher/stats").then((r) => r.courses),
};
