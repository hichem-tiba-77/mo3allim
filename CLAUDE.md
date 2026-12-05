# Mo3allim: hackathon project (education theme)

IT course marketplace for Algerian students; every course has an AI tutor. Brand: Mo3allim (logo in frontend/public/logo-*.png; navy #002655, green #03BE89/#03925D/#037A4E, yellow #F2B711; display font Outfit).
**Time box: under 2 hours. A working demo beats completeness. No extra features beyond PLAN.md.**

## Layout (since the merge)
- `backend-0usama/`: MAIN backend (friend's Laravel 12: roles `client`/`teacher`, courses, `course_videos`, enrollments, learner_profiles). AI ported in:
  `app/AI/Prompts.php`, `app/Services/GeminiService.php`, `app/Http/Controllers/Api/AiController.php`, `Api/TeacherAiController.php`,
  migration `2026_12_05_110000_add_ai_tutor_tables.php` (`course_videos.content` = lesson text for the tutor), seeders `DatabaseSeeder` + `CourseContent`.
- `frontend/`: friend's Next.js 16 site. AI UI is in `src/lib/ai.ts`, `src/components/ai/*`, `src/app/roadmap`, `src/app/explain`.
- `backend/`: my first standalone backend, OBSOLETE (reference only).
- PHP 8.4 + Composer are portable in `C:\Users\azrhi\tools\php`. Run composer from PowerShell (the Bash sandbox blocked vendor writes).
- Git repo at the root; commit before risky changes.

## Rules
- Gemini is called ONLY from Laravel. Key in `backend-0usama/.env` (`GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`).
- Keep `AI-kit-Darija-tutor.md` and README.md in sync with the code.
- Missing key / Gemini failure => HTTP 503 `{ok:false, error}`, and the UI shows the message. Never crash.
- Everything is English by default (UI, course content, AI). The AI mirrors the student's language if they write in French/Darija/Arabic. Chat bubbles use `dir="auto"`.

## Run
See README.md (backend-0usama on :8000, frontend on :3000). `bash scripts/smoke.sh` tests the AI routes.
Demo accounts: `student@demo.dz` / `teacher@demo.dz`, password `password`.
