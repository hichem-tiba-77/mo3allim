<?php

namespace App\Http\Controllers\Api;

use App\AI\Prompts;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseVideo;
use App\Models\Misconception;
use App\Models\QuizQuestion;
use App\Models\TutorQuestion;
use App\Services\GeminiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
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

        $system = Prompts::system($mode, $context, json_encode(self::catalog(), JSON_UNESCAPED_UNICODE));
        $isJson = in_array($mode, Prompts::JSON_MODES, true);

        try {
            $result = $this->gemini->generate($system, $message, $v['history'] ?? [], $isJson);
        } catch (RuntimeException $e) {
            return response()->json(['ok' => false, 'error' => $e->getMessage()], 503);
        }

        if ($mode === 'tutor' && ! empty($v['course_id']) && $user) {
            TutorQuestion::create([
                'user_id' => $user->id,
                'course_id' => $v['course_id'],
                'section_title' => $context['section_title'] ?? null,
                'question' => $message,
            ]);
        }
        if ($mode === 'roadmap') {
            $result = $this->normalizeRoadmap($result);
            $user?->update(['roadmap' => $result]);
        }
        if ($mode === 'grader') {
            $result = $this->normalizeGrade($result, $context);
            if (! $result['correct'] && $result['misconception'] && $user) {
                Misconception::remember($user->id, $v['course_id'] ?? null, $result['misconception'], $result['feedback'], 'quiz');
            }
        }
        if ($mode === 'teachback_eval') {
            $result = $this->normalizeTeachback($result);
            if ($user) {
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
                'question' => '🔁 Auto-detected: '.($context['signal'] ?? 'stuck').' around '.($context['at'] ?? '?'),
            ]);
        }
        if ($mode === 'quiz') {
            $result = ['questions' => self::normalizeQuiz($result['questions'] ?? [])];
        }

        return $isJson
            ? response()->json(['ok' => true, 'mode' => $mode, 'data' => $result])
            : response()->json(['ok' => true, 'mode' => $mode, 'reply' => $result]);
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
            return ['language' => 'darija_latin'];
        }

        return [
            'level' => $p->experience_level,
            'current_role' => $p->current_role,
            'knows' => $p->skills_have,
            'goal' => $p->learning_goals,
            'hours_per_week' => $p->weekly_hours,
            'language' => 'darija_latin',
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
        $due = Misconception::with('course:id,title')->where('user_id', $request->user()->id)
            ->whereNull('resolved_at')
            ->where(fn ($q) => $q->whereNull('next_review_at')->orWhere('next_review_at', '<=', now()))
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
        $questions = [];
        foreach (($data['questions'] ?? []) as $q) {
            $id = (int) ($q['misconception_id'] ?? 0);
            $norm = self::normalizeQuiz([$q]);
            if ($ids->has($id) && $norm) {
                $questions[] = ['misconception_id' => $id, 'concept' => $ids[$id]] + $norm[0];
            }
        }

        return response()->json(['ok' => true, 'questions' => $questions, 'due' => $due->count()]);
    }

    /** POST /api/ai/review/answer {misconception_id, correct}: spaced repetition (1, 3, 7 days; 3 in a row = mastered). */
    public function reviewAnswer(Request $request): JsonResponse
    {
        $v = $request->validate(['misconception_id' => 'required|integer', 'correct' => 'required|boolean']);
        $m = Misconception::where('user_id', $request->user()->id)->findOrFail($v['misconception_id']);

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
