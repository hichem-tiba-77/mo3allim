<?php

namespace App\Http\Controllers\Api;

use App\AI\Prompts;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\TutorQuestion;
use App\Services\GeminiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

/** Teacher AI: QCM generation + "where students get stuck". Routes are behind role:teacher. */
class TeacherAiController extends Controller
{
    public function __construct(private GeminiService $gemini) {}

    private function ownCourse(Request $request, int $id): Course
    {
        $course = Course::with('videos')->findOrFail($id);
        abort_unless($course->teacher_id === $request->user()->id, 403, 'Not your course.');

        return $course;
    }

    /** GET /api/courses/{id}/quiz: questions without the correct answer (students). */
    public function questions(int $id): JsonResponse
    {
        return response()->json([
            'questions' => Course::findOrFail($id)->questions()->get(['id', 'course_id', 'question', 'options']),
        ]);
    }

    /** POST /api/teacher/courses/{id}/quiz/generate: AI drafts a QCM (not saved). */
    public function generateQuiz(Request $request, int $id): JsonResponse
    {
        $course = $this->ownCourse($request, $id);
        $context = [
            'course_title' => $course->title,
            'sections' => AiController::sectionsOf($course),
            'count' => (int) $request->input('count', 4),
        ];

        try {
            $data = $this->gemini->generate(Prompts::system('quiz', $context, '[]'), 'Generate the QCM now.', [], true);
        } catch (RuntimeException $e) {
            return response()->json(['ok' => false, 'error' => $e->getMessage()], 503);
        }

        return response()->json(['ok' => true, 'data' => ['questions' => AiController::normalizeQuiz($data['questions'] ?? [])]]);
    }

    /** POST /api/teacher/courses/{id}/quiz: save the questions the teacher approved. */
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

    /** GET /api/teacher/stats: tutor questions per section, per course, most asked first. */
    public function stats(Request $request): JsonResponse
    {
        $courses = Course::where('teacher_id', $request->user()->id)->get(['id', 'title']);

        $result = $courses->map(function (Course $course) {
            $counts = TutorQuestion::where('course_id', $course->id)
                ->selectRaw('section_title, COUNT(*) as questions')
                ->groupBy('section_title')
                ->orderByDesc('questions')
                ->get();

            return [
                'course_id' => $course->id,
                'title' => $course->title,
                'total_questions' => (int) $counts->sum('questions'),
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
