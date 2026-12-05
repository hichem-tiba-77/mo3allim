# Darija AI Tutor: backend (AI + API)

IT course marketplace for Algerian students with an AI tutor that speaks Algerian Darija (Gemini).
API contract for the website: **[AI-kit-Darija-tutor.md](AI-kit-Darija-tutor.md)**.

## Run the backend
```bash
cd backend
composer install
cp .env.example .env          # Windows: copy .env.example .env
php artisan key:generate
# put your key in .env:  GEMINI_API_KEY=...   (optional: GEMINI_MODEL=gemini-2.5-flash)
# create the SQLite file if missing:  backend/database/database.sqlite
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve             # http://127.0.0.1:8000
```
Website (Vite): proxy `/api` to `http://127.0.0.1:8000`.

Demo accounts (password `password`): `student@demo.dz`, `teacher@demo.dz`.

## Test every route
```bash
bash scripts/smoke.sh
```
Without a key, AI routes return `503 {"ok":false,"error":"AI is not configured..."}`. That is intended; the UI shows the message.
