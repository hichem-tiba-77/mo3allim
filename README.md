# Mo3allim: Learn · Build · Grow

IT course marketplace for Algerian students with an AI tutor inside every lesson (Gemini). The site and AI answer in English by default; the AI also understands French and Darija and replies in the language the student writes in.

| Folder | What | Status |
|---|---|---|
| `backend-0usama/` | **Main backend** (Laravel 12, friend's) + AI tutor ported in | ✅ use this |
| `frontend/` | Next.js site (friend's) + AI screens | ✅ use this |
| `backend/` | My first standalone AI backend | ⚠️ obsolete, kept for reference |

## Run (2 terminals)
```bash
# 1. backend (http://127.0.0.1:8000)
cd backend-0usama
composer install
cp .env.example .env && php artisan key:generate   # first time only
# .env: GEMINI_API_KEY=...   (GEMINI_MODEL=gemini-2.5-flash, GEMINI_FALLBACK_MODEL=gemini-2.5-flash-lite)
php artisan migrate:fresh --seed
php artisan serve

# 2. frontend (http://localhost:3000)
cd frontend
npm install
npm run dev
```
PHP on this PC is portable: `C:\Users\azrhi\tools\php` (add it to PATH).

Demo accounts (password `password`): `student@demo.dz` (no onboarding yet), `teacher@demo.dz` (owns all courses). Older accounts `student@lumenandslate.edu` / `elena@lumenandslate.edu` (password `password123`) are also seeded.

## AI features and where they live
| Feature | Page | Backend |
|---|---|---|
| AI tutor on each lesson | `/courses/{id}`, "AI Tutor" tab | `POST /api/ai/chat` mode `tutor` + `video_id` |
| Quiz with hints (answer revealed only at attempt 3) | `/courses/{id}`, "Quiz" tab | mode `grader` + `question_id` |
| Code exercise checker | `/courses/{id}`, "Exercise" tab | mode `grader`, kind `code` |
| Personal roadmap (after onboarding) | `/roadmap` | mode `roadmap` (reads learner profile), `GET /api/ai/roadmap` |
| Explain it simply | `/explain` | mode `explain` |
| Floating guide | 💬 bubble on every page | mode `guide` |
| 🎓 **Teach it back**: student explains the lesson to "Sami" (AI plays a beginner), then gets a score, gaps and misconceptions | `/courses/{id}`, "Teach it back" tab | modes `teachback` + `teachback_eval` |
| 🔁 **Proactive help**: 2 rewinds in 90s / 20s pause / "Rani ma fhamtch hna" → Ostad explains that moment unasked | video player on `/courses/{id}` | mode `nudge` (also logged in teacher stats) |
| 🧠 **Mistake memory + Daily Review**: wrong quiz answers & teach-back gaps saved; tutor recalls them; spaced-repetition quiz (1/3/7 days, 3 in a row = mastered) | `/review` | `GET /api/ai/memory`, `GET /api/ai/review`, `POST /api/ai/review/answer` |
| Generate QCM + "where students get stuck" | `/studio/teacher` | `/api/teacher/courses/{id}/quiz/generate`, `/quiz`, `/api/teacher/stats` |

Prompts: `backend-0usama/app/AI/Prompts.php`. Test all AI routes: `bash scripts/smoke.sh`.

## Demo script
1. Login `student@demo.dz` → onboarding (goal: DevOps) → redirected to **My Roadmap** → Generate → Linux → Git → Docker → Kubernetes.
2. Open **Docker from zero** → lesson "04 · Volumes" → AI Tutor: "chno howa volume w 3lach nesta3mlouh?"
3. Quiz tab → pick a wrong answer → hint, no answer.
4. **Explain it simply** → "Try a Docker error" → explanation + course suggestion.
5. Back on Docker: **Teach it back** tab → explain volumes badly ("volume howa copie ta3 el container") → Sami questions you → **Evaluate me** → score + gaps.
6. Rewind the video twice (or click **😕 Rani ma fhamtch hna**) → Ostad pops up with an explanation.
7. **Daily Review** → your weak points from steps 3 and 5 → 5-minute quiz on them.
8. Login `teacher@demo.dz` → Studio → Generate QCM → Save → "Where students get stuck" shows step 2's question.

## AI engine (LLM optimization)
Every request: **cache → smart router → RAG context → adaptive prompt → Gemini → token log**.

| Feature | Where | Code |
|---|---|---|
| Smart LLM router (lite model for simple tasks, escalation to the full model on failure) | tag under each AI answer (`⚡ lite` / `🧠 full` / `💾 cached`) | `app/AI/Router.php` |
| Answer cache (same first question on the same lesson = 0 tokens) | `💾 cached · 0 tokens` | `ai_cache` table, `AiController::chat` |
| RAG + context control (TF-IDF over lesson chunks, top 3 sent; history capped to 6 turns) | `📍 lesson` chips, click to jump to that lesson | `app/AI/Retriever.php`, `GeminiService` |
| Token & cost dashboard (savings vs. always-big-model, DZD per student per month) | `/ai-usage` ("AI Engine" in the navbar) | `ai_usage` table, `GET /api/ai/usage` |
| Adaptive teaching (mastery per concept/lesson; beginner/advanced mode; strategy switch on "I still don't understand") | 🎯 mastery map on the course page, `🎯` tags on answers | `app/AI/Mastery.php`, `GET /api/ai/mastery` |

Demo: on Docker › Volumes ask "what is a volume?" (lite), ask it again (cached, 0 tokens), ask a long "why ... difference ..." question (full model, sources), then "I still don't understand" (strategy switch). Open **AI Engine** to show the savings.
Prices per 1M tokens live in `backend-0usama/config/services.php` (`gemini.prices`): check Google's pricing page before quoting them.
