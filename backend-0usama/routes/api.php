<?php

use App\Http\Controllers\Api\AiController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\CourseVideoController;
use App\Http\Controllers\Api\LearnerOnboardingController;
use App\Http\Controllers\Api\TeacherAiController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public Auth endpoints (Breeze + Sanctum token & SPA session)
Route::post('/register', [RegisteredUserController::class, 'store']);
Route::post('/login', [AuthenticatedSessionController::class, 'store']);

// Public Course catalog for browsing
Route::get('/courses', [CourseController::class, 'index']);
Route::get('/courses/{course}', [CourseController::class, 'show']);
Route::get('/courses/{course}/videos', [CourseVideoController::class, 'index']);
Route::get('/courses/{id}/quiz', [TeacherAiController::class, 'questions']);
Route::get('/catalog', fn () => response()->json(AiController::catalog()));

// Protected routes (Sanctum)
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy']);

    Route::get('/user', function (Request $request) {
        $user = $request->user()->load('learnerProfile');

        return response()->json([
            'user' => $user,
            'requires_onboarding' => $user->isClient() && ! $user->has_completed_onboarding,
        ]);
    });

    Route::get('/my-courses', [CourseController::class, 'myCourses']);

    // AI (6 modes) - see AI-kit-Darija-tutor.md
    Route::post('/ai/chat', [AiController::class, 'chat'])->middleware('throttle:30,1');
    Route::get('/ai/roadmap', [AiController::class, 'roadmap']);
    Route::get('/ai/memory', [AiController::class, 'memory']);
    Route::get('/ai/review', [AiController::class, 'review']);
    Route::post('/ai/review/answer', [AiController::class, 'reviewAnswer']);
    Route::get('/ai/mastery', [AiController::class, 'mastery']);
    Route::get('/ai/usage', [AiController::class, 'usage']);

    // Client-only routes (IT students & devs)
    Route::middleware(['role:client'])->group(function () {
        Route::get('/onboarding', [LearnerOnboardingController::class, 'show']);
        Route::post('/onboarding', [LearnerOnboardingController::class, 'store']);
        Route::post('/courses/{course}/enroll', [CourseController::class, 'enroll']);
    });

    // Teacher-only routes (Course creation & management)
    Route::middleware(['role:teacher'])->group(function () {
        Route::post('/courses', [CourseController::class, 'store']);
        Route::patch('/courses/{course}', [CourseController::class, 'update']);
        Route::put('/courses/{course}', [CourseController::class, 'update']);
        Route::delete('/courses/{course}', [CourseController::class, 'destroy']);
        Route::post('/courses/{course}/videos', [CourseVideoController::class, 'store']);
        Route::delete('/courses/{course}/videos/{video}', [CourseVideoController::class, 'destroy']);

        // Teacher AI
        Route::post('/teacher/courses/{id}/quiz/generate', [TeacherAiController::class, 'generateQuiz']);
        Route::post('/teacher/courses/{id}/quiz', [TeacherAiController::class, 'saveQuiz']);
        Route::get('/teacher/stats', [TeacherAiController::class, 'stats']);
    });
});
