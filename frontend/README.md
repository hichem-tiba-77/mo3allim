# Mo3allim frontend

Next.js 16 (App Router) + React 19 + Tailwind CSS 4. See the [root README](../README.md) for the full setup.

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL points to the Laravel API
npm install
npm run dev                  # http://localhost:3000
```

AI UI lives in `src/lib/ai.ts`, `src/components/ai/*`, `src/app/roadmap`, `src/app/explain`, `src/app/review` and `src/app/ai-usage`.
