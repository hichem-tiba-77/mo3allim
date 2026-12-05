<?php

namespace App\Http\Controllers\Api;

use App\AI\Mastery;
use App\AI\Prompts;
use App\AI\Retriever;
use App\AI\Router;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseVideo;
use App\Models\Misconception;
use App\Models\QuizQuestion;
use App\Models\TutorQuestion;
use App\Services\GeminiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * POST /api/ai/chat: single entry point for the 6 AI modes
 * (tutor, guide, explain, roadmap, grader, quiz). See AI-kit-Darija-tutor.md.
 */
class AiController extends Controller
{
    public function __construct(private GeminiService $gemini) {}

    public function chat(Request $request): JsonResponse
    {
        $v = $request->validate([
            'mode' => 'required|in:tutor,guide,explain,roadmap,grader,quiz,teachback,teachback_eval,nudge',
            'message' => 'nullable|string|max:8000',
            'context' => 'nullable|array',
            'history' => 'nullable|array|max:20',
            'history.*.role' => 'in:user,model',
            'history.*.text' => 'nullable|string|max:4000',
            'course_id' => 'nullable|integer|exists:courses,id',
            'video_id' => 'nullable|integer|exists:course_videos,id',
            'section_id' => 'nullable|integer|exists:course_videos,id', // alias of video_id
            'question_id' => 'nullable|integer|exists:quiz_questions,id',
            // Photos / PDF for "Explain it simply" (base64, sent inline to Gemini).
            'attachments' => 'nullable|array|max:4',
            'attachments.*.mime' => 'required|string|in:image/png,image/jpeg,image/webp,image/heic,image/heif,application/pdf',
            'attachments.*.data' => 'required|string|max:20000000',
            'attachments.*.name' => 'nullable|string|max:200',
        ]);

        $mode = $v['mode'];
        $context = $v['context'] ?? [];
        $message = trim($v['message'] ?? '');
        $user = $request->user();
        $videoId = $v['video_id'] ?? $v['section_id'] ?? null;

        // Default language from nothing -> Darija Latin (prompts handle it).
        // Fill context from the DB when ids are given, so the frontend only sends ids.
        if (in_array($mode, ['tutor', 'teachback', 'teachback_eval', 'nudge'], true) && $videoId) {
            $video = CourseVideo::with('course')->find($videoId);
            $context = array_merge([
                'course_title' => $video->course->title,
                'section_title' => $video->title,
                'section_content' => $video->content ?: $video->description,
            ], $context);
            $v['course_id'] ??= $video->course_id;
        }
        // Student memory: past confusions, so the tutor can say "remember when you mixed up X?".
        if (in_array($mode, ['tutor', 'nudge'], true) && $user) {
            $context['memory'] = Misconception::memoryFor($user->id);
        }
        $attachments = $mode === 'explain' ? ($v['attachments'] ?? []) : [];
        if ($attachments && $message === '') {
            $message = 'Explain the attached file(s) simply, step by step.';
        }
        if ($mode === 'teachback_eval') {
            $message = 'Evaluate my explanation now.';
        }
        if ($mode === 'nudge') {
            $message = 'I did not ask anything, but I seem stuck on this part. Help me proactively.';
        }
        if ($mode === 'grader' && ! empty($v['question_id'])) {
            $q = QuizQuestion::find($v['question_id']);
            $v['course_id'] ??= $q->course_id;
            $context = array_merge($context, [
                'kind' => 'qcm',
                'question' => $q->question,
                'options' => $q->options,
                'correct_index' => $q->correct_index,
            ]);
        }
        if ($mode === 'grader' && ($context['kind'] ?? 'qcm') === 'code' && empty($context['exercise']) && ! empty($v['course_id'])) {
            $context['exercise'] = Course::find($v['course_id'])->exercise;
        }
        if ($mode === 'grader' && ($context['kind'] ?? 'qcm') === 'qcm' && $message === '') {
            $message = 'My answer is option '.($context['student_index'] ?? '?').'. Grade it.';
        }
        if ($mode === 'roadmap') {
            $context = array_merge($this->profileContext($user), $context);
            $message = "Student onboarding answers:\n".json_encode($context, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        }
        if ($mode === 'quiz') {
            if (! empty($v['course_id']) && empty($context['sections'])) {
                $course = Course::with('videos')->find($v['course_id']);
                $context['course_title'] = $course->title;
                $context['sections'] = self::sectionsOf($course);
            }
            $message = 'Generate the QCM now.';
        }
        if ($message === '') {
            return response()->json(['ok' => false, 'error' => 'Message is empty.'], 422);
        }

        // ── RAG: retrieve only the relevant chunks instead of sending whole lessons ──
        $sources = [];
        if ($mode === 'tutor' && ! empty($v['course_id'])) {
            $chunks = Retriever::search($message, $v['course_id'], $videoId, 3);
            $context['excerpts'] = Retriever::format($chunks);
            $sources = Retriever::sources($chunks);
        }
        if ($mode === 'explain') {
            $chunks = array_values(array_filter(Retriever::search($message, null, null, 3), fn ($c) => $c['score'] > 1));
            $context['excerpts'] = Retriever::format($chunks);
            $sources = Retriever::sources($chunks);
        }

        // ── Adaptive teaching: how to teach THIS student right now ──
        $history = $v['history'] ?? [];
        [$adaptive, $adaptTags] = in_array($mode, ['tutor', 'nudge', 'explain'], true)
            ? Mastery::directive($user?->id, $v['course_id'] ?? null, $context['section_title'] ?? null, $message, $history)
            : ['', []];

        $system = Prompts::system($mode, $context, json_encode(self::catalog(), JSON_UNESCAPED_UNICODE)).$adaptive;
        $isJson = in_array($mode, Prompts::JSON_MODES, true);

        // ── Smart router ──
        [$model, $reason] = Router::pick($mode, $message, $context);

        // ── Answer cache (first question of a conversation, nothing personal in the prompt) ──
        $cacheKey = null;
        if (in_array($mode, ['tutor', 'explain'], true) && empty($history) && empty($context['memory']) && ! $adaptTags && ! $attachments) {
            $norm = preg_replace('/[^\p{L}\p{N} ]+/u', '', mb_strtolower(preg_replace('/\s+/', ' ', $message)));
            $cacheKey = sha1($mode.'|'.($videoId ?? '-').'|'.trim($norm));
            $hit = DB::table('ai_cache')->where('key', $cacheKey)->first();
            if ($hit) {
                DB::table('ai_cache')->where('id', $hit->id)->increment('hits');
                $meta = $this->logUsage($user?->id, $mode, 'cache', 'cache hit', $hit->prompt_tokens, $hit->output_tokens, 3, true);
                $this->afterAnswer($mode, $user, $v, $context, $message);

                return response()->json(['ok' => true, 'mode' => $mode, 'reply' => $hit->payload, 'meta' => $meta + ['adapted' => $adaptTags], 'sources' => $sources]);
            }
        }

        try {
            try {
                $result = $this->gemini->generate($system, $message, $history, $isJson, $model, $attachments);
                if ($model === Router::lite() && ! $isJson && mb_strlen((string) $result) < 40) {
                    throw new RuntimeException('lite answer too short');
                }
            } catch (RuntimeException $e) {
                if ($model !== Router::lite()) {
                    throw $e;
                }
                // Escalation: the lite model failed, retry once on the big model.
                $model = Router::full();
                $reason = 'escalated: '.$reason;
                $result = $this->gemini->generate($system, $message, $history, $isJson, $model, $attachments);
            }
        } catch (RuntimeException $e) {
            return response()->json(['ok' => false, 'error' => $e->getMessage()], 503);
        }

        // Files have no text to search with: find the related lessons from the answer instead.
        if ($attachments && is_string($result)) {
            $sources = Retriever::sources(array_values(array_filter(
                Retriever::search(mb_substr($message.' '.$result, 0, 3000), null, null, 3), fn ($c) => $c['score'] > 1
            )));
        }
        $gm = $this->gemini->lastMeta;
        $meta = $this->logUsage($user?->id, $mode, $gm['model'] ?? $model, $reason, $gm['prompt_tokens'] ?? 0, $gm['output_tokens'] ?? 0, $gm['latency_ms'] ?? 0, false);
        $meta['adapted'] = $adaptTags;
        if ($cacheKey && is_string($result)) {
            DB::table('ai_cache')->updateOrInsert(['key' => $cacheKey], [
                'mode' => $mode, 'payload' => $result, 'prompt_tokens' => $meta['prompt_tokens'],
                'output_tokens' => $meta['output_tokens'], 'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        $this->afterAnswer($mode, $user, $v, $context, $message);

        if ($mode === 'roadmap') {
            $result = $this->normalizeRoadmap($result);
            $user?->update(['roadmap' => $result]);
        }
        if ($mode === 'grader') {
            $result = $this->normalizeGrade($result, $context);
            // Every wrong answer must become a weak point, even if the model gave no label.
            if (! $result['correct'] && ! $result['misconception']) {
                $result['misconception'] = ($context['kind'] ?? 'qcm') === 'code'
                    ? 'Exercise: '.(Course::find($v['course_id'] ?? 0)?->title ?? 'code')
                    : mb_strimwidth((string) ($context['question'] ?? 'Quiz question'), 0, 70, '...');
            }
            if ($result['correct'] && $user && ($context['kind'] ?? 'qcm') === 'qcm' && ! empty($context['question'])) {
                Mastery::bump($user->id, $v['course_id'] ?? null, mb_strimwidth((string) $context['question'], 0, 70, '...'), 0.15);
            }
            if (! $result['correct'] && $result['misconception'] && $user) {
                Misconception::remember($user->id, $v['course_id'] ?? null, $result['misconception'], $result['feedback'], 'quiz');
            }
        }
        if ($mode === 'teachback_eval') {
            $result = $this->normalizeTeachback($result);
            if ($user) {
                Mastery::blend($user->id, $v['course_id'] ?? null, $context['section_title'] ?? null, $result['score'] / 100);
                foreach ($result['understood'] as $u) {
                    Mastery::bump($user->id, $v['course_id'] ?? null, $u, 0.25);
                }
                foreach ($result['misconceptions'] as $m) {
                    Misconception::remember($user->id, $v['course_id'] ?? null, $m['concept'], $m['note'], 'teachback');
                }
                foreach ($result['gaps'] as $g) {
                    Misconception::remember($user->id, $v['course_id'] ?? null, $g['concept'], $g['why'], 'teachback');
                }
            }
        }
        if ($mode === 'nudge' && ! empty($v['course_id']) && $user) {
            // Shows up in the teacher's "where students get stuck" table.
            TutorQuestion::create([
                'user_id' => $user->id,
                'course_id' => $v['course_id'],
                'section_title' => $context['section_title'] ?? null,
                'question' => 'Auto-detected: '.($context['signal'] ?? 'stuck').' around '.($context['at'] ?? '?'),
            ]);
        }
        if ($mode === 'quiz') {
            $result = ['questions' => self::normalizeQuiz($result['questions'] ?? [])];
        }

        return $isJson
            ? response()->json(['ok' => true, 'mode' => $mode, 'data' => $result, 'meta' => $meta])
            : response()->json(['ok' => true, 'mode' => $mode, 'reply' => $result, 'meta' => $meta, 'sources' => $sources]);
    }

    /** Learning signals from questions and stuck moments feed the mastery model. */
    private function afterAnswer(string $mode, $user, array $v, array $context, string $message): void
    {
        if (! $user) {
            return;
        }
        if ($mode === 'tutor' && ! empty($v['course_id'])) {
            TutorQuestion::create([
                'user_id' => $user->id, 'course_id' => $v['course_id'],
                'section_title' => $context['section_title'] ?? null, 'question' => $message,
            ]);
        }
        if (empty($context['section_title'])) {
            return;
        }
        if ($mode === 'tutor') {
            Mastery::bump($user->id, $v['course_id'] ?? null, $context['section_title'], -0.05);
        }
        if ($mode === 'nudge') {
            Mastery::bump($user->id, $v['course_id'] ?? null, $context['section_title'], -0.15);
        }
    }

    private function logUsage(?int $userId, string $mode, string $model, string $reason, int $in, int $out, int $ms, bool $cached): array
    {
        $cost = $cached ? 0.0 : Router::cost($model, $in, $out);
        $baseline = Router::cost(Router::full(), $in, $out);
        DB::table('ai_usage')->insert([
            'user_id' => $userId, 'mode' => $mode, 'model' => $model, 'route_reason' => $reason,
            'prompt_tokens' => $cached ? 0 : $in, 'output_tokens' => $cached ? 0 : $out, 'latency_ms' => $ms,
            'cached' => $cached, 'cost_usd' => $cost, 'baseline_cost_usd' => $baseline,
            'created_at' => now(), 'updated_at' => now(),
        ]);

        return [
            'model' => $model, 'reason' => $reason, 'cached' => $cached,
            'prompt_tokens' => $cached ? 0 : $in, 'output_tokens' => $cached ? 0 : $out,
            'latency_ms' => $ms, 'cost_usd' => round($cost, 6),
        ];
    }

    /** GET /api/ai/mastery?course_id= : the adaptive engine's view of the student. */
    public function mastery(Request $request): JsonResponse
    {
        $courseId = $request->integer('course_id') ?: null;

        return response()->json(['ok' => true, 'items' => Mastery::forUser($request->user()->id, $courseId)]);
    }

    /** GET /api/ai/usage : token + cost dashboard (platform-wide, for the demo). */
    public function usage(): JsonResponse
    {
        $rows = DB::table('ai_usage');
        $total = (clone $rows)->selectRaw('COUNT(*) calls, SUM(prompt_tokens) pin, SUM(output_tokens) pout, SUM(cost_usd) cost, SUM(baseline_cost_usd) base, SUM(cached) cached, AVG(CASE WHEN cached = 0 THEN latency_ms END) ms, COUNT(DISTINCT user_id) users')->first();
        $byMode = (clone $rows)->selectRaw('mode, COUNT(*) calls, SUM(prompt_tokens + output_tokens) tokens, SUM(cost_usd) cost, SUM(cached) cached')->groupBy('mode')->orderByDesc('calls')->get();
        $byModel = (clone $rows)->selectRaw('model, COUNT(*) calls, SUM(prompt_tokens + output_tokens) tokens, SUM(cost_usd) cost')->groupBy('model')->orderByDesc('calls')->get();
        $recent = (clone $rows)->orderByDesc('id')->limit(12)->get(['mode', 'model', 'route_reason', 'prompt_tokens', 'output_tokens', 'latency_ms', 'cached', 'cost_usd', 'created_at']);
        $days = max(1, (int) ceil((time() - strtotime((string) ((clone $rows)->min('created_at') ?? now()))) / 86400));

        $calls = (int) ($total->calls ?? 0);
        $cost = (float) ($total->cost ?? 0);
        $base = (float) ($total->base ?? 0);
        $users = max(1, (int) ($total->users ?? 1));
        $rate = (float) config('services.gemini.usd_to_dzd', 135);

        return response()->json(['ok' => true, 'data' => [
            'calls' => $calls,
            'prompt_tokens' => (int) $total->pin,
            'output_tokens' => (int) $total->pout,
            'cost_usd' => round($cost, 6),
            'baseline_cost_usd' => round($base, 6),
            'savings_pct' => $base > 0 ? round((1 - $cost / $base) * 100, 1) : 0,
            'cache_hit_pct' => $calls ? round(((int) $total->cached / $calls) * 100, 1) : 0,
            'lite_pct' => $calls ? round(((int) DB::table('ai_usage')->where('model', Router::lite())->count() / $calls) * 100, 1) : 0,
            'avg_latency_ms' => (int) round((float) $total->ms),
            'cost_per_student_month_dzd' => round($cost / $users / $days * 30 * $rate, 2),
            'usd_to_dzd' => $rate,
            'by_mode' => $byMode,
            'by_model' => $byModel,
            'recent' => $recent,
        ]]);
    }

    /** GET /api/ai/roadmap: the last roadmap saved for the user (null if none). */
    public function roadmap(Request $request): JsonResponse
    {
        return response()->json(['ok' => true, 'data' => $request->user()->roadmap]);
    }

    /** Compact catalog given to the AI as context (guide, explain, roadmap). */
    public static function catalog(): array
    {
        return Course::where('is_published', true)->orderBy('id')->get()
            ->map(fn (Course $c) => [
                'id' => $c->id,
                'title' => $c->title,
                'track' => $c->track,
                'level' => $c->level,
                'language' => $c->language,
                'price_dzd' => $c->price,
                'tags' => $c->tags,
                'summary' => mb_substr((string) ($c->subtitle ?: $c->description), 0, 160),
            ])->all();
    }

    /** Course videos as [{title, content}] for the QCM generator. */
    public static function sectionsOf(Course $course): array
    {
        return $course->videos->map(fn (CourseVideo $v) => [
            'title' => $v->title,
            'content' => $v->content ?: $v->description,
        ])->all();
    }

    private function profileContext($user): array
    {
        $p = $user?->learnerProfile;
        if (! $p) {
            return ['language' => 'darija_arabic'];
        }

        return [
            'level' => $p->experience_level,
            'current_role' => $p->current_role,
            'knows' => $p->skills_have,
            'goal' => $p->learning_goals,
            'hours_per_week' => $p->weekly_hours,
            'language' => 'darija_arabic',
        ];
    }

    private function normalizeRoadmap(array $r): array
    {
        $courses = Course::get(['id', 'title', 'track', 'level', 'price'])->keyBy('id');
        $valid = fn ($ids) => array_values(array_filter(array_map('intval', (array) $ids), fn ($id) => $courses->has($id)));

        $steps = array_map(function ($s) use ($valid, $courses) {
            $ids = $valid($s['course_ids'] ?? []);

            return [
                'title' => (string) ($s['title'] ?? ''),
                'weeks' => (int) ($s['weeks'] ?? 1),
                'description' => (string) ($s['description'] ?? ''),
                'course_ids' => $ids,
                'courses' => array_map(fn ($id) => $courses[$id]->toArray(), $ids),
            ];
        }, (array) ($r['steps'] ?? []));

        $rec = $valid($r['recommended_course_ids'] ?? []);

        return [
            'summary' => (string) ($r['summary'] ?? ''),
            'recommended_course_ids' => $rec,
            'recommended_courses' => array_map(fn ($id) => $courses[$id]->toArray(), $rec),
            'steps' => $steps,
        ];
    }

    private function normalizeGrade(array $g, array $context): array
    {
        $attempt = (int) ($context['attempt'] ?? 1);
        $isQcm = ($context['kind'] ?? 'qcm') === 'qcm';
        $correct = (bool) ($g['correct'] ?? false);

        // For QCM we know the truth: never trust the model on correctness.
        if ($isQcm && isset($context['correct_index'], $context['student_index'])) {
            $correct = (int) $context['student_index'] === (int) $context['correct_index'];
        }

        // Hard rule: never spoil the answer before attempt 3 when wrong.
        $revealed = $correct || $attempt >= 3;
        $answer = $g['correct_answer'] ?? null;
        if ($revealed && $isQcm && isset($context['options'], $context['correct_index'])) {
            $answer = $context['options'][$context['correct_index']] ?? $answer;
        }

        return [
            'correct' => $correct,
            'feedback' => (string) ($g['feedback'] ?? ''),
            'hint' => $correct ? '' : (string) ($g['hint'] ?? ''),
            'correct_answer_revealed' => $revealed,
            'correct_answer' => $revealed ? $answer : null,
            'misconception' => $correct ? null : (is_string($g['misconception'] ?? null) && $g['misconception'] !== 'null' ? $g['misconception'] : null),
        ];
    }

    private function normalizeTeachback(array $r): array
    {
        $pairs = fn ($list, $a, $b) => array_values(array_filter(array_map(fn ($x) => [
            'concept' => (string) ($x['concept'] ?? ''), $b => (string) ($x[$b] ?? ''),
        ], array_slice((array) $list, 0, 4)), fn ($x) => $x['concept'] !== ''));

        return [
            'score' => max(0, min(100, (int) ($r['score'] ?? 0))),
            'verdict' => (string) ($r['verdict'] ?? ''),
            'understood' => array_values(array_map('strval', array_slice((array) ($r['understood'] ?? []), 0, 5))),
            'gaps' => $pairs($r['gaps'] ?? [], 'concept', 'why'),
            'misconceptions' => $pairs($r['misconceptions'] ?? [], 'concept', 'note'),
            'advice' => (string) ($r['advice'] ?? ''),
        ];
    }

    /** GET /api/ai/memory: the student's weak points (unresolved first). */
    public function memory(Request $request): JsonResponse
    {
        $items = Misconception::with('course:id,title')->where('user_id', $request->user()->id)
            ->orderByRaw('resolved_at IS NOT NULL')->orderByDesc('times_seen')->latest()->get();

        return response()->json(['ok' => true, 'items' => $items]);
    }

    /** GET /api/ai/review: today's review quiz, one AI call covering up to 5 due weak points. */
    public function review(Request $request): JsonResponse
    {
        // ?all=1 = practice every open weak point now, even if not due yet.
        $due = Misconception::with('course:id,title')->where('user_id', $request->user()->id)
            ->whereNull('resolved_at')
            ->when(! $request->boolean('all'), fn ($w) => $w->where(fn ($q) => $q->whereNull('next_review_at')->orWhere('next_review_at', '<=', now())))
            ->orderByDesc('times_seen')->limit(5)->get();

        if ($due->isEmpty()) {
            return response()->json(['ok' => true, 'questions' => [], 'due' => 0]);
        }

        $context = ['weak_points' => $due->map(fn ($m) => [
            'id' => $m->id, 'concept' => $m->concept, 'note' => $m->note, 'course' => $m->course?->title,
        ])->all()];

        try {
            $data = $this->gemini->generate(Prompts::system('review', $context, '[]'), 'Generate my review quiz now.', [], true);
        } catch (RuntimeException $e) {
            return response()->json(['ok' => false, 'error' => $e->getMessage()], 503);
        }

        $ids = $due->pluck('concept', 'id');
        $order = $due->pluck('id')->values();
        $questions = [];
        foreach (array_values($data['questions'] ?? []) as $i => $q) {
            $id = (int) ($q['misconception_id'] ?? 0);
            if (! $ids->has($id)) {
                $id = (int) ($order[$i] ?? 0); // the model mangled the id: match by order
            }
            $norm = self::normalizeQuiz([$q]);
            if ($ids->has($id) && $norm) {
                $questions[] = ['misconception_id' => $id, 'concept' => $ids[$id]] + $norm[0];
            }
        }

        if (! $questions && $due->isNotEmpty()) {
            return response()->json(['ok' => false, 'error' => 'The AI could not build your review quiz. Please try again.'], 503);
        }

        return response()->json(['ok' => true, 'questions' => $questions, 'due' => $due->count()]);
    }

    /** POST /api/ai/review/answer {misconception_id, correct}: spaced repetition (1, 3, 7 days; 3 in a row = mastered). */
    public function reviewAnswer(Request $request): JsonResponse
    {
        $v = $request->validate(['misconception_id' => 'required|integer', 'correct' => 'required|boolean']);
        $m = Misconception::where('user_id', $request->user()->id)->findOrFail($v['misconception_id']);

        Mastery::bump($request->user()->id, $m->course_id, $m->concept, $v['correct'] ? 0.2 : -0.1);
        if ($v['correct']) {
            $streak = $m->streak + 1;
            $m->update([
                'streak' => $streak,
                'next_review_at' => now()->addDays([1, 3, 7][min($streak - 1, 2)]),
                'resolved_at' => $streak >= 3 ? now() : null,
            ]);
        } else {
            $m->update(['streak' => 0, 'times_seen' => $m->times_seen + 1, 'next_review_at' => now()->addDay()]);
        }

        return response()->json(['ok' => true, 'item' => $m->fresh()]);
    }

    public static function normalizeQuiz(array $questions): array
    {
        $out = [];
        foreach ($questions as $q) {
            $opts = array_values(array_map('strval', (array) ($q['options'] ?? [])));
            if (empty($q['question']) || count($opts) !== 4) {
                continue;
            }
            $out[] = [
                'question' => (string) $q['question'],
                'options' => $opts,
                'correct_index' => max(0, min(3, (int) ($q['correct_index'] ?? 0))),
                'explanation' => (string) ($q['explanation'] ?? ''),
            ];
        }

        return $out;
    }
}
