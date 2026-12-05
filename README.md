# Darija AI Tutor

IT course marketplace for Algerian students with an AI tutor that speaks Algerian Darija (Gemini).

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

Demo accounts (password `password`): `student@demo.dz` (no onboarding yet), `teacher@demo.dz` (owns all courses).

## AI features and where they live
| Feature | Page | Backend |
|---|---|---|
| Darija tutor on each lesson | `/courses/{id}`, "AI Tutor" tab | `POST /api/ai/chat` mode `tutor` + `video_id` |
| Quiz with hints (answer revealed only at attempt 3) | `/courses/{id}`, "Quiz" tab | mode `grader` + `question_id` |
| Code exercise checker | `/courses/{id}`, "Exercise" tab | mode `grader`, kind `code` |
| Personal roadmap (after onboarding) | `/roadmap` | mode `roadmap` (reads learner profile), `GET /api/ai/roadmap` |
| Explain in Darija | `/explain` | mode `explain` |
| Floating guide | 💬 bubble on every page | mode `guide` |
| Generate QCM + "where students get stuck" | `/studio/teacher` | `/api/teacher/courses/{id}/quiz/generate`, `/quiz`, `/api/teacher/stats` |

Prompts: `backend-0usama/app/AI/Prompts.php`. Test all AI routes: `bash scripts/smoke.sh`.

## Demo script
1. Login `student@demo.dz` → onboarding (goal: DevOps) → redirected to **My Roadmap** → Generate → Linux → Git → Docker → Kubernetes.
2. Open **Docker from zero** → lesson "04 · Volumes" → AI Tutor: "chno howa volume w 3lach nesta3mlouh?"
3. Quiz tab → pick a wrong answer → hint, no answer.
4. **Explain in Darija** → "Try a Docker error" → explanation + course suggestion.
5. Login `teacher@demo.dz` → Studio → Generate QCM → Save → "Where students get stuck" shows step 2's question.
