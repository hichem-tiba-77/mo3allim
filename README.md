<p align="center">
  <img src="frontend/public/logo-full.png" alt="Mo3allim" width="320">
</p>

<h3 align="center">Learn · Build · Grow</h3>

<p align="center">
  An IT course marketplace for Algerian students where <b>every course has its own AI tutor</b>.<br>
  Built in a hackathon (education theme) with Laravel 12, Next.js 16 and Google Gemini.
</p>

<p align="center">
  <img alt="Laravel" src="https://img.shields.io/badge/Laravel-12-FF2D20?logo=laravel&logoColor=white">
  <img alt="PHP" src="https://img.shields.io/badge/PHP-8.2%2B-777BB4?logo=php&logoColor=white">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="Gemini" src="https://img.shields.io/badge/AI-Gemini-4285F4?logo=googlegemini&logoColor=white">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-03BE89">
</p>

---

## Why

Algerian IT students learn from courses in English or French, but think and ask questions in Darija. Mo3allim puts an AI tutor inside every lesson that knows the lesson's content, answers in the student's own language (English by default; French, Darija and Arabic are mirrored), and remembers what each student got wrong.

## Features

### For students
| Feature | Page | Backend |
|---|---|---|
| **AI tutor on each lesson**, grounded in the lesson text | `/courses/{id}`, "AI Tutor" tab | `POST /api/ai/chat` mode `tutor` + `video_id` |
| **Quiz with hints** (the answer is only revealed at attempt 3) | `/courses/{id}`, "Quiz" tab | mode `grader` + `question_id` |
| **Code exercise checker** | `/courses/{id}`, "Exercise" tab | mode `grader`, kind `code` |
| **Personal roadmap** built from the onboarding profile | `/roadmap` | mode `roadmap`, `GET /api/ai/roadmap` |
| **Explain it simply** (paste an error, a concept, a photo or a PDF) | `/explain` | mode `explain` |
| **Teach it back**: explain the lesson to "Sami" (the AI plays a beginner), then get a score, gaps and misconceptions | `/courses/{id}`, "Teach it back" tab | modes `teachback` + `teachback_eval` |
| **Proactive help**: 2 rewinds in 90 s, a 20 s pause, or "Rani ma fhamtch hna" and the tutor explains that moment unasked | video player on `/courses/{id}` | mode `nudge` |
| **Mistake memory + Daily Review**: wrong answers and teach-back gaps are saved, the tutor recalls them, spaced repetition (1/3/7 days, 3 in a row = mastered) | `/review` | `GET /api/ai/memory`, `GET /api/ai/review`, `POST /api/ai/review/answer` |
| **Floating guide** on every page | 💬 bubble | mode `guide` |

### For teachers
| Feature | Page | Backend |
|---|---|---|
| Generate a QCM from the lesson content, edit and save it | `/studio/teacher` | `POST /api/teacher/courses/{id}/quiz/generate`, `POST /api/teacher/courses/{id}/quiz` |
| "Where students get stuck" (questions and confusion moments per lesson) | `/studio/teacher` | `GET /api/teacher/stats` |

### AI engine (LLM cost optimization)
Every request goes through **cache → smart router → RAG context → adaptive prompt → Gemini → token log**.

| Feature | Visible as | Code |
|---|---|---|
| Smart LLM router: lite model for simple tasks, escalation to the full model on failure | `⚡ lite` / `🧠 full` tag under each answer | `app/AI/Router.php` |
| Answer cache: same first question on the same lesson costs 0 tokens | `💾 cached · 0 tokens` | `ai_cache` table, `AiController::chat` |
| RAG + context control: TF-IDF over lesson chunks, top 3 sent, history capped to 6 turns | `📍 lesson` source chips (click to jump) | `app/AI/Retriever.php`, `GeminiService` |
| Token and cost dashboard: savings vs. always using the big model, DZD per student per month | `/ai-usage` ("AI Engine" in the navbar) | `ai_usage` table, `GET /api/ai/usage` |
| Adaptive teaching: mastery per concept, beginner/advanced mode, strategy switch on "I still don't understand" | 🎯 mastery map on the course page | `app/AI/Mastery.php`, `GET /api/ai/mastery` |

If the Gemini key is missing or Gemini fails, the API returns HTTP 503 `{ ok: false, error }` and the UI shows the message: the app never crashes.

## Architecture

```
┌──────────────────────┐   REST + Sanctum token   ┌──────────────────────────────┐   HTTPS   ┌──────────┐
│  frontend/ (Next.js) │ ───────────────────────▶ │  backend-0usama/ (Laravel)   │ ────────▶ │  Gemini  │
│  :3000               │                          │  :8000  ·  SQLite            │           │   API    │
└──────────────────────┘                          └──────────────────────────────┘           └──────────┘
```

