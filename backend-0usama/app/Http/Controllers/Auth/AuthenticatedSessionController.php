<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class AuthenticatedSessionController extends Controller
{
    /**
     * Handle an incoming stateless API authentication request.
     *
     * @throws ValidationException
     */
    public function store(LoginRequest $request): JsonResponse
    {
        $request->ensureIsNotRateLimited();

        $email = strtolower(trim((string) $request->input('email')));
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check((string) $request->input('password'), $user->password)) {
            RateLimiter::hit($request->throttleKey());

            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        RateLimiter::clear($request->throttleKey());

        $user->load('learnerProfile');
        $token = $user->createToken(
            'auth-token',
            ["role:{$user->role}"]
        )->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
            'requires_onboarding' => $user->isClient() && ! $user->has_completed_onboarding,
        ]);
    }

    /**
     * Revoke the current Sanctum personal access token.
     */
    public function destroy(Request $request): Response
    {
        if ($request->user()) {
            $request->user()->currentAccessToken()?->delete();
        }

        return response()->noContent();
    }
}
