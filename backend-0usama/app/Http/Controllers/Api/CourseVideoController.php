<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\CourseVideo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class CourseVideoController extends Controller
{
    /**
     * List video lessons for a course.
     */
    public function index(Course $course): JsonResponse
    {
        Gate::authorize('view', $course);

        return response()->json([
            'course' => $course->load('teacher:id,name'),
            'videos' => $course->videos()->get(),
        ]);
    }

    /**
     * Add a video lesson to a course (owner teacher only).
     */
    public function store(Request $request, Course $course): JsonResponse
    {
        Gate::authorize('update', $course);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:5000'],
            'video_url' => ['required', 'url', 'max:1000'],
            'duration_seconds' => ['sometimes', 'integer', 'min:10', 'max:36000'],
            'order_index' => ['sometimes', 'integer', 'min:1', 'max:500'],
            'is_preview' => ['sometimes', 'boolean'],
        ]);

        $nextIndex = ($course->videos()->max('order_index') ?? 0) + 1;

        $video = $course->videos()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'video_url' => $validated['video_url'],
            'duration_seconds' => $validated['duration_seconds'] ?? 360,
            'order_index' => $validated['order_index'] ?? $nextIndex,
            'is_preview' => $validated['is_preview'] ?? ($nextIndex === 1),
        ]);

        return response()->json([
            'message' => 'Video lesson added.',
            'video' => $video,
        ], 201);
    }

    /**
     * Delete a video lesson (owner teacher only).
     */
    public function destroy(Course $course, CourseVideo $video): JsonResponse
    {
        Gate::authorize('update', $course);

        if ($video->course_id !== $course->id) {
            return response()->json(['message' => 'Video does not belong to this course.'], 404);
        }

        $video->delete();

        return response()->json([
            'message' => 'Video lesson deleted.',
        ]);
    }
}
