<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CourseController extends Controller
{
    /**
     * List published IT & AI courses, optionally ranked for the authenticated client's goals.
     */
    public function index(Request $request): JsonResponse
    {
        $courses = Course::query()
            ->where('is_published', true)
            ->with('teacher:id,name,email')
            ->withCount('learners')
            ->latest()
            ->get();

        $user = $request->user('sanctum');

        if ($request->boolean('recommended') && $user && $user->isClient() && $user->learnerProfile) {
            $goals = collect($user->learnerProfile->learning_goals)->map(fn ($g) => Str::lower($g));
            $skills = collect($user->learnerProfile->skills_have)->map(fn ($s) => Str::lower($s));

            $courses = $courses->map(function (Course $course) use ($goals, $skills) {
                $tags = collect($course->tags ?? [])->map(fn ($t) => Str::lower($t));
                $prereqs = collect($course->prerequisites ?? [])->map(fn ($p) => Str::lower($p));

                $goalMatches = $tags->filter(fn ($t) => $goals->contains(fn ($g) => str_contains($g, $t) || str_contains($t, $g)))->count();
                $prereqMatches = $prereqs->filter(fn ($p) => $skills->contains($p))->count();

                $course->setAttribute('match_score', ($goalMatches * 2) + $prereqMatches);
                return $course;
            })->sortByDesc('match_score')->values();
        }

        return response()->json([
            'courses' => $courses,
        ]);
    }

    /**
     * Show a single course.
     */
    public function show(Request $request, Course $course): JsonResponse
    {
        Gate::authorize('view', $course);

        $course->load('teacher:id,name,email')->loadCount('learners');

        return response()->json([
            'course' => $course,
        ]);
    }

    /**
     * Create a new course (teacher only).
     */
    public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', Course::class);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'subtitle' => ['nullable', 'string', 'max:160'],
            'description' => ['required', 'string', 'max:5000'],
            'track_number' => ['nullable', 'string', 'max:10'],
            'level' => ['sometimes', 'string', Rule::in(['beginner', 'intermediate', 'advanced'])],
            'duration_weeks' => ['sometimes', 'integer', 'min:1', 'max:52'],
            'max_seats' => ['sometimes', 'integer', 'min:1', 'max:500'],
            'price' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'tags' => ['nullable', 'array', 'max:12'],
            'tags.*' => ['string', 'max:50'],
            'prerequisites' => ['nullable', 'array', 'max:12'],
            'prerequisites.*' => ['string', 'max:50'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $baseSlug = Str::slug($validated['title']);
        $slug = $baseSlug.'-'.Str::lower(Str::random(5));

        $course = $request->user()->taughtCourses()->create([
            ...$validated,
            'slug' => $slug,
        ]);

        return response()->json([
            'message' => 'Course created successfully.',
            'course' => $course->load('teacher:id,name,email'),
        ], 201);
    }

    /**
     * Update a course (owner teacher only).
     */
    public function update(Request $request, Course $course): JsonResponse
    {
        Gate::authorize('update', $course);

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:160'],
            'subtitle' => ['nullable', 'string', 'max:160'],
            'description' => ['sometimes', 'string', 'max:5000'],
            'track_number' => ['nullable', 'string', 'max:10'],
            'level' => ['sometimes', 'string', Rule::in(['beginner', 'intermediate', 'advanced'])],
            'duration_weeks' => ['sometimes', 'integer', 'min:1', 'max:52'],
            'max_seats' => ['sometimes', 'integer', 'min:1', 'max:500'],
            'price' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'tags' => ['nullable', 'array', 'max:12'],
            'tags.*' => ['string', 'max:50'],
            'prerequisites' => ['nullable', 'array', 'max:12'],
            'prerequisites.*' => ['string', 'max:50'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $course->update($validated);

        return response()->json([
            'message' => 'Course updated successfully.',
            'course' => $course->fresh()->load('teacher:id,name,email'),
        ]);
    }

    /**
     * Delete a course (owner teacher only).
     */
    public function destroy(Course $course): JsonResponse
    {
        Gate::authorize('delete', $course);

        $course->delete();

        return response()->json([
            'message' => 'Course deleted successfully.',
        ]);
    }

    /**
     * Enroll the authenticated client (IT student/dev) into a course.
     */
    public function enroll(Request $request, Course $course): JsonResponse
    {
        Gate::authorize('enroll', $course);

        $user = $request->user();

        if (! $course->is_published) {
            return response()->json(['message' => 'Course is not published.'], 422);
        }

        if ($user->enrolledCourses()->where('course_id', $course->id)->exists()) {
            return response()->json(['message' => 'Already enrolled in this course.'], 200);
        }

        if ($course->learners()->count() >= $course->max_seats) {
            return response()->json(['message' => 'This cohort is currently full.'], 422);
        }

        $user->enrolledCourses()->attach($course->id, [
            'status' => 'enrolled',
            'enrolled_at' => now(),
        ]);

        return response()->json([
            'message' => 'Enrolled in course successfully.',
            'course' => $course->loadCount('learners'),
        ], 201);
    }

    /**
     * Return courses relevant to the authenticated user (enrolled for client, taught for teacher).
     */
    public function myCourses(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->isTeacher()) {
            $courses = $user->taughtCourses()->withCount('learners')->latest()->get();
        } else {
            $courses = $user->enrolledCourses()->with('teacher:id,name,email')->withCount('learners')->get();
        }

        return response()->json([
            'role' => $user->role,
            'courses' => $courses,
        ]);
    }
}
