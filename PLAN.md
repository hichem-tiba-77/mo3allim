# Plan (AI owner, backend only): tick as you go

## 0. Setup
- [x] PHP 8.4 + Composer (portable, `C:\Users\azrhi\tools\php`)
- [x] `backend/` Laravel 13 + Sanctum + SQLite

## 1. AI core (P1)
- [x] `config/services.php` gemini key/model
- [x] `app/Services/GeminiService.php` (text + JSON modes, timeout, clean errors)
- [x] `app/AI/Prompts.php`: 6 system prompts (tutor, guide, explain, roadmap, grader, quiz)
- [x] `AiController` + `POST /api/ai/chat` (auth:sanctum, throttle 30/min)
- [x] Log tutor questions; save profile + roadmap on user
- [x] Server-side safety: QCM correctness computed server-side, no answer reveal before attempt 3
- [x] Error path tested with empty key (503 + message)

## 2. Data + seed (P1)
- [x] Migrations + models (users role/profile/roadmap, courses, sections, quiz, purchases, tutor_questions)
- [x] Seeder: 2 demo users, 6 courses (FR/EN mix, real content), 4 QCM each, 1 exercise each. Docker = best (5 sections)
- [x] Minimal API: auth, courses (filters), course (locked sections), purchase, catalog

## 3. Website: friend's job (contract: `AI-kit-Darija-tutor.md`)

## 4. Teacher AI (P3)
- [x] `POST /api/teacher/courses/{id}/quiz/generate` and `POST .../quiz` save
- [x] `GET /api/teacher/stats` ("where students get stuck")

## 5. Wrap up
- [x] `scripts/smoke.sh` hits every route
- [ ] **Add a real GEMINI_API_KEY**, run smoke.sh, tune prompts on the demo questions
- [ ] Merge `backend/` into the teammates' repo when it arrives
- [ ] Teacher course upload (mp4/pdf + sections): non-AI, website team or later

## Demo script
1. student: roadmap goal DevOps -> Linux > Git > Docker > Kubernetes
2. Docker from zero > Volumes > "chno howa volume w 3lach nesta3mlouh?"
3. Quiz wrong answer -> hint, no answer
4. Explain in Darija -> paste Docker error
5. teacher: Generate QCM -> save -> stuck table shows step 2 question
