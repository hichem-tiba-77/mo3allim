<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LearnerOnboardingController extends Controller
{
    /**
     * Return the authenticated IT student/dev's onboarding status and skills profile.
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user()->load('learnerProfile');

        return response()->json([
            'has_completed_onboarding' => $user->has_completed_onboarding,
            'learner_profile' => $user->learnerProfile,
        ]);
    }

    /**
     * Save first-login skills_have and learning_goals for an IT student/developer.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'skills_have' => ['required', 'array', 'min:1', 'max:30'],
            'skills_have.*' => ['required', 'string', 'max:60'],
            'learning_goals' => ['required', 'array', 'min:1', 'max:20'],
            'learning_goals.*' => ['required', 'string', 'max:80'],
            'experience_level' => ['sometimes', 'string', Rule::in(['student', 'junior', 'mid', 'senior'])],
            'current_role' => ['nullable', 'string', 'max:100'],
            'weekly_hours' => ['sometimes', 'integer', 'min:1', 'max:60'],
        ]);

        $user = $request->user();

        $profile = $user->learnerProfile()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'skills_have' => array_values(array_unique($validated['skills_have'])),
                'learning_goals' => array_values(array_unique($validated['learning_goals'])),
                'experience_level' => $validated['experience_level'] ?? 'student',
                'current_role' => $validated['current_role'] ?? null,
                'weekly_hours' => $validated['weekly_hours'] ?? 6,
            ]
        );

        $user->forceFill(['has_completed_onboarding' => true])->save();

        return response()->json([
            'message' => 'Onboarding profile saved.',
            'user' => $user->fresh()->load('learnerProfile'),
            'learner_profile' => $profile,
        ]);
    }
}
