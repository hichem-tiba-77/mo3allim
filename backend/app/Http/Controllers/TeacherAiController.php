<?php

namespace App\Http\Controllers;

use App\AI\Prompts;
use App\Models\Course;
use App\Models\QuizQuestion;
use App\Models\TutorQuestion;
use App\Services\GeminiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class TeacherAiController extends Controller
{
    public function __construct(private GeminiService $gemini) {}

    private function ownCourse(Request $request, int $id): Course
    {
        $course = Course::with('sections')->findOrFail($id);
        abort_unless($request->user()->role === 'teacher' && $course->teacher_id === $request->user()->id, 403, 'Not your course.');

        return $course;
    }

    /** POST /api/teacher/courses/{id}/quiz/generate — AI drafts a QCM (not saved). */
    public function generateQuiz(Request $request, int $id): JsonResponse
    {
        $course = $this->ownCourse($request, $id);
        $context = [
            'course_title' => $course->title,
            'sections' => $course->sections->map->only(['title', 'content'])->all(),
            'count' => (int) $request->input('count', 4),
        ];

        try {
            $data = $this->gemini->generate(Prompts::system('quiz', $context, '[]'), 'Generate the QCM now.', [], true);
        } catch (RuntimeException $e) {
            return response()->json(['ok' => false, 'error' => $e->getMessage()], 503);
        }

        $questions = [];
        foreach (($data['questions'] ?? []) as $q) {
            $opts = array_values(array_map('strval', (array) ($q['options'] ?? [])));
            if (! empty($q['question']) && count($opts) === 4) {
                $questions[] = [
                    'question' => (string) $q['question'],
                    'options' => $opts,
                    'correct_index' => max(0, min(3, (int) ($q['correct_index'] ?? 0))),
                    'explanation' => (string) ($q['explanation'] ?? ''),
                ];
            }
        }

        return response()->json(['ok' => true, 'data' => ['questions' => $questions]]);
    }

    /** POST /api/teacher/courses/{id}/quiz — save questions the teacher approved. */
    public function saveQuiz(Request $request, int $id): JsonResponse
    {
        $course = $this->ownCourse($request, $id);
        $v = $request->validate([
            'questions' => 'required|array|min:1',
            'questions.*.question' => 'required|string',
            'questions.*.options' => 'required|array|size:4',
            'questions.*.correct_index' => 'required|integer|min:0|max:3',
            'questions.*.explanation' => 'nullable|string',
            'replace' => 'boolean',
        ]);

        if ($v['replace'] ?? false) {
            $course->questions()->delete();
        }
        foreach ($v['questions'] as $q) {
            $course->questions()->create($q);
        }

        return response()->json(['ok' => true, 'questions' => $course->questions()->get()]);
    }

    /** GET /api/teacher/stats — "Where students get stuck": tutor questions per section, per course. */
    public function stats(Request $request): JsonResponse
    {
        $courses = Course::where('teacher_id', $request->user()->id)->with('sections:id,course_id,title,position')->get();

        $result = $courses->map(function (Course $course) {
            $counts = TutorQuestion::where('course_id', $course->id)
                ->selectRaw('section_title, COUNT(*) as questions')
                ->groupBy('section_title')
                ->orderByDesc('questions')
                ->get();

            return [
                'course_id' => $course->id,
                'title' => $course->title,
                'total_questions' => $counts->sum('questions'),
                'sections' => $counts->map(fn ($r) => [
                    'section_title' => $r->section_title ?? '(general)',
                    'questions' => (int) $r->questions,
                    'latest' => TutorQuestion::where('course_id', $course->id)
                        ->where('section_title', $r->section_title)
                        ->latest()->limit(3)->pluck('question'),
                ])->values(),
            ];
        })->sortByDesc('total_questions')->values();

        return response()->json(['ok' => true, 'courses' => $result]);
    }
}
