<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Purchase;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * Minimal non-AI API (auth, catalog, course, purchase) so the AI features can run end to end.
 * The website team may replace this with their own.
 */
class ApiController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|unique:users',
            'password' => 'required|string|min:6',
            'role' => 'required|in:student,teacher',
        ]);
        $user = User::create($v);

        return response()->json(['token' => $user->createToken('web')->plainTextToken, 'user' => $user], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $v = $request->validate(['email' => 'required|email', 'password' => 'required']);
        $user = User::where('email', $v['email'])->first();
        if (! $user || ! Hash::check($v['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'Wrong email or password.']);
        }

        return response()->json(['token' => $user->createToken('web')->plainTextToken, 'user' => $user]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['ok' => true]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }

    /** GET /api/courses?track=DevOps&level=beginner */
    public function courses(Request $request): JsonResponse
    {
        $q = Course::with('teacher:id,name')->withCount('sections');
        foreach (['track', 'level'] as $f) {
            if ($request->filled($f)) {
                $q->where($f, $request->input($f));
            }
        }

        return response()->json($q->orderBy('id')->get());
    }

    /** GET /api/courses/{id} — locked sections have their content hidden. */
    public function course(Request $request, int $id): JsonResponse
    {
        $course = Course::with(['teacher:id,name', 'sections', 'questions:id,course_id,question,options'])->findOrFail($id);
        $user = $request->user('sanctum'); // optional auth
        $owned = $course->price == 0
            || ($user && ($user->id === $course->teacher_id || Purchase::where('user_id', $user->id)->where('course_id', $id)->exists()));

        $sections = $course->sections->values()->map(function ($s, $i) use ($owned) {
            $locked = ! $owned && $i > 0;

            return [...$s->toArray(), 'locked' => $locked, 'content' => $locked ? null : $s->content];
        });

        return response()->json([...$course->toArray(), 'owned' => $owned, 'sections' => $sections]);
    }

    /** POST /api/courses/{id}/purchase — fake CIB / Edahabia payment. */
    public function purchase(Request $request, int $id): JsonResponse
    {
        Course::findOrFail($id);
        Purchase::firstOrCreate(['user_id' => $request->user()->id, 'course_id' => $id]);

        return response()->json(['ok' => true]);
    }

    /** GET /api/catalog — compact catalog (same JSON the AI receives). */
    public function catalog(): JsonResponse
    {
        return response()->json(AiController::catalog());
    }
}
