# Darija AI Tutor: hackathon project (education theme)

IT course marketplace for Algerian students; every course has an AI tutor that speaks Algerian Darija.
**Time box: under 2 hours. A working demo beats completeness. No extra features beyond PLAN.md.**

## My scope (AI owner): BACKEND ONLY, no website
AI endpoint + prompts, seed educational content, teacher AI endpoints, minimal auth/course API.
A friend builds the website against `AI-kit-Darija-tutor.md`. Do NOT build frontend here.
When the teammates' GitHub repo arrives, merge `backend/` parts into it and keep their structure.

## Stack
- `backend/`: Laravel 13, REST API, SQLite, Sanctum tokens.
- PHP 8.4 + Composer are portable in `C:\Users\azrhi\tools\php` (add to PATH; composer = `php C:\Users\azrhi\tools\php\composer.phar`). Run composer from PowerShell (the Bash sandbox blocked vendor writes).
- AI: Google Gemini, called ONLY from Laravel (`app/Services/GeminiService.php`). `backend/.env`: `GEMINI_API_KEY`, `GEMINI_MODEL` (default `gemini-2.5-flash`).

## Key files
- `backend/app/AI/Prompts.php`: all system prompts (edit here to tune Darija quality)
- `backend/app/Http/Controllers/AiController.php`: `/api/ai/chat`, context loading by id, output normalization
- `backend/app/Http/Controllers/TeacherAiController.php`: QCM generate/save, stuck stats
- `backend/app/Http/Controllers/ApiController.php`: minimal auth/courses/purchase
- `backend/database/seeders/CourseContent.php`: course content + QCM

## Rules
- Keep `AI-kit-Darija-tutor.md` in sync with the code (it is the website team's contract).
- Missing key / Gemini failure => HTTP 503 `{ok:false, error}`. Never crash.
- Darija default = Latin letters (3, 7, 9, 5); IT terms stay in English/French.

## Run
`cd backend; php artisan migrate:fresh --seed; php artisan serve` then `bash scripts/smoke.sh`.
Demo accounts: `student@demo.dz` / `teacher@demo.dz`, password `password`.