Gemini is called **only** from Laravel; the API key never reaches the browser.

## Project structure

```
.
├── backend-0usama/          Main backend (Laravel 12)
│   ├── app/AI/              Prompts, Router, Retriever (RAG), Mastery
│   ├── app/Services/        GeminiService (retries + fallback model)
│   ├── app/Http/Controllers/Api/
│   │   ├── AiController.php         student AI routes
│   │   └── TeacherAiController.php  QCM generation + stats
│   └── database/seeders/    6 IT courses with lesson text, quizzes, exercises, demo accounts
├── frontend/                Next.js 16 + React 19 + Tailwind 4
│   ├── src/lib/ai.ts        AI API client
│   ├── src/components/ai/   Tutor, quiz, code checker, teach-back, mastery map, ...
│   └── src/app/             pages (courses, roadmap, explain, review, ai-usage, studio)
├── backend/                 First standalone AI prototype (obsolete, kept for reference)
├── scripts/smoke.sh         Smoke test for every AI route
└── AI-kit-Darija-tutor.md   AI design notes (modes, prompts, rules)
```

## Getting started

### Requirements
- PHP 8.2+ with the `sqlite3`, `curl`, `mbstring` and `fileinfo` extensions, and Composer
- Node.js 20+ and npm
- A Google Gemini API key ([get one here](https://aistudio.google.com/apikey))

### 1. Backend (http://127.0.0.1:8000)
```bash
cd backend-0usama
composer install
cp .env.example .env
php artisan key:generate
# edit .env and set GEMINI_API_KEY=...
php artisan migrate:fresh --seed
php artisan serve
```

### 2. Frontend (http://localhost:3000)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

### Environment variables
| File | Variable | Default | Meaning |
|---|---|---|---|
| `backend-0usama/.env` | `GEMINI_API_KEY` | (empty) | Required for every AI feature |
| | `GEMINI_MODEL` | `gemini-2.5-flash` | Main ("full") model |
| | `GEMINI_FALLBACK_MODEL` | `gemini-3.5-flash-lite` | Used when the main model fails |
| | `GEMINI_LITE_MODEL` | `gemini-3.5-flash-lite` | Used by the router for simple tasks |
| | `USD_TO_DZD` | `135` | Exchange rate for the cost dashboard |
| `frontend/.env.local` | `NEXT_PUBLIC_API_URL` | `http://127.0.0.1:8000/api` | Laravel API base URL |

Token prices per 1M tokens are in `backend-0usama/config/services.php` (`gemini.prices`). Check [Google's pricing page](https://ai.google.dev/pricing) before quoting them.

### Demo accounts
All use the password `password`:
- `student@demo.dz`: new student (goes through onboarding)
- `teacher@demo.dz`: teacher who owns all seeded courses

### Smoke test
With the backend running:
```bash
bash scripts/smoke.sh
```

## Demo walkthrough
1. Log in as `student@demo.dz` → onboarding (goal: DevOps) → **My Roadmap** → Generate → Linux → Git → Docker → Kubernetes.
2. Open **Docker from zero** → lesson "04 · Volumes" → AI Tutor: *"chno howa volume w 3lach nesta3mlouh?"* (the tutor answers in Darija).
3. **Quiz** tab → pick a wrong answer → you get a hint, not the answer.
4. **Explain it simply** → "Try a Docker error" → explanation + a matching course suggestion.
5. Back on Docker: **Teach it back** → explain volumes badly (*"volume howa copie ta3 el container"*) → Sami questions you → **Evaluate me** → score + gaps.
6. Rewind the video twice (or click **😕 Rani ma fhamtch hna**) → the tutor pops up with an explanation.
7. **Daily Review** → your weak points from steps 3 and 5 → a 5-minute quiz on them.
8. AI engine: ask "what is a volume?" (lite model), ask it again (cached, 0 tokens), ask a long "why ... difference ..." question (full model + sources), then "I still don't understand" (strategy switch). Open **AI Engine** to see the savings.
9. Log in as `teacher@demo.dz` → **Studio** → Generate QCM → Save → "Where students get stuck" shows the question from step 2.

## Tech stack
- **Backend:** Laravel 12, Sanctum, SQLite, Google Gemini REST API
- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui, Framer Motion, lucide-react
- **Brand:** navy `#002655`, green `#03BE89`, yellow `#F2B711`, display font Outfit

## Credits
Built during a hackathon. The base Laravel app (`backend-0usama/`) and the Next.js site were started by teammate **0usama**; the AI tutor, AI engine and AI screens were added on top.

## Secret scan

Once per clone: install [lefthook](https://github.com/evilmartians/lefthook) and [gitleaks](https://github.com/gitleaks/gitleaks), then run `lefthook install`.
Every commit is then scanned, and blocked if it contains a secret. CI scans the whole history too.

## License
[MIT](LICENSE)
