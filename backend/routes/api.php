<?php

use App\Http\Controllers\AiController;
use App\Http\Controllers\ApiController;
use App\Http\Controllers\TeacherAiController;
use Illuminate\Support\Facades\Route;

// Auth
Route::post('/register', [ApiController::class, 'register']);
Route::post('/login', [ApiController::class, 'login']);

// Public catalog
Route::get('/courses', [ApiController::class, 'courses']);
Route::get('/catalog', [ApiController::class, 'catalog']);
Route::get('/courses/{id}', [ApiController::class, 'course']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [ApiController::class, 'logout']);
    Route::get('/me', [ApiController::class, 'me']);
    Route::post('/courses/{id}/purchase', [ApiController::class, 'purchase']);

    // AI (all 6 modes) — see AI-kit-Darija-tutor.md
    Route::post('/ai/chat', [AiController::class, 'chat'])->middleware('throttle:30,1');

    // Teacher AI
    Route::post('/teacher/courses/{id}/quiz/generate', [TeacherAiController::class, 'generateQuiz']);
    Route::post('/teacher/courses/{id}/quiz', [TeacherAiController::class, 'saveQuiz']);
    Route::get('/teacher/stats', [TeacherAiController::class, 'stats']);
});
