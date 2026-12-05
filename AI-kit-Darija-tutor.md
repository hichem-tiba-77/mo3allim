# AI kit + API — Darija Tutor (for the website team)

Base URL: `http://127.0.0.1:8000/api` (Vite: proxy `/api` to `http://127.0.0.1:8000`).
Auth: `Authorization: Bearer <token>` from `/login` or `/register`. Always send `Accept: application/json`.
Gemini key lives only in `backend/.env`. The website never calls Gemini directly.

## Non-AI routes (minimal, replace if you have your own)
| Method | Route | Body / query | Returns |
|---|---|---|---|
| POST | `/register` | `name, email, password, role(student\|teacher)` | `{token, user}` |
| POST | `/login` | `email, password` | `{token, user}` (user has `role`, `profile`, `roadmap`) |
| POST | `/logout` | auth | `{ok}` |
| GET | `/me` | auth | user |
| GET | `/courses?track=&level=` | public | list of courses (`price` in DZD, 0 = free) |
| GET | `/courses/{id}` | public, optional auth | course + `sections[]` (`locked`, `content` null if locked) + `questions[]` (no correct answer!) + `owned` + `exercise` |
| POST | `/courses/{id}/purchase` | auth | `{ok}` (fake CIB / Edahabia) |
| GET | `/catalog` | public | compact catalog (same JSON the AI sees) |

## AI endpoint — `POST /api/ai/chat` (auth)
```json
{ "mode": "...", "message": "...", "context": {}, "history": [{"role":"user|model","text":"..."}],
  "course_id": 3, "section_id": 12, "question_id": 10 }
```
- Text modes → `200 {"ok":true,"mode":"tutor","reply":"..."}` (render with `dir="auto"`, it may contain markdown/code)
- JSON modes → `200 {"ok":true,"mode":"roadmap","data":{...}}`
- AI down / no key → `503 {"ok":false,"error":"AI is unavailable: ..."}` → **show `error` in the UI**
- Validation → `422`. Rate limit 30/min per user.

### Per mode (copy-paste requests)
**tutor** (course page chat). Send `section_id`; the server loads course title + section text and logs the question for teacher stats.
```json
{"mode":"tutor","section_id":12,"message":"chno howa volume w 3lach nesta3mlouh?","history":[]}
```
**guide** (floating bubble on every page). The server injects the catalog.
```json
{"mode":"guide","message":"rani L2, nheb nebda DevOps, wach n9ra?"}
```
**explain** ("Explain in Darija" page). The server injects the catalog; the answer ends with a course suggestion.
```json
{"mode":"explain","message":"<pasted English doc or error>"}
```
**roadmap** (onboarding form). Saved on the user (`user.profile`, `user.roadmap`), so `/me` returns it later.
```json
{"mode":"roadmap","context":{"level":"L2","knows":"C, HTML","goal":"DevOps","hours_per_week":8,"language":"darija_latin"}}
```
→ `data = {summary, recommended_course_ids[], recommended_courses[{id,title,track,level,price}], steps:[{title, weeks, description, course_ids[], courses[...]}]}`

**grader, QCM** (Quiz tab). Send `question_id` + the student's chosen index + attempt number (1, 2, 3...).
```json
{"mode":"grader","question_id":10,"context":{"student_index":0,"attempt":1}}
```
**grader, code** (exercise checker). `exercise` = `course.exercise`, student code in `message`.
```json
{"mode":"grader","context":{"kind":"code","exercise":"<course.exercise>","attempt":1},"message":"docker run -p 8080:80 nginx"}
```
→ `data = {correct, feedback, hint, correct_answer_revealed, correct_answer}`. Show `feedback` + `hint`; show `correct_answer` only if `correct_answer_revealed` is true. The server enforces: no reveal before attempt 3 unless correct.

**quiz** (generic QCM generation, prefer the teacher route below)
```json
{"mode":"quiz","course_id":1,"context":{"count":4}}
```
→ `data = {questions:[{question, options[4], correct_index, explanation}]}`

`context.language` (any mode): `darija_latin` (default) | `darija_arabic` | `fr` | `en`. Pass the user's `profile.language`.

## Teacher AI routes (auth, teacher who owns the course)
| Method | Route | Body | Returns |
|---|---|---|---|
| POST | `/teacher/courses/{id}/quiz/generate` | `{count?:4}` | `{ok, data:{questions[]}}` (draft, not saved) |
| POST | `/teacher/courses/{id}/quiz` | `{questions:[...], replace?:false}` | `{ok, questions}` saved |
| GET | `/teacher/stats` | – | `{ok, courses:[{course_id,title,total_questions,sections:[{section_title,questions,latest[]}]}]}` ("Where students get stuck") |

## Prompt rules (backend/app/AI/Prompts.php)
- Algerian Darija by default, Latin letters (3=ع, 7=ح, 9=ق, 5=خ); IT terms stay in English/French; no Moroccan/Egyptian dialect.
- Short (about 150 words), one concrete example, ends with a check-understanding question (tutor).
- The tutor answers from the section text and handles French/English sources.
- Grader is Socratic: hint first, never spoils before attempt 3; QCM correctness computed server-side.
- JSON modes use Gemini `responseMimeType: application/json` and the server normalizes and validates the output.
