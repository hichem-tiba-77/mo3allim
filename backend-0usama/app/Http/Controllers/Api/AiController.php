<?php

namespace App\Http\Controllers\Api;

use App\AI\Prompts;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseVideo;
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
            'mode' => 'required|in:tutor,guide,explain,roadmap,grader,quiz',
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
        if ($mode === 'tutor' && $videoId) {
            $video = CourseVideo::with('course')->find($videoId);
            $context = array_merge([
                'course_title' => $video->course->title,
                'section_title' => $video->title,
                'section_content' => $video->content ?: $video->description,
            ], $context);
            $v['course_id'] ??= $video->course_id;
        }
        if ($mode === 'grader' && ! empty($v['question_id'])) {
            $q = QuizQuestion::find($v['question_id']);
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
        ];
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
